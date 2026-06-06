import { createScanPoint } from "./coordinates";
import type { RawScanPoint, ScanPoint } from "../types/scanner";

export interface MockScanOptions {
  count?: number;
  thetaSteps?: number;
  phiMin?: number;
  phiMax?: number;
  minDistance?: number;
  maxDistance?: number;
  noise?: number;
  seed?: number;
  receivedAt?: number;
}

const DEFAULT_MOCK_SCAN_OPTIONS = {
  count: 2400,
  thetaSteps: 180,
  phiMin: 12,
  phiMax: 148,
  minDistance: 70,
  maxDistance: 180,
  noise: 4,
  seed: 3,
  receivedAt: 0,
} satisfies Required<MockScanOptions>;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function roundMillimeter(value: number): number {
  return Number(value.toFixed(3));
}

function createMockDistance(
  theta: number,
  phi: number,
  options: Required<MockScanOptions>
): number {
  const thetaRad = (theta * Math.PI) / 180;
  const phiRad = (phi * Math.PI) / 180;
  const span = options.maxDistance - options.minDistance;
  const base = options.minDistance + span * 0.55;
  const shoulder = Math.sin(phiRad * 2.2) * span * 0.12;
  const twist = Math.cos(thetaRad * 3 + phiRad * 0.7) * span * 0.08;
  const ridge = Math.sin((theta + phi + options.seed * 11) * 0.09) * options.noise;

  return roundMillimeter(clamp(base + shoulder + twist + ridge, options.minDistance, options.maxDistance));
}

export function createMockRawScanPoints(options: MockScanOptions = {}): RawScanPoint[] {
  const resolved: Required<MockScanOptions> = {
    ...DEFAULT_MOCK_SCAN_OPTIONS,
    ...options,
  };
  const phiSteps = Math.max(2, Math.ceil(resolved.count / resolved.thetaSteps));
  const points: RawScanPoint[] = [];

  for (let index = 0; index < resolved.count; index += 1) {
    const thetaIndex = index % resolved.thetaSteps;
    const phiIndex = Math.floor(index / resolved.thetaSteps);
    const theta = roundMillimeter((thetaIndex / resolved.thetaSteps) * 360);
    const phiProgress = phiIndex / Math.max(phiSteps - 1, 1);
    const phi = roundMillimeter(
      resolved.phiMin + (resolved.phiMax - resolved.phiMin) * phiProgress
    );

    points.push({
      distance: createMockDistance(theta, phi, resolved),
      theta,
      phi,
    });
  }

  return points;
}

export function createMockScanPoints(options: MockScanOptions = {}): ScanPoint[] {
  const resolved = {
    ...DEFAULT_MOCK_SCAN_OPTIONS,
    ...options,
  };

  return createMockRawScanPoints(resolved).map((point, index) =>
    createScanPoint(point, resolved.receivedAt + index)
  );
}

export function createMockScannerLines(options: MockScanOptions = {}): string[] {
  return createMockRawScanPoints(options).map(
    (point) => `P,${point.distance},${point.theta},${point.phi}`
  );
}
