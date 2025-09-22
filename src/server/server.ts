import express, { type NextFunction, type Request, type Response } from "express";
import axios, { type AxiosRequestConfig } from "axios";

let app: ReturnType<typeof express> | null = null;

export interface CPQServerConfig {
  port?: number;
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
      const response = await axios.post(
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
              "Basic " +
              Buffer.from(`${OAUTH_CLIENT_ID}:${OAUTH_CLIENT_SECRET}`).toString("base64"),
          },
        }
      );

      const data = response.data as any;
      return { token: data.access_token, expiresIn: data.expires_in };
    } catch (err: any) {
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
      } catch (err: any) {
        console.error("❌ Failed to fetch token:", err);
        return res.status(500).json({ error: "Failed to fetch bearer token" });
      }
    }
    next();
  }

  // ✅ apply ensureToken middleware to all /cpq routes
  app.use("/cpq", ensureToken);

  app.post("/cpq/configure", async (req: Request, res: Response) => {
    try {
      const axiosConfig: AxiosRequestConfig = {
        headers: { Authorization: `Bearer ${bearerToken}` },
      };

      const response = await axios.post(`${cpqUrl}/Configure`, req.body, axiosConfig);
      res.json(response.data);
    } catch (err: any) {
      console.error("❌ Error calling CPQ API:", err.message);
      res
        .status(err.response?.status || 500)
        .json({ error: err.message, details: err.response?.data });
    }
  });

  app.post("/cpq/start", async (req: Request, res: Response) => {
    try {
      const axiosConfig: AxiosRequestConfig = {
        headers: { Authorization: `Bearer ${bearerToken}` },
      };

      const response = await axios.post(`${cpqUrl}/StartConfiguration`, req.body, axiosConfig);
      res.json(response.data);
    } catch (err: any) {
      console.error("❌ Error calling CPQ API:", err.message);
      res
        .status(err.response?.status || 500)
        .json({ error: err.message, details: err.response?.data });
    }
  });

  app.listen(port, () => {
    console.log(`🚀 CPQ Proxy server running on http://localhost:${port}`);
  });
}
