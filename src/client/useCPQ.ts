import { useContext } from "react";
import CPQContext from "./CPQContext";

export function useCPQ() {
  const ctx = useContext(CPQContext);
  if (!ctx) throw new Error("useCPQ must be used within a CPQProvider");
  return ctx;
}
