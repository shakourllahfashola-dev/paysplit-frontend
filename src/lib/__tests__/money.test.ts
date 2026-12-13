import { describe, expect, it } from "vitest";
import {
  formatBpsToPercent,
  formatMinorToCurrency,
  parseMajorToMinor,
  parsePercentToBps,
} from "../money";

describe("money formatting and parsing", () => {
  it("formats kobo integer values cleanly", () => {
    expect(formatMinorToCurrency(5_000_050)).toBe("₦50,000.50");
    expect(formatMinorToCurrency(-105)).toBe("-₦1.05");
    expect(formatMinorToCurrency(60_000_000, { showDecimals: false })).toBe("₦600,000");
    expect(formatMinorToCurrency(1250, { currency: "USD" })).toBe("USD 12.50");
  });

  it("rejects non-integer minor units", () => {
    expect(() => formatMinorToCurrency(12.34)).toThrow(RangeError);
  });

  it("parses major amounts strictly without floating point drift", () => {
    expect(parseMajorToMinor("₦50,000.5")).toBe(5_000_050);
    expect(parseMajorToMinor("19.99")).toBe(1999);
    expect(parseMajorToMinor("100.123")).toBeNull();
    expect(parseMajorToMinor("-10")).toBeNull();
    expect(parseMajorToMinor("")).toBeNull();
  });

  it("converts percentages to integer basis points and back", () => {
    expect(parsePercentToBps("12.5%")).toBe(1250);
    expect(parsePercentToBps("100")).toBe(10_000);
    expect(parsePercentToBps("0")).toBeNull();
    expect(parsePercentToBps("100.01")).toBeNull();
    expect(formatBpsToPercent(1250)).toBe("12.5%");
    expect(formatBpsToPercent(1000)).toBe("10%");
  });
});
