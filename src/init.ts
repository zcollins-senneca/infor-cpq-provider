// src/init.ts
import { isNode, isBrowser, isNext } from "./utils/runtime";
import { CPQProvider, useCPQ } from "./client";
import { startServer, type CPQServerConfig, nextCPQHandler } from "./server";

export type CPQInitOptions = CPQServerConfig;

export function initCPQ(options: CPQInitOptions) {
  if (isNext()) {
    console.log("📦 Detected Next.js runtime — setting up API route...");
    return {
      CPQProvider,
      useCPQ,
      nextHandler: nextCPQHandler(options),
    };
  }

  if (isNode()) {
    startServer(options);
  } else if (isBrowser()) {
    console.debug("🌐 CPQ running in browser – expecting proxy endpoint to exist");
  }

  return { CPQProvider, useCPQ };
}
