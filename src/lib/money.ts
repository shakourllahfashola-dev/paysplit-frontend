const MAJOR_AMOUNT_REGEX = /^(\d+)(?:\.(\d{1,2}))?$/;
const PERCENT_REGEX = /^(\d{1,3})(?:\.(\d{1,2}))?$/;

export interface FormatCurrencyOptions {
  currency?: string;
  showDecimals?: boolean;
}

/**
 * Formats integer minor units (e.g. kobo) into a localized Naira or ISO currency display string.
 */
export function formatMinorToCurrency(
  amountMinor: number,
  options: FormatCurrencyOptions = {}
): string {
  if (!Number.isSafeInteger(amountMinor)) {
    throw new RangeError(`Expected integer minor units, received ${amountMinor}`);
  }

  const { currency = "NGN", showDecimals = true } = options;
  const sign = amountMinor < 0 ? "-" : "";
  const abs = Math.abs(amountMinor);
  const major = Math.floor(abs / 100);
  const minor = abs % 100;
  const formattedMajor = major.toLocaleString("en-NG");
  const prefix = currency === "NGN" ? "₦" : `${currency} `;

  if (!showDecimals) {
    return `${sign}${prefix}${formattedMajor}`;
  }
  return `${sign}${prefix}${formattedMajor}.${String(minor).padStart(2, "0")}`;
}

/**
 * Parses a human-entered major amount string (e.g. "50,000.25") into exact integer kobo.
 * Returns null if invalid or if more than 2 decimal places are supplied.
 */
export function parseMajorToMinor(raw: string): number | null {
  const cleaned = raw.replace(/[₦,\s]/g, "").trim();
  if (!cleaned) return null;

  const match = MAJOR_AMOUNT_REGEX.exec(cleaned);
  if (!match) return null;

  const majorPart = match[1];
  if (!majorPart) return null;

  const minorPart = (match[2] ?? "").padEnd(2, "0");
  const major = Number(majorPart);
  const minor = Number(minorPart);
  const total = major * 100 + minor;

  if (!Number.isSafeInteger(total)) return null;
  return total;
}

/**
 * Parses a percentage string ("0.01" .. "100") into integer basis points (1 .. 10000).
 */
export function parsePercentToBps(raw: string): number | null {
  const cleaned = raw.replace(/[%\s]/g, "").trim();
  if (!cleaned) return null;

  const match = PERCENT_REGEX.exec(cleaned);
  if (!match) return null;

  const whole = Number(match[1]);
  const frac = Number((match[2] ?? "").padEnd(2, "0"));
  const bps = whole * 100 + frac;

  if (!Number.isSafeInteger(bps) || bps < 1 || bps > 10_000) {
    return null;
  }
  return bps;
}

/**
 * Formats integer basis points (e.g. 1250 -> "12.5%").
 */
export function formatBpsToPercent(bps: number): string {
  if (!Number.isSafeInteger(bps) || bps < 0) return "0%";
  const pct = (bps / 100).toFixed(2).replace(/\.?0+$/, "");
  return `${pct}%`;
}
