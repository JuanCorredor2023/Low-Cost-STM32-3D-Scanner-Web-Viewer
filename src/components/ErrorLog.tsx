import type { ScannerParseError, SerialConnectionError } from "../types/scanner";

interface ErrorLogProps {
  parseErrors: ScannerParseError[];
  connectionError: SerialConnectionError | null;
  limit?: number;
}

export function ErrorLog({ parseErrors, connectionError, limit = 8 }: ErrorLogProps) {
  const recentErrors = parseErrors.slice(-limit).reverse();

  return (
    <section className="error-log" aria-label="Errores recientes">
      <div className="panel-heading">
        <h2>Errores</h2>
        <span>{parseErrors.length.toLocaleString()}</span>
      </div>

      {connectionError ? (
        <div className="error-row error-row-critical">
          <strong>Conexion</strong>
          <span>{connectionError.message}</span>
        </div>
      ) : null}

      {recentErrors.length === 0 && !connectionError ? (
        <p className="muted">Sin errores recientes.</p>
      ) : null}

      <div className="error-list">
        {recentErrors.map((error) => (
          <div className="error-row" key={`${error.receivedAt}-${error.line}`}>
            <strong>{error.reason}</strong>
            <span>{error.line || "(linea vacia)"}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
