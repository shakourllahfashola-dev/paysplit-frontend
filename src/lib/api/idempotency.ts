export function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}
