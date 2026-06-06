import type {
  ScanPoint,
  ScannerStatus,
  ScannerParseError,
  ScanStats,
  SerialConnectionError,
} from "../types/scanner";
import { ConnectionStatus } from "./ConnectionStatus";
import { ErrorLog } from "./ErrorLog";

interface StatsPanelProps {
  status: ScannerStatus;
  baudRate: number;
  stats: ScanStats;
  lastLine: string | null;
  lastPoint: ScanPoint | null;
  errors: ScannerParseError[];
  connectionError: SerialConnectionError | null;
  sessionStartedAt: number | null;
}

function formatNumber(value: number | null | undefined, fractionDigits = 2): string {
  if (value === null || value === undefined) {
    return "n/a";
  }

  return Number.isInteger(value) ? String(value) : value.toFixed(fractionDigits);
}

function formatDuration(startedAt: number | null): string {
  if (!startedAt) {
    return "00:00";
  }

  const seconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function StatsPanel({
  status,
  baudRate,
  stats,
  lastLine,
  lastPoint,
  errors,
  connectionError,
  sessionStartedAt,
}: StatsPanelProps) {
  return (
    <aside className="panel stats-panel">
      <div className="panel-heading">
        <h2>Estado</h2>
        <ConnectionStatus status={status} />
      </div>

      <dl className="stats-grid">
        <div>
          <dt>Puntos validos</dt>
          <dd>{stats.pointCount.toLocaleString()}</dd>
        </div>
        <div>
          <dt>Lineas invalidas</dt>
          <dd>{stats.invalidLineCount.toLocaleString()}</dd>
        </div>
        <div>
          <dt>Baud rate</dt>
          <dd>{baudRate.toLocaleString()}</dd>
        </div>
        <div>
          <dt>Sesion</dt>
          <dd>{formatDuration(sessionStartedAt)}</dd>
        </div>
        <div>
          <dt>Distancia min</dt>
          <dd>{formatNumber(stats.minDistance)}</dd>
        </div>
        <div>
          <dt>Distancia max</dt>
          <dd>{formatNumber(stats.maxDistance)}</dd>
        </div>
        <div>
          <dt>Theta</dt>
          <dd>
            {formatNumber(stats.minTheta, 1)} / {formatNumber(stats.maxTheta, 1)}
          </dd>
        </div>
        <div>
          <dt>Phi</dt>
          <dd>
            {formatNumber(stats.minPhi, 1)} / {formatNumber(stats.maxPhi, 1)}
          </dd>
        </div>
      </dl>

      <section className="readout" aria-label="Ultima lectura">
        <div className="panel-heading">
          <h2>Lectura</h2>
        </div>
        <div className="last-line">{lastLine ?? "Sin linea recibida"}</div>
        <dl className="point-grid">
          <div>
            <dt>d</dt>
            <dd>{formatNumber(lastPoint?.distance)}</dd>
          </div>
          <div>
            <dt>theta</dt>
            <dd>{formatNumber(lastPoint?.theta)}</dd>
          </div>
          <div>
            <dt>phi</dt>
            <dd>{formatNumber(lastPoint?.phi)}</dd>
          </div>
          <div>
            <dt>x</dt>
            <dd>{formatNumber(lastPoint?.x)}</dd>
          </div>
          <div>
            <dt>y</dt>
            <dd>{formatNumber(lastPoint?.y)}</dd>
          </div>
          <div>
            <dt>z</dt>
            <dd>{formatNumber(lastPoint?.z)}</dd>
          </div>
        </dl>
      </section>

      <ErrorLog
        connectionError={connectionError}
        limit={8}
        parseErrors={errors}
      />
    </aside>
  );
}
