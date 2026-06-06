import { describe, expect, it } from "vitest";
import {
  createScanExportFilename,
  exportPointsToCSV,
  exportPointsToOBJ,
} from "../lib/exporters";
import type { ScanPoint } from "../types/scanner";

const points: ScanPoint[] = [
  {
    distance: 100,
    theta: 0,
    phi: 90,
    x: 100,
    y: 0,
    z: 0,
  },
  {
    distance: 150,
    theta: 90,
    phi: 45,
    x: 0,
    y: 106.066,
    z: 106.066,
  },
];

describe("exporters", () => {
  it("exports OBJ visible point markers without reconstructing a surface", () => {
    const obj = exportPointsToOBJ(points);

    expect(obj).toContain("# OBJ visual export: each scan point is a small octahedron marker.");
    expect(obj).toContain("# This is not a reconstructed surface mesh.");
    expect(obj).toContain("# points 2");
    expect(obj).toContain("o scan_point_markers");
    expect(obj.match(/^v /gm)).toHaveLength(12);
    expect(obj.match(/^f /gm)).toHaveLength(16);
  });

  it("exports CSV with raw and cartesian columns", () => {
    expect(exportPointsToCSV(points)).toBe(
      [
        "distance,theta,phi,x,y,z",
        "100,0,90,100,0,0",
        "150,90,45,0,106.066,106.066",
      ].join("\n")
    );
  });

  it("keeps the CSV header for empty exports", () => {
    expect(exportPointsToCSV([])).toBe("distance,theta,phi,x,y,z");
  });

  it("creates timestamped scan filenames", () => {
    const date = new Date("2026-06-05T12:30:00");

    expect(createScanExportFilename("obj", date)).toBe("scan-2026-06-05-123000.obj");
    expect(createScanExportFilename("csv", date)).toBe("scan-2026-06-05-123000.csv");
  });
});
