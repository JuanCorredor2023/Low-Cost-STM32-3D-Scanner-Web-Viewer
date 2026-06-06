import type { ScanPoint, ScannerParseError, ScanStats } from "../types/scanner";

function minValue(values: number[]): number | null {
  return values.length > 0 ? Math.min(...values) : null;
}

function maxValue(values: number[]): number | null {
  return values.length > 0 ? Math.max(...values) : null;
}

export function calculateScanStats(
  points: ScanPoint[],
  errors: ScannerParseError[]
): ScanStats {
  const distances = points.map((point) => point.distance);
  const thetaValues = points.map((point) => point.theta);
  const phiValues = points.map((point) => point.phi);

  return {
    pointCount: points.length,
    invalidLineCount: errors.length,
    minDistance: minValue(distances),
    maxDistance: maxValue(distances),
    minTheta: minValue(thetaValues),
    maxTheta: maxValue(thetaValues),
    minPhi: minValue(phiValues),
    maxPhi: maxValue(phiValues),
  };
}
