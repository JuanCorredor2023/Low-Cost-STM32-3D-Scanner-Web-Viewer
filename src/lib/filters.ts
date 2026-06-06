import type { ScanPoint, ScanPointFilters } from "../types/scanner";

export const DEFAULT_SCAN_POINT_FILTERS: ScanPointFilters = {
  ignoreZeroDistance: true,
};

export function filterScanPoints(
  points: ScanPoint[],
  filters: ScanPointFilters = DEFAULT_SCAN_POINT_FILTERS
): ScanPoint[] {
  return points.filter((point) => {
    if (filters.ignoreZeroDistance && point.distance === 0) {
      return false;
    }

    if (
      filters.minDistance !== undefined &&
      Number.isFinite(filters.minDistance) &&
      point.distance < filters.minDistance
    ) {
      return false;
    }

    if (
      filters.maxDistance !== undefined &&
      Number.isFinite(filters.maxDistance) &&
      point.distance > filters.maxDistance
    ) {
      return false;
    }

    return true;
  });
}
