import type { CartesianPoint, RawScanPoint, ScanPoint } from "../types/scanner";

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function sphericalToCartesian(point: RawScanPoint): CartesianPoint {
  const theta = degreesToRadians(point.theta);
  const phi = degreesToRadians(point.phi);

  return {
    x: point.distance * Math.sin(phi) * Math.cos(theta),
    y: point.distance * Math.sin(phi) * Math.sin(theta),
    z: point.distance * Math.cos(phi),
  };
}

export function createScanPoint(raw: RawScanPoint, receivedAt = Date.now()): ScanPoint {
  return {
    ...raw,
    ...sphericalToCartesian(raw),
    receivedAt,
  };
}
