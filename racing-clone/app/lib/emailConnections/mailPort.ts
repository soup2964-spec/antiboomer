/** Coerce JSON body values (number or numeric string) to an integer port, or null if invalid. */
export function coerceMailPort(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const n = Math.trunc(value);
    return Number.isFinite(n) ? n : null;
  }
  if (typeof value === "string") {
    const t = value.trim();
    if (!t) return null;
    const n = Number.parseInt(t, 10);
    if (!Number.isFinite(n)) return null;
    return n;
  }
  return null;
}

export function assertMailPortInRange(port: number, label: string): void {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${label} port must be an integer from 1 to 65535`);
  }
}
