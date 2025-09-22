import type { NextApiRequest, NextApiResponse } from "next";
import { startServer, type CPQServerConfig } from "./server";

let initialized = false;

export function nextCPQHandler(config: CPQServerConfig) {
  return function handler(req: NextApiRequest, res: NextApiResponse) {
    if (!initialized) {
      startServer(config);
      initialized = true;
    }
    res.status(200).json({ message: "CPQ proxy initialized" });
  };
}
