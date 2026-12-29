import type { ModelPart } from "./ModelBrowser";

type Vec3 = [number, number, number];

export const countSteps = (parts: Pick<ModelPart, "step" | "via">[]) =>
  1 + Math.max(...parts.map(({ step = 0, via = [] }) => step + via.length));

/** How far a part is from its place, at a time from 0 (assembled) to 1 (exploded). */
export function offsetAt({ explode = [0, 0, 0], via = [], step = 0 }: ModelPart, steps: number, time: number): Vec3 {
  const stops: Vec3[] = [explode, ...via, [0, 0, 0]];
  const passed = (1 - time) * steps - step;
  const from = Math.min(Math.max(Math.floor(passed), 0), stops.length - 2);
  const share = Math.min(Math.max(passed - from, 0), 1);
  return stops[from].map((value, axis) => value + share * (stops[from + 1][axis] - value)) as Vec3;
}

/** How far a screw is turned, as a quaternion, when it is this far from its place. */
export function screwTurn({ explode = [0, 0, 0], pitch = 1 }: ModelPart, offset: Vec3): number[] {
  const length = Math.hypot(...explode);
  const axis = explode.map((value) => value / length);
  const half = (Math.PI * offset.reduce((sum, value, i) => sum + value * axis[i], 0)) / pitch;
  return [...axis.map((value) => value * Math.sin(half)), Math.cos(half)];
}
