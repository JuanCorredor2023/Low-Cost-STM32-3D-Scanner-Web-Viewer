import { describe, expect, it } from "vitest";
import { createScanPoint, degreesToRadians, sphericalToCartesian } from "../lib/coordinates";

describe("coordinate conversion", () => {
  it("converts degrees to radians", () => {
    expect(degreesToRadians(0)).toBe(0);
    expect(degreesToRadians(180)).toBeCloseTo(Math.PI);
    expect(degreesToRadians(90)).toBeCloseTo(Math.PI / 2);
  });

  it("maps phi 0 to the positive z axis", () => {
    const point = sphericalToCartesian({ distance: 100, theta: 0, phi: 0 });

    expect(point.x).toBeCloseTo(0);
    expect(point.y).toBeCloseTo(0);
    expect(point.z).toBeCloseTo(100);
  });

  it("maps theta 0 and phi 90 to the positive x axis", () => {
    const point = sphericalToCartesian({ distance: 100, theta: 0, phi: 90 });

    expect(point.x).toBeCloseTo(100);
    expect(point.y).toBeCloseTo(0);
    expect(point.z).toBeCloseTo(0);
  });

  it("maps theta 90 and phi 90 to the positive y axis", () => {
    const point = sphericalToCartesian({ distance: 100, theta: 90, phi: 90 });

    expect(point.x).toBeCloseTo(0);
    expect(point.y).toBeCloseTo(100);
    expect(point.z).toBeCloseTo(0);
  });

  it("creates a full scan point and preserves raw values", () => {
    const point = createScanPoint({ distance: 100, theta: 0, phi: 90 }, 123);

    expect(point).toMatchObject({
      distance: 100,
      theta: 0,
      phi: 90,
      receivedAt: 123,
    });
    expect(point.x).toBeCloseTo(100);
    expect(point.y).toBeCloseTo(0);
    expect(point.z).toBeCloseTo(0);
  });
});
