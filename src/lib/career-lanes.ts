import { parsePeriod } from "./dates.ts";

/** A stretch of a lane between two rows, as an SVG path; y runs from 0 (upper row) to 100 (lower row). */
export interface LanePiece {
  /** Row at the upper end. The piece above the first row, for an activity that is still open, has -1. */
  below: number;
  d: string;
}

export interface Lane {
  /** Column of the lane. Column 0 is the trunk. */
  column: number;
  pieces: LanePiece[];
}

const x = (column: number) => column + 0.5;
const straight = (column: number) => `M${x(column)} 100V0`;

/** An S-curve that goes up from one column to another, with vertical ends. */
function curve(from: number, fromY: number, to: number, toY: number): string {
  const middle = (fromY + toY) / 2;
  return `M${x(from)} ${fromY}C${x(from)} ${middle} ${x(to)} ${middle} ${x(to)} ${toY}`;
}

/**
 * Draw activities as the lanes of a git graph. The input is sorted by start,
 * latest first; each lane begins at its own row and runs up to where it ended.
 *
 * The trunk is one unbroken succession of activities: below each comes the one
 * that lasted longest into it, and of several, the one that began first. The
 * others branch off the trunk and merge back. The later an activity began, the
 * closer it runs to the trunk, so a branch crosses nothing that is under way.
 */
export function careerLanes(items: { time: string }[]): { lanes: Lane[]; columns: number } {
  const periods = items.map((item) => parsePeriod(item.time));
  const trunkAbove = new Map<number, number>();
  for (let row = 0; row < items.length - 1; ) {
    let next = row + 1;
    const reach = (i: number) => Math.min(periods[i].end, periods[row].start);
    for (let i = next + 1; i < items.length; i++) if (reach(i) >= reach(next)) next = i;
    trunkAbove.set(next, row);
    row = next;
  }
  const onTrunk = (row: number) => row === 0 || trunkAbove.has(row);

  const lanes: Lane[] = [];
  periods.forEach(({ start, end }, row) => {
    const pieces: LanePiece[] = [];
    const isOpen = end === Number.POSITIVE_INFINITY;

    if (onTrunk(row)) {
      const top = trunkAbove.get(row) ?? (isOpen ? -1 : 0);
      for (let below = top; below < row; below++) pieces.push({ below, d: straight(0) });
      lanes.push({ column: 0, pieces });
      return;
    }

    const later = lanes.filter((lane, i) => lane.column > 0 && periods[i].start < end);
    const column = 1 + Math.max(0, ...later.map((lane) => lane.column));

    /** The row above the end of the lane: the first activity that began when this one was over. */
    const top = periods.findLastIndex((period, i) => i < row && period.start >= end);
    if (isOpen) {
      pieces.push({ below: -1, d: straight(column) });
    } else {
      const atNode = top >= 0 && onTrunk(top) && periods[top].start === end;
      pieces.push({ below: top, d: curve(column, 100, 0, atNode ? 0 : 50) });
    }
    for (let below = top + 1; below < row; below++) pieces.push({ below, d: straight(column) });

    const fromNode = onTrunk(row + 1) && periods[row + 1].start === start;
    pieces.push({ below: row, d: curve(0, fromNode ? 100 : 50, column, 0) });
    lanes.push({ column, pieces });
  });

  return { lanes, columns: 1 + Math.max(0, ...lanes.map((lane) => lane.column)) };
}
