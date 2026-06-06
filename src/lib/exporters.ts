import type { ScanPoint } from "../types/scanner";

export type ScanExportExtension = "obj" | "csv";

const MIN_MARKER_SIZE = 0.4;
const MAX_MARKER_SIZE = 2.5;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function createScanExportFilename(
  extension: ScanExportExtension,
  date = new Date()
): string {
  const timestamp = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-");
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(
    date.getSeconds()
  )}`;

  return `scan-${timestamp}-${time}.${extension}`;
}

export function exportPointsToOBJ(points: ScanPoint[]): string {
  const markerSize = calculateOBJMarkerSize(points);
  const header = [
    "# 3D Scanner MVP point cloud",
    "# OBJ visual export: each scan point is a small octahedron marker.",
    "# This is not a reconstructed surface mesh.",
    `# points ${points.length}`,
    `# marker_size ${formatOBJNumber(markerSize)}`,
    "o scan_point_markers",
    "s off",
  ];
  const geometry = points.flatMap((point, index) =>
    createOBJMarkerGeometry(point, index, markerSize)
  );

  return [...header, ...geometry].join("\n");
}

export function exportPointsToCSV(points: ScanPoint[]): string {
  const header = "distance,theta,phi,x,y,z";
  const rows = points.map(
    (point) =>
      `${formatOBJNumber(point.distance)},${formatOBJNumber(point.theta)},${formatOBJNumber(point.phi)},${formatOBJNumber(point.x)},${formatOBJNumber(point.y)},${formatOBJNumber(point.z)}`
  );

  return [header, ...rows].join("\n");
}

function calculateOBJMarkerSize(points: ScanPoint[]): number {
  if (points.length < 2) {
    return 1;
  }

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const zs = points.map((point) => point.z);
  const width = Math.max(...xs) - Math.min(...xs);
  const depth = Math.max(...ys) - Math.min(...ys);
  const height = Math.max(...zs) - Math.min(...zs);
  const diagonal = Math.hypot(width, depth, height);

  if (!Number.isFinite(diagonal) || diagonal === 0) {
    return 1;
  }

  return Math.min(Math.max(diagonal * 0.003, MIN_MARKER_SIZE), MAX_MARKER_SIZE);
}

function createOBJMarkerGeometry(
  point: ScanPoint,
  pointIndex: number,
  markerSize: number
): string[] {
  const vertexOffset = pointIndex * 6;
  const top = vertexOffset + 1;
  const bottom = vertexOffset + 2;
  const right = vertexOffset + 3;
  const left = vertexOffset + 4;
  const front = vertexOffset + 5;
  const back = vertexOffset + 6;

  return [
    `v ${formatOBJNumber(point.x)} ${formatOBJNumber(point.y)} ${formatOBJNumber(point.z + markerSize)}`,
    `v ${formatOBJNumber(point.x)} ${formatOBJNumber(point.y)} ${formatOBJNumber(point.z - markerSize)}`,
    `v ${formatOBJNumber(point.x + markerSize)} ${formatOBJNumber(point.y)} ${formatOBJNumber(point.z)}`,
    `v ${formatOBJNumber(point.x - markerSize)} ${formatOBJNumber(point.y)} ${formatOBJNumber(point.z)}`,
    `v ${formatOBJNumber(point.x)} ${formatOBJNumber(point.y + markerSize)} ${formatOBJNumber(point.z)}`,
    `v ${formatOBJNumber(point.x)} ${formatOBJNumber(point.y - markerSize)} ${formatOBJNumber(point.z)}`,
    `f ${top} ${right} ${front}`,
    `f ${top} ${front} ${left}`,
    `f ${top} ${left} ${back}`,
    `f ${top} ${back} ${right}`,
    `f ${bottom} ${front} ${right}`,
    `f ${bottom} ${left} ${front}`,
    `f ${bottom} ${back} ${left}`,
    `f ${bottom} ${right} ${back}`,
  ];
}

function formatOBJNumber(value: number): string {
  const rounded = Number(value.toFixed(6));

  return Object.is(rounded, -0) ? "0" : String(rounded);
}
