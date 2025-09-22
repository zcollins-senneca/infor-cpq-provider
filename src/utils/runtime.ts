export function isNode() {
  return (
    typeof process !== "undefined" &&
    process.release &&
    process.release.name === "node"
  );
}

export function isBrowser() {
  return typeof window !== "undefined";
}

export function isNext() {
  return (
    isNode() &&
    (process.env.NEXT_RUNTIME !== undefined ||
      !!process.env.NEXT_PUBLIC_CPQ_ENABLED)
  );
}