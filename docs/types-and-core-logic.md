# Tipos y logica base

## Tipos TypeScript principales

### `RawScanPoint`

Lectura cruda recibida desde el STM32 despues de parsear la linea.

```ts
export interface RawScanPoint {
  distance: number;
  theta: number;
  phi: number;
}
```

### `CartesianPoint`

Coordenadas calculadas para render y exportacion OBJ.

```ts
export interface CartesianPoint {
  x: number;
  y: number;
  z: number;
}
```

### `ScanPoint`

Punto completo que conserva datos crudos y calculados.

```ts
export interface ScanPoint extends RawScanPoint, CartesianPoint {
  receivedAt?: number;
}
```

### `ScannerStatus`

Estado de conexion y captura.

```ts
export type ScannerStatus =
  | "unsupported"
  | "disconnected"
  | "connecting"
  | "connected"
  | "capturing"
  | "paused"
  | "disconnecting"
  | "error";
```

### `ScannerSession`

Estado general de una captura.

```ts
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
```

### `ScannerParseError`

Error no critico al interpretar una linea.

```ts
export interface ScannerParseError {
  line: string;
  reason:
    | "empty_line"
    | "invalid_prefix"
    | "invalid_column_count"
    | "invalid_number"
    | "non_finite_number";
  message: string;
  receivedAt: number;
}
```

### `ParseResult`

Resultado del parser.

```ts
export type ParseResult =
  | { ok: true; point: RawScanPoint }
  | { ok: false; error: ScannerParseError };
```

### `ScanStats`

Estadisticas derivadas para UI.

```ts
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
```

### `ScanPointFilters`

Filtros basicos del MVP o MVP 2.

```ts
export interface ScanPointFilters {
  ignoreZeroDistance: boolean;
  minDistance?: number;
  maxDistance?: number;
}
```

## Parser base

Pseudocodigo:

```text
function parseScannerLine(line):
  trimmed = trim(line)

  if trimmed is empty:
    return error empty_line

  parts = split trimmed by comma

  if parts length is not 4:
    return error invalid_column_count

  if parts[0] is not "P":
    return error invalid_prefix

  distance = Number(parts[1])
  theta = Number(parts[2])
  phi = Number(parts[3])

  if any value is NaN:
    return error invalid_number

  if any value is Infinity or -Infinity:
    return error non_finite_number

  return ok RawScanPoint
```

Codigo base sugerido:

```ts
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

  const raw: RawScanPoint = {
    distance: Number(parts[1]),
    theta: Number(parts[2]),
    phi: Number(parts[3]),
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
```

## Conversion base

```ts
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

export function createScanPoint(raw: RawScanPoint): ScanPoint {
  return {
    ...raw,
    ...sphericalToCartesian(raw),
    receivedAt: Date.now(),
  };
}
```

## Exportador OBJ base

```ts
import type { ScanPoint } from "../types/scanner";

export function exportPointsToOBJ(points: ScanPoint[]): string {
  return points
    .flatMap((point, index) => createSmallMarker(point, index))
    .join("\n");
}
```

## Exportador CSV base

```ts
import type { ScanPoint } from "../types/scanner";

const CSV_HEADER = "distance,theta,phi,x,y,z";

export function exportPointsToCSV(points: ScanPoint[]): string {
  const rows = points.map((point) =>
    [
      point.distance,
      point.theta,
      point.phi,
      point.x,
      point.y,
      point.z,
    ].join(",")
  );

  return [CSV_HEADER, ...rows].join("\n");
}
```

## Filtros basicos sugeridos

```ts
import type { ScanPoint, ScanPointFilters } from "../types/scanner";

export function filterScanPoints(
  points: ScanPoint[],
  filters: ScanPointFilters
): ScanPoint[] {
  return points.filter((point) => {
    if (!Number.isFinite(point.distance)) return false;
    if (!Number.isFinite(point.x)) return false;
    if (!Number.isFinite(point.y)) return false;
    if (!Number.isFinite(point.z)) return false;
    if (filters.ignoreZeroDistance && point.distance === 0) return false;
    if (filters.minDistance != null && point.distance < filters.minDistance) return false;
    if (filters.maxDistance != null && point.distance > filters.maxDistance) return false;
    return true;
  });
}
```

## Promedio opcional por `theta` y `phi`

En MVP 2 se puede agregar un promedio por combinacion angular para reducir ruido:

```text
key = `${theta}:${phi}`
group points by key
average distance
convert averaged point to x,y,z
```

Esto no debe bloquear el MVP 1. Primero hay que capturar y visualizar puntos crudos.
