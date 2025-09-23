import express, { type NextFunction, type Request, type Response } from "express";
import axios, { type AxiosRequestConfig } from "axios";

let app: ReturnType<typeof express> | null = null;

export type CPQServerConfig = {
  port?: number;
};

interface OAuthTokenResponse {
  access_token: string;
  expires_in: number;
}

export function startServer(config: CPQServerConfig) {
  if (app) {
    console.warn("⚠️ CPQ Proxy server already running");
    return;
  }

  const cpqUrl = `${process.env.ION_BASE_URL}/${process.env.INFOR_TENANT}/${process.env.CPQ_BASE_URL}`;

  app = express();
  app.use(express.json());

  const { port = 4000 } = config;

  let bearerToken: string | null = null;
  let tokenExpiry: number | null = null;

  async function fetchBearerToken(): Promise<{ token: string; expiresIn: number }> {
    const {
      OAUTH_TOKEN_URL,
      OAUTH_CLIENT_ID,
      OAUTH_CLIENT_SECRET,
      OAUTH_USERNAME,
      OAUTH_PASSWORD,
    } = process.env;

    if (!OAUTH_TOKEN_URL || !OAUTH_CLIENT_ID || !OAUTH_CLIENT_SECRET || !OAUTH_USERNAME || !OAUTH_PASSWORD) {
      throw new Error("Missing OAuth environment variables");
    }

    try {
      const response = await axios.post<OAuthTokenResponse>(
        OAUTH_TOKEN_URL,
        new URLSearchParams({
          grant_type: "password",
          username: OAUTH_USERNAME,
          password: OAUTH_PASSWORD,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization:
              "Basic " + Buffer.from(`${OAUTH_CLIENT_ID}:${OAUTH_CLIENT_SECRET}`).toString("base64"),
          },
        }
      );

      const data = response.data;
      return { token: data.access_token, expiresIn: data.expires_in };
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status ?? "NO_STATUS";
        const body = JSON.stringify(err.response?.data ?? {});
        throw new Error(`Failed to fetch token: ${status} ${body}`);
      }
      throw err;
    }
  }

  async function ensureToken(req: Request, res: Response, next: NextFunction) {
    const now = Date.now();
    if (!bearerToken || !tokenExpiry || now >= tokenExpiry) {
      try {
        const tokenData = await fetchBearerToken();
        bearerToken = tokenData.token;
        tokenExpiry = now + tokenData.expiresIn * 1000;
        console.log("🔑 Fetched new bearer token");
      } catch (err: unknown) {
        console.error("❌ Failed to fetch token:", err);
        return res.status(500).json({ error: "Failed to fetch bearer token" });
      }
    }
    next();
  }

  app.use("/cpq", ensureToken);

  async function proxyPost(req: Request, res: Response, endpoint: string) {
    try {
      const axiosConfig: AxiosRequestConfig = {
        headers: { Authorization: `Bearer ${bearerToken}` },
      };

      const response = await axios.post(`${cpqUrl}/${endpoint}`, req.body, axiosConfig);
      res.json(response.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        res
          .status(err.response?.status ?? 500)
          .json({ error: err.message, details: err.response?.data });
      } else {
        res.status(500).json({ error: "Unknown server error" });
      }
    }
  }

  app.post("/cpq/configure", (req, res) => proxyPost(req, res, "Configure"));
  app.post("/cpq/start", (req, res) => proxyPost(req, res, "StartConfiguration"));

  app.listen(port, () => {
    console.log(`🚀 CPQ Proxy server running on http://localhost:${port}`);
  });
}
