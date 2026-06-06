import { useCallback, useMemo, useState } from "react";
import { createScanPoint } from "../lib/coordinates";
import { parseScannerLine } from "../lib/parser";
import { calculateScanStats } from "../lib/stats";
import type { RawScanPoint, ScanPoint, ScannerParseError } from "../types/scanner";

interface UsePointCloudOptions {
  initialPoints?: ScanPoint[];
}

export function usePointCloud(options: UsePointCloudOptions = {}) {
  const [points, setPoints] = useState<ScanPoint[]>(options.initialPoints ?? []);
  const [errors, setErrors] = useState<ScannerParseError[]>([]);
  const [lastLine, setLastLine] = useState<string | null>(null);

  const addRawPoint = useCallback((raw: RawScanPoint) => {
    setPoints((current) => [...current, createScanPoint(raw)]);
  }, []);

  const addRawPoints = useCallback((rawPoints: RawScanPoint[]) => {
    const receivedAt = Date.now();
    const nextPoints = rawPoints.map((point, index) =>
      createScanPoint(point, receivedAt + index)
    );

    setPoints((current) => [...current, ...nextPoints]);
  }, []);

  const addLine = useCallback((line: string) => {
    setLastLine(line);

    const result = parseScannerLine(line);

    if (result.ok) {
      setPoints((current) => [...current, createScanPoint(result.point)]);
    } else {
      setErrors((current) => [...current, result.error]);
    }

    return result;
  }, []);

  const replacePoints = useCallback((nextPoints: ScanPoint[]) => {
    setPoints(nextPoints);
    setErrors([]);
    setLastLine(null);
  }, []);

  const clear = useCallback(() => {
    setPoints([]);
    setErrors([]);
    setLastLine(null);
  }, []);

  const stats = useMemo(() => calculateScanStats(points, errors), [points, errors]);
  const lastPoint = points.length > 0 ? points[points.length - 1] : null;

  return {
    points,
    errors,
    lastLine,
    lastPoint,
    stats,
    addRawPoint,
    addRawPoints,
    addLine,
    replacePoints,
    clear,
  };
}
