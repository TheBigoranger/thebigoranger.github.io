import test from "node:test";
import assert from "node:assert/strict";
import {
  LEVELS,
  certifyGrid,
  coefficientMatrices,
  marginAt,
  matrixAt,
  sampledFloor,
  sampledMargin,
} from "../src/lib/certificate.ts";

// The model written out again, independently of the module.
const P = [[4, 1.5], [1.5, 2]];
const multiply = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((s, v, k) => s + v * Y[k][j], 0)));
const transpose = (X) => X[0].map((_, j) => X.map((row) => row[j]));
const reference = (r1, r2) => {
  const A = [[0, 1], [-(1 - 0.5 * r1 * r2 + r1 ** 2), -(1 - r2 + 2 * r2 ** 2)]];
  const [L, R] = [multiply(transpose(A), P), multiply(P, A)];
  return L.map((row, i) => row.map((v, j) => -(v + R[i][j])));
};
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, `${x} is not ${y}`);

test("M(r) equals -(A'P + PA)", () => {
  assert.ok(P[0][0] * P[1][1] - P[0][1] ** 2 > 0);
  for (const r1 of [-1, -0.3, 0, 0.7, 1]) {
    for (const r2 of [-1, -0.6, 0.2, 1]) {
      const m = matrixAt(r1, r2);
      const R = reference(r1, r2);
      close(m.a, R[0][0]);
      close(m.b, R[0][1]);
      close(m.b, R[1][0]);
      close(m.d, R[1][1]);
    }
  }
});

test("Bernstein coefficients reproduce M(r) inside a cell", () => {
  const [r1, r2] = [[-0.5, 0.25], [0, 0.5]];
  const matrices = coefficientMatrices(r1, r2);
  const basis = (t) => [(1 - t) ** 2, 2 * t * (1 - t), t ** 2];
  for (const s of [0, 0.2, 0.55, 1]) {
    for (const t of [0, 0.35, 0.8, 1]) {
      const exact = matrixAt(r1[0] + (r1[1] - r1[0]) * s, r2[0] + (r2[1] - r2[0]) * t);
      for (const entry of ["a", "b", "d"]) {
        let sum = 0;
        basis(s).forEach((u, i) => basis(t).forEach((v, j) => (sum += u * v * matrices[i][j][entry])));
        close(sum, exact[entry]);
      }
    }
  }
});

test("each cell bound is a lower bound for the sampled margin", () => {
  for (const n of LEVELS) {
    for (const cell of certifyGrid(n)) assert.ok(cell.bound <= sampledMargin(cell) + 1e-12);
  }
});

test("refinement certifies 0 of 1, 2 of 4, 12 of 16 and 64 of 64 cells", () => {
  const counts = LEVELS.map((n) => certifyGrid(n).filter((cell) => cell.certified).length);
  assert.deepEqual(counts, [0, 2, 12, 64]);
  assert.ok(marginAt(0, 0) > 0);
});

test("the quoted floor rounds the sampled margin down to two decimals", () => {
  for (const cell of certifyGrid(4).filter((cell) => !cell.certified)) {
    const floor = sampledFloor(cell);
    assert.match(floor, /^-?\d+\.\d{2}$/);
    assert.ok(Number(floor) <= sampledMargin(cell) && sampledMargin(cell) < Number(floor) + 0.01);
  }
});
