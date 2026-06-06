import type { ParseResult, RawScanPoint, ScannerParseError } from "../types/scanner";

function parseError(
  line: string,
  reason: ScannerParseError["reason"],
  message: string
): ParseResult {
  return {
    ok: false,
    error: {
      line,
      reason,
      message,
      receivedAt: Date.now(),
    },
  };
}

export function parseScannerLine(line: string): ParseResult {
  const trimmed = line.trim();

  if (trimmed.length === 0) {
    return parseError(line, "empty_line", "The line is empty.");
  }

  const parts = trimmed.split(",").map((part) => part.trim());

  if (parts.length !== 4) {
    return parseError(
      line,
      "invalid_column_count",
      "Expected format P,distance,theta,phi."
    );
  }

  if (parts[0] !== "P") {
    return parseError(line, "invalid_prefix", "Expected prefix P.");
  }

  const numericParts = parts.slice(1);

  if (numericParts.some((part) => part.length === 0)) {
    return parseError(line, "invalid_number", "Point values cannot be empty.");
  }

  const raw: RawScanPoint = {
    distance: Number(numericParts[0]),
    theta: Number(numericParts[1]),
    phi: Number(numericParts[2]),
  };

  if (
    Number.isNaN(raw.distance) ||
    Number.isNaN(raw.theta) ||
    Number.isNaN(raw.phi)
  ) {
    return parseError(line, "invalid_number", "All point values must be numeric.");
  }

  if (
    !Number.isFinite(raw.distance) ||
    !Number.isFinite(raw.theta) ||
    !Number.isFinite(raw.phi)
  ) {
    return parseError(line, "non_finite_number", "Point values must be finite.");
  }

  return { ok: true, point: raw };
}
