import type { ScannerStatus } from "../types/scanner";

const STATUS_LABELS: Record<ScannerStatus, string> = {
  unsupported: "No compatible",
  disconnected: "Desconectado",
  connecting: "Conectando",
  connected: "Conectado",
  capturing: "Capturando",
  paused: "Pausado",
  disconnecting: "Desconectando",
  error: "Error",
};

interface ConnectionStatusProps {
  status: ScannerStatus;
  detail?: string;
}

export function ConnectionStatus({ status, detail }: ConnectionStatusProps) {
  return (
    <span className="status-pill" data-status={status}>
      <span className="status-dot" aria-hidden="true" />
      <span>{STATUS_LABELS[status]}</span>
      {detail ? <span className="status-detail">{detail}</span> : null}
    </span>
  );
}
