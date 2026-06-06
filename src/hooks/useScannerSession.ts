import { useCallback, useState } from "react";

function createSessionId(): string {
  return `scan-${Date.now().toString(36)}`;
}

export function useScannerSession() {
  const [id, setId] = useState(createSessionId);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);

  const start = useCallback(() => {
    setStartedAt((current) => current ?? Date.now());
    setEndedAt(null);
  }, []);

  const pause = useCallback(() => {
    setEndedAt(Date.now());
  }, []);

  const reset = useCallback(() => {
    setId(createSessionId());
    setStartedAt(null);
    setEndedAt(null);
  }, []);

  return {
    id,
    startedAt,
    endedAt,
    start,
    pause,
    reset,
  };
}
