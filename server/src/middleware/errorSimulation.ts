const failedPostcodes = new Map<string, number>();

export function shouldFail(postcode: string): boolean {
  const normalized = postcode.replace(/\s/g, "").toUpperCase();
  if (normalized !== "BS14DJ") return false;

  const attempts = failedPostcodes.get(normalized) ?? 0;
  if (attempts === 0) {
    failedPostcodes.set(normalized, 1);
    return true;
  }
  failedPostcodes.delete(normalized);
  return false;
}

export function getLatency(postcode: string): number {
  const normalized = postcode.replace(/\s/g, "").toUpperCase();
  if (normalized === "M11AE") return 2000;
  return 0;
}
