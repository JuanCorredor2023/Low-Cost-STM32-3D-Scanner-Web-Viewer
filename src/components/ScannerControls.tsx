import {
  Database,
  Pause,
  Play,
  Plug,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Unplug,
} from "lucide-react";
import type { ScannerStatus, ScanPoint, ScanPointFilters } from "../types/scanner";
import { ExportButtons } from "./ExportButtons";

interface ScannerControlsProps {
  status: ScannerStatus;
  baudRate: number;
  pointCount: number;
  filteredPointCount: number;
  pointSize: number;
  filters: ScanPointFilters;
  showGrid: boolean;
  showAxes: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onStart: () => void;
  onPause: () => void;
  onClear: () => void;
  onLoadMockData: (count: number) => void;
  onBaudRateChange: (baudRate: number) => void;
  onPointSizeChange: (size: number) => void;
  onFiltersChange: (filters: ScanPointFilters) => void;
  onShowGridChange: (showGrid: boolean) => void;
  onShowAxesChange: (showAxes: boolean) => void;
  exportPoints: ScanPoint[];
}

function parseOptionalNumber(value: string): number | undefined {
  if (value.trim() === "") {
    return undefined;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : undefined;
}

export function ScannerControls({
  status,
  baudRate,
  pointCount,
  filteredPointCount,
  pointSize,
  filters,
  showGrid,
  showAxes,
  onConnect,
  onDisconnect,
  onStart,
  onPause,
  onClear,
  onLoadMockData,
  onBaudRateChange,
  onPointSizeChange,
  onFiltersChange,
  onShowGridChange,
  onShowAxesChange,
  exportPoints,
}: ScannerControlsProps) {
  const connected = status === "connected" || status === "capturing" || status === "paused";
  const busy =
    status === "connecting" || status === "disconnecting" || status === "unsupported";

  return (
    <aside className="panel controls-panel">
      <div className="panel-heading">
        <h2>Control</h2>
        <span>{filteredPointCount.toLocaleString()} visibles</span>
      </div>

      <div className="button-grid">
        <button
          className="button button-accent"
          type="button"
          onClick={onConnect}
          disabled={connected || busy}
        >
          <Plug size={16} aria-hidden="true" />
          Conectar
        </button>
        <button
          className="button"
          type="button"
          onClick={onDisconnect}
          disabled={!connected || busy}
        >
          <Unplug size={16} aria-hidden="true" />
          Desconectar
        </button>
        <button
          className="button button-run"
          type="button"
          onClick={onStart}
          disabled={status === "capturing"}
        >
          <Play size={16} aria-hidden="true" />
          Iniciar
        </button>
        <button
          className="button"
          type="button"
          onClick={onPause}
          disabled={status !== "capturing"}
        >
          <Pause size={16} aria-hidden="true" />
          Pausar
        </button>
        <button className="button" type="button" onClick={() => onLoadMockData(2400)}>
          <Database size={16} aria-hidden="true" />
          Simulado
        </button>
        <button className="button" type="button" onClick={() => onLoadMockData(10000)}>
          <RotateCcw size={16} aria-hidden="true" />
          10k
        </button>
        <button
          className="button button-danger"
          type="button"
          onClick={onClear}
          disabled={pointCount === 0}
        >
          <Trash2 size={16} aria-hidden="true" />
          Limpiar
        </button>
      </div>

      <div className="control-group">
        <div className="group-title">
          <SlidersHorizontal size={15} aria-hidden="true" />
          Captura
        </div>
        <label className="field">
          <span>Baud rate</span>
          <select
            value={baudRate}
            onChange={(event) => onBaudRateChange(Number(event.target.value))}
          >
            <option value={9600}>9600</option>
            <option value={57600}>57600</option>
            <option value={115200}>115200</option>
            <option value={230400}>230400</option>
          </select>
        </label>
        <label className="field">
          <span>Tamano de punto</span>
          <input
            max={8}
            min={1}
            step={0.25}
            type="range"
            value={pointSize}
            onChange={(event) => onPointSizeChange(Number(event.target.value))}
          />
        </label>
      </div>

      <div className="control-group">
        <div className="group-title">Filtros</div>
        <label className="check-row">
          <input
            checked={filters.ignoreZeroDistance}
            type="checkbox"
            onChange={(event) =>
              onFiltersChange({ ...filters, ignoreZeroDistance: event.target.checked })
            }
          />
          Ignorar distancia 0
        </label>
        <label className="field">
          <span>Distancia minima</span>
          <input
            inputMode="decimal"
            placeholder="sin minimo"
            type="number"
            value={filters.minDistance ?? ""}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                minDistance: parseOptionalNumber(event.target.value),
              })
            }
          />
        </label>
        <label className="field">
          <span>Distancia maxima</span>
          <input
            inputMode="decimal"
            placeholder="sin maximo"
            type="number"
            value={filters.maxDistance ?? ""}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                maxDistance: parseOptionalNumber(event.target.value),
              })
            }
          />
        </label>
      </div>

      <div className="control-group">
        <div className="group-title">Visor</div>
        <label className="check-row">
          <input
            checked={showGrid}
            type="checkbox"
            onChange={(event) => onShowGridChange(event.target.checked)}
          />
          Grid
        </label>
        <label className="check-row">
          <input
            checked={showAxes}
            type="checkbox"
            onChange={(event) => onShowAxesChange(event.target.checked)}
          />
          Ejes XYZ
        </label>
      </div>

      <ExportButtons points={exportPoints} />
    </aside>
  );
}
