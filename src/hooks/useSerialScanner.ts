import { useCallback, useEffect, useRef, useState } from "react";
import type { ScannerStatus, SerialConnectionError } from "../types/scanner";

interface SerialPortLike {
  readable: ReadableStream<Uint8Array> | null;
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
}

interface SerialLike {
  requestPort(): Promise<SerialPortLike>;
}

interface UseSerialScannerOptions {
  baudRate: number;
  onLine?: (line: string) => void;
}

function getNavigatorSerial(): SerialLike | null {
  const navigatorWithSerial = navigator as Navigator & { serial?: SerialLike };
  return navigatorWithSerial.serial ?? null;
}

function toConnectionError(error: unknown): SerialConnectionError {
  return {
    message: error instanceof Error ? error.message : "Serial connection failed.",
    receivedAt: Date.now(),
  };
}

export function useSerialScanner({ baudRate, onLine }: UseSerialScannerOptions) {
  const [status, setStatus] = useState<ScannerStatus>(() =>
    getNavigatorSerial() ? "disconnected" : "unsupported"
  );
  const [lastLine, setLastLine] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<SerialConnectionError | null>(
    null
  );

  const portRef = useRef<SerialPortLike | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const shouldReadRef = useRef(false);
  const onLineRef = useRef(onLine);

  useEffect(() => {
    onLineRef.current = onLine;
  }, [onLine]);

  const emitLine = useCallback((line: string) => {
    setLastLine(line);
    onLineRef.current?.(line);
  }, []);

  const readFromPort = useCallback(
    async (port: SerialPortLike) => {
      if (!port.readable) {
        return;
      }

      let buffer = "";
      const decoder = new TextDecoder();
      const reader = port.readable.getReader();
      readerRef.current = reader;

      try {
        while (shouldReadRef.current) {
          const { value, done } = await reader.read();

          if (done || value === undefined) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";
          lines.forEach(emitLine);
        }
      } catch (error) {
        if (shouldReadRef.current) {
          setConnectionError(toConnectionError(error));
          setStatus("error");
        }
      } finally {
        readerRef.current = null;
        reader.releaseLock();

        if (!shouldReadRef.current) {
          setStatus("disconnected");
        }
      }
    },
    [emitLine]
  );

  const connect = useCallback(async () => {
    const serial = getNavigatorSerial();

    if (!serial) {
      setStatus("unsupported");
      return;
    }

    try {
      setConnectionError(null);
      setStatus("connecting");

      const port = await serial.requestPort();
      await port.open({ baudRate });

      portRef.current = port;
      shouldReadRef.current = true;
      setStatus("connected");
      void readFromPort(port);
    } catch (error) {
      shouldReadRef.current = false;
      setConnectionError(toConnectionError(error));
      setStatus("error");
    }
  }, [baudRate, readFromPort]);

  const disconnect = useCallback(async () => {
    shouldReadRef.current = false;
    setStatus("disconnecting");

    try {
      await readerRef.current?.cancel();
    } catch {
      // The reader may already be released by the read loop.
    }

    try {
      await portRef.current?.close();
    } catch (error) {
      setConnectionError(toConnectionError(error));
      setStatus("error");
      return;
    }

    portRef.current = null;
    setStatus(getNavigatorSerial() ? "disconnected" : "unsupported");
  }, []);

  useEffect(() => {
    return () => {
      shouldReadRef.current = false;
      void readerRef.current?.cancel();
      void portRef.current?.close();
    };
  }, []);

  return {
    status,
    lastLine,
    connectionError,
    isSupported: status !== "unsupported",
    connect,
    disconnect,
  };
}
