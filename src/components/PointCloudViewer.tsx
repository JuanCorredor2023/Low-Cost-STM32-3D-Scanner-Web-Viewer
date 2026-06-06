import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import type { ScanPoint } from "../types/scanner";

interface PointCloudViewerProps {
  points: ScanPoint[];
  pointSize: number;
  showGrid: boolean;
  showAxes: boolean;
}

interface PointCloudProps {
  points: ScanPoint[];
  pointSize: number;
}

function PointCloud({ points, pointSize }: PointCloudProps) {
  const positions = useMemo(() => {
    const data = new Float32Array(points.length * 3);

    points.forEach((point, index) => {
      data[index * 3] = point.x;
      data[index * 3 + 1] = point.y;
      data[index * 3 + 2] = point.z;
    });

    return data;
  }, [points]);

  return (
    <points frustumCulled={false}>
      <bufferGeometry key={positions.length}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#8ff069"
        depthWrite={false}
        size={pointSize}
        sizeAttenuation
        transparent
        opacity={0.92}
      />
    </points>
  );
}

export function PointCloudViewer({
  points,
  pointSize,
  showGrid,
  showAxes,
}: PointCloudViewerProps) {
  return (
    <section className="viewer-shell" aria-label="Visor 3D">
      <Canvas
        camera={{ position: [260, -360, 260], fov: 44, near: 0.1, far: 5000 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ camera }) => {
          camera.up.set(0, 0, 1);
          camera.lookAt(0, 0, 60);
        }}
      >
        <color attach="background" args={["#0e100d"]} />
        <fog attach="fog" args={["#0e100d", 700, 2200]} />
        <ambientLight intensity={1.1} />
        <directionalLight position={[240, -320, 400]} intensity={1.6} />

        {showGrid ? (
          <gridHelper
            args={[420, 24, "#6f863d", "#26301e"]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        ) : null}
        {showAxes ? <axesHelper args={[150]} /> : null}
        <PointCloud points={points} pointSize={pointSize} />
        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          makeDefault
          maxDistance={1500}
          minDistance={40}
          target={[0, 0, 60]}
        />
      </Canvas>

      {points.length === 0 ? (
        <div className="viewer-empty">
          <strong>Sin puntos</strong>
          <span>Esperando lecturas o datos simulados.</span>
        </div>
      ) : null}

      <div className="viewer-badge">
        <span>{points.length.toLocaleString()}</span>
        <span>vertices</span>
      </div>
    </section>
  );
}
