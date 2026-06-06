import { Activity, Cpu, Gauge, RadioTower } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ConnectionStatus } from "./components/ConnectionStatus";
import { PointCloudViewer } from "./components/PointCloudViewer";
import { ScannerControls } from "./components/ScannerControls";
import { StatsPanel } from "./components/StatsPanel";
import { DEFAULT_SCAN_POINT_FILTERS, filterScanPoints } from "./lib/filters";
import { createMockScannerLines, createMockScanPoints } from "./lib/mockData";
import { calculateScanStats } from "./lib/stats";
import { usePointCloud } from "./hooks/usePointCloud";
import { useScannerSession } from "./hooks/useScannerSession";
import { useSerialScanner } from "./hooks/useSerialScanner";
import type { ScannerStatus } from "./types/scanner";

const INITIAL_MOCK_POINTS = createMockScanPoints({ count: 2400 });

function resolveDisplayStatus(
  serialStatus: ScannerStatus,
  captureEnabled: boolean,
  mockStreaming: boolean
): ScannerStatus {
  if (
    serialStatus === "unsupported" ||
    serialStatus === "connecting" ||
    serialStatus === "disconnecting" ||
    serialStatus === "error"
  ) {
    return serialStatus;
  }

  if (captureEnabled) {
    return "capturing";
  }

  if (mockStreaming) {
    return "paused";
  }

  return serialStatus;
}

function App() {
  const [baudRate, setBaudRate] = useState(115200);
  const [pointSize, setPointSize] = useState(2.5);
  const [filters, setFilters] = useState(DEFAULT_SCAN_POINT_FILTERS);
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [captureEnabled, setCaptureEnabled] = useState(false);
  const [mockStreaming, setMockStreaming] = useState(false);

  const pointCloud = usePointCloud({ initialPoints: INITIAL_MOCK_POINTS });
  const session = useScannerSession();
  const captureEnabledRef = useRef(captureEnabled);
  const mockCursorRef = useRef(0);

  useEffect(() => {
    captureEnabledRef.current = captureEnabled;
  }, [captureEnabled]);

  const handleSerialLine = useCallback(
    (line: string) => {
      if (captureEnabledRef.current) {
        pointCloud.addLine(line);
      }
    },
    [pointCloud]
  );

  const serial = useSerialScanner({
    baudRate,
    onLine: handleSerialLine,
  });

  const displayStatus = resolveDisplayStatus(
    serial.status,
    captureEnabled,
    mockStreaming
  );

  const filteredPoints = useMemo(
    () => filterScanPoints(pointCloud.points, filters),
    [filters, pointCloud.points]
  );
  const visibleStats = useMemo(
    () => calculateScanStats(filteredPoints, pointCloud.errors),
    [filteredPoints, pointCloud.errors]
  );

  useEffect(() => {
    if (!mockStreaming || !captureEnabled) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const cursor = mockCursorRef.current;
      const phiBand = 12 + (cursor % 28) * 5;
      const lines = createMockScannerLines({
        count: 72,
        thetaSteps: 72,
        phiMin: phiBand,
        phiMax: phiBand,
        seed: cursor,
      });

      lines.forEach(pointCloud.addLine);
      mockCursorRef.current += 1;
    }, 180);

    return () => window.clearInterval(intervalId);
  }, [captureEnabled, mockStreaming, pointCloud.addLine]);

  const handleConnect = useCallback(() => {
    setMockStreaming(false);
    void serial.connect();
  }, [serial]);

  const handleDisconnect = useCallback(() => {
    setCaptureEnabled(false);
    setMockStreaming(false);
    session.pause();
    void serial.disconnect();
  }, [serial, session]);

  const handleStart = useCallback(() => {
    session.start();
    setCaptureEnabled(true);

    if (serial.status !== "connected") {
      setMockStreaming(true);
    }
  }, [serial.status, session]);

  const handlePause = useCallback(() => {
    setCaptureEnabled(false);
    setMockStreaming(false);
    session.pause();
  }, [session]);

  const handleClear = useCallback(() => {
    const shouldConfirm = pointCloud.points.length > 1000 && displayStatus === "capturing";

    if (shouldConfirm && !window.confirm("Limpiar la captura activa?")) {
      return;
    }

    pointCloud.clear();
    session.reset();
    setCaptureEnabled(false);
    setMockStreaming(false);
  }, [displayStatus, pointCloud, session]);

  const handleLoadMockData = useCallback(
    (count: number) => {
      pointCloud.replacePoints(createMockScanPoints({ count, receivedAt: Date.now() }));
      session.reset();
      setCaptureEnabled(false);
      setMockStreaming(false);
      mockCursorRef.current = 0;
    },
    [pointCloud, session]
  );

  const lastLine = serial.lastLine ?? pointCloud.lastLine;
  const sourceLabel = mockStreaming ? "Simulado" : serial.isSupported ? "Serial" : "Web Serial";

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">
            <Cpu size={22} />
          </span>
          <div>
            <h1>3D Scanner MVP</h1>
            <p>STM32 / VL53L0X / Point cloud</p>
          </div>
        </div>

        <div className="header-metrics" aria-label="Resumen de captura">
          <div className="metric-chip">
            <Activity size={15} aria-hidden="true" />
            <span>{pointCloud.points.length.toLocaleString()} puntos</span>
          </div>
          <div className="metric-chip">
            <Gauge size={15} aria-hidden="true" />
            <span>{baudRate.toLocaleString()} baud</span>
          </div>
          <div className="metric-chip">
            <RadioTower size={15} aria-hidden="true" />
            <span>{sourceLabel}</span>
          </div>
        </div>

        <ConnectionStatus
          detail={mockStreaming ? "stream" : undefined}
          status={displayStatus}
        />
      </header>

      <main className="workbench">
        <ScannerControls
          baudRate={baudRate}
          exportPoints={filteredPoints}
          filteredPointCount={filteredPoints.length}
          filters={filters}
          onBaudRateChange={setBaudRate}
          onClear={handleClear}
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
          onFiltersChange={setFilters}
          onLoadMockData={handleLoadMockData}
          onPause={handlePause}
          onPointSizeChange={setPointSize}
          onShowAxesChange={setShowAxes}
          onShowGridChange={setShowGrid}
          onStart={handleStart}
          pointCount={pointCloud.points.length}
          pointSize={pointSize}
          showAxes={showAxes}
          showGrid={showGrid}
          status={displayStatus}
        />

        <PointCloudViewer
          pointSize={pointSize}
          points={filteredPoints}
          showAxes={showAxes}
          showGrid={showGrid}
        />

        <StatsPanel
          baudRate={baudRate}
          connectionError={serial.connectionError}
          errors={pointCloud.errors}
          lastLine={lastLine}
          lastPoint={pointCloud.lastPoint}
          sessionStartedAt={session.startedAt}
          stats={visibleStats}
          status={displayStatus}
        />
      </main>
    </div>
  );
}

export default App;
