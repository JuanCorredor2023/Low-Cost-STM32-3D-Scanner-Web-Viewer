import { Download } from "lucide-react";
import { downloadTextFile } from "../lib/download";
import {
  createScanExportFilename,
  exportPointsToCSV,
  exportPointsToOBJ,
} from "../lib/exporters";
import type { ScanPoint } from "../types/scanner";

interface ExportButtonsProps {
  points: ScanPoint[];
}

export function ExportButtons({ points }: ExportButtonsProps) {
  const disabled = points.length === 0;

  const exportOBJ = async () => {
    await downloadTextFile(
      createScanExportFilename("obj"),
      exportPointsToOBJ(points),
      "model/obj;charset=utf-8"
    );
  };

  const exportCSV = async () => {
    await downloadTextFile(
      createScanExportFilename("csv"),
      exportPointsToCSV(points),
      "text/csv;charset=utf-8"
    );
  };

  return (
    <div className="export-actions">
      <button className="button button-accent" type="button" onClick={exportOBJ} disabled={disabled}>
        <Download size={16} aria-hidden="true" />
        OBJ
      </button>
      <button className="button" type="button" onClick={exportCSV} disabled={disabled}>
        <Download size={16} aria-hidden="true" />
        CSV
      </button>
      <span className="export-count">{points.length.toLocaleString()} puntos</span>
    </div>
  );
}
