import { describe, expect, it } from "vitest";
import { parseScannerLine } from "../lib/parser";

describe("parseScannerLine", () => {
  it("parses a valid scanner point", () => {
    const result = parseScannerLine("P,134,45,20");

    expect(result).toEqual({
      ok: true,
      point: {
        distance: 134,
        theta: 45,
        phi: 20,
      },
    });
  });

  it("accepts whitespace, decimals, negative angles and CRLF endings", () => {
    const result = parseScannerLine(" P, 250.5, -10, 45 \r\n");

    expect(result).toEqual({
      ok: true,
      point: {
        distance: 250.5,
        theta: -10,
        phi: 45,
      },
    });
  });

  it("returns an empty_line error for blank lines", () => {
    const result = parseScannerLine("   ");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.reason).toBe("empty_line");
    }
  });

  it("rejects incomplete or extra columns", () => {
    const incomplete = parseScannerLine("P,134,45");
    const extra = parseScannerLine("P,134,45,20,extra");

    expect(incomplete.ok).toBe(false);
    expect(extra.ok).toBe(false);
    if (!incomplete.ok && !extra.ok) {
      expect(incomplete.error.reason).toBe("invalid_column_count");
      expect(extra.error.reason).toBe("invalid_column_count");
    }
  });

  it("rejects an invalid prefix when the column count is correct", () => {
    const result = parseScannerLine("E,134,45,20");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.reason).toBe("invalid_prefix");
    }
  });

  it("rejects non-numeric and empty numeric fields", () => {
    const textValue = parseScannerLine("P,abc,45,20");
    const emptyValue = parseScannerLine("P,,45,20");

    expect(textValue.ok).toBe(false);
    expect(emptyValue.ok).toBe(false);
    if (!textValue.ok && !emptyValue.ok) {
      expect(textValue.error.reason).toBe("invalid_number");
      expect(emptyValue.error.reason).toBe("invalid_number");
    }
  });

  it("rejects NaN and infinite values", () => {
    const nanValue = parseScannerLine("P,NaN,45,20");
    const infiniteValue = parseScannerLine("P,Infinity,45,20");

    expect(nanValue.ok).toBe(false);
    expect(infiniteValue.ok).toBe(false);
    if (!nanValue.ok && !infiniteValue.ok) {
      expect(nanValue.error.reason).toBe("invalid_number");
      expect(infiniteValue.error.reason).toBe("non_finite_number");
    }
  });
});
