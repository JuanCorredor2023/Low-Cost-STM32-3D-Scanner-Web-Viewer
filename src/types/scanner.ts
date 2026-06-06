export interface RawScanPoint {
  distance: number;
  theta: number;
  phi: number;
}

export interface CartesianPoint {
  x: number;
  y: number;
  z: number;
}

export interface ScanPoint extends RawScanPoint, CartesianPoint {
  receivedAt?: number;
}

export type ScannerStatus =
  | "unsupported"
  | "disconnected"
  | "connecting"
  | "connected"
  | "capturing"
  | "paused"
  | "disconnecting"
  | "error";

export type ScannerParseErrorReason =
  | "empty_line"
  | "invalid_prefix"
  | "invalid_column_count"
  | "invalid_number"
  | "non_finite_number";

export interface ScannerParseError {
  line: string;
  reason: ScannerParseErrorReason;
  message: string;
  receivedAt: number;
}

export type ParseResult =
  | { ok: true; point: RawScanPoint }
  | { ok: false; error: ScannerParseError };

export interface ScannerSession {
  id: string;
  status: ScannerStatus;
  startedAt: number | null;
  endedAt: number | null;
  points: ScanPoint[];
  errors: ScannerParseError[];
  lastLine: string | null;
  lastPoint: ScanPoint | null;
}

export interface ScanStats {
  pointCount: number;
  invalidLineCount: number;
  minDistance: number | null;
  maxDistance: number | null;
  minTheta: number | null;
  maxTheta: number | null;
  minPhi: number | null;
  maxPhi: number | null;
}

export interface ScanPointFilters {
  ignoreZeroDistance: boolean;
  minDistance?: number;
  maxDistance?: number;
}

export interface SerialConnectionError {
  message: string;
  receivedAt: number;
}
