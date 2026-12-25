// The worked example behind the certificate figure.
//
// Model: x' = A(r) x with A(r) = [0 1; -k(r) -c(r)], r = (r1, r2) in [-1, 1]^2,
//   k(r) = 1 - r1 r2 / 2 + r1^2,   c(r) = 1 - r2 + 2 r2^2,
// and one constant P = [4 1.5; 1.5 2] > 0. If M(r) = -(A(r)'P + P A(r)) is
// positive definite on the whole box, then x'Px is a Lyapunov function for every
// parameter trajectory in the box, however fast it moves.
//
// M has degree 2 in each parameter. On a cell, M(r) is a convex combination of
// its nine Bernstein coefficient matrices, so nine positive definite
// coefficients certify the whole cell. The smallest eigenvalue is concave, so
// the smallest coefficient eigenvalue is also a lower bound for the margin.
// A cell with an indefinite coefficient is inconclusive, not infeasible.

/** Upper triangle of a symmetric 2 by 2 matrix. */
export type Sym2 = { a: number; b: number; d: number }

export type Cell = {
  row: number
  column: number
  /** Parameter bounds of the cell. */
  r1: [number, number]
  r2: [number, number]
  /** Smallest eigenvalue of coefficient (i, j): i runs along r1, j along r2. */
  coefficients: number[][]
  /** Smallest of the nine values above. */
  bound: number
  certified: boolean
}

export const LEVELS = [1, 2, 4, 8] as const
export const DEFAULT_LEVEL = 4

const P = { a: 4, b: 1.5, d: 2 }

// Monomial coefficients: entry [i][j] multiplies r1^i r2^j.
const K = [[1, 0, 0], [0, -0.5, 0], [1, 0, 0]]
const C = [[1, -1, 2], [0, 0, 0], [0, 0, 0]]

const combine = (entry: (i: number, j: number) => number) =>
  [0, 1, 2].map((i) => [0, 1, 2].map((j) => entry(i, j)))
const one = (i: number, j: number) => (i === 0 && j === 0 ? 1 : 0)

// M = -(A'P + PA), entry by entry.
const M11 = combine((i, j) => 2 * P.b * K[i][j])
const M12 = combine((i, j) => P.d * K[i][j] + P.b * C[i][j] - P.a * one(i, j))
const M22 = combine((i, j) => 2 * P.d * C[i][j] - 2 * P.b * one(i, j))

export function smallestEigenvalue({ a, b, d }: Sym2): number {
  return (a + d) / 2 - Math.hypot((a - d) / 2, b)
}

const evaluate = (m: number[][], r1: number, r2: number) =>
  m.reduce((sum, row, i) => sum + r1 ** i * row.reduce((s, v, j) => s + v * r2 ** j, 0), 0)

/** M(r) at one parameter value. */
export function matrixAt(r1: number, r2: number): Sym2 {
  return { a: evaluate(M11, r1, r2), b: evaluate(M12, r1, r2), d: evaluate(M22, r1, r2) }
}

export const marginAt = (r1: number, r2: number) => smallestEigenvalue(matrixAt(r1, r2))

/** Degree 2 monomial to Bernstein coefficients on [lo, hi]. */
function toBernstein([c0, c1, c2]: number[], lo: number, hi: number): number[] {
  const at = (r: number) => c0 + c1 * r + c2 * r * r
  // The middle coefficient is the blossom of the quadratic at (lo, hi).
  return [at(lo), c0 + (c1 * (lo + hi)) / 2 + c2 * lo * hi, at(hi)]
}

/** Tensor-product Bernstein coefficients of one entry on a cell. */
export function bernsteinOnCell(m: number[][], r1: [number, number], r2: [number, number]) {
  const alongR2 = m.map((row) => toBernstein(row, ...r2))
  const columns = [0, 1, 2].map((j) => toBernstein(alongR2.map((row) => row[j]), ...r1))
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => columns[j][i]))
}

/** The nine coefficient matrices of M on a cell. */
export function coefficientMatrices(r1: [number, number], r2: [number, number]): Sym2[][] {
  const [a, b, d] = [M11, M12, M22].map((m) => bernsteinOnCell(m, r1, r2))
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => ({ a: a[i][j], b: b[i][j], d: d[i][j] })))
}

/** Row 0 is the top row, where r2 is largest, as in a plot. */
export function certifyGrid(n: number): Cell[] {
  const edge = (i: number) => -1 + (2 * i) / n
  return Array.from({ length: n * n }, (_, index) => {
    const row = Math.floor(index / n)
    const column = index % n
    const r1: [number, number] = [edge(column), edge(column + 1)]
    const r2: [number, number] = [edge(n - 1 - row), edge(n - row)]
    const coefficients = coefficientMatrices(r1, r2).map((line) => line.map(smallestEigenvalue))
    const bound = Math.min(...coefficients.flat())
    return { row, column, r1, r2, coefficients, bound, certified: bound > 0 }
  })
}

/** Smallest margin found on a sample lattice of a cell. Evidence, not a proof. */
export function sampledMargin(cell: Pick<Cell, 'r1' | 'r2'>, steps = 32): number {
  let least = Infinity
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const at = ([lo, hi]: [number, number], s: number) => lo + ((hi - lo) * s) / steps
      least = Math.min(least, marginAt(at(cell.r1, i), at(cell.r2, j)))
    }
  }
  return least
}

export function explainInconclusive(cell: Cell): string {
  const floor = (Math.floor(sampledMargin(cell) * 100) / 100).toFixed(2)
  return `The smallest is not positive, so the test decides nothing about this cell. At sampled points the smallest eigenvalue of M(ρ) stays above ${floor}, so a finer grid is worth trying.`
}

/** Level curves of the exact margin as an SVG path in a [0, size] square. */
export function marginContour(level: number, size: number, steps = 96): string {
  const h = size / steps
  const value = (i: number, j: number) => marginAt(-1 + (2 * i) / steps, 1 - (2 * j) / steps) - level
  const grid = Array.from({ length: steps + 1 }, (_, j) =>
    Array.from({ length: steps + 1 }, (_, i) => value(i, j)))
  const n = (v: number) => String(Math.round(v * 10) / 10)
  let d = ''
  for (let j = 0; j < steps; j++) {
    for (let i = 0; i < steps; i++) {
      // Two triangles per square: no ambiguous saddle case.
      const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]
      for (const triangle of [[0, 1, 2], [0, 2, 3]]) {
        const crossings: string[] = []
        for (let k = 0; k < 3; k++) {
          const [p, q] = [corners[triangle[k]], corners[triangle[(k + 1) % 3]]]
          const [u, v] = [grid[p[1]][p[0]], grid[q[1]][q[0]]]
          if (u > 0 === v > 0) continue
          const t = u / (u - v)
          crossings.push(`${n((p[0] + (q[0] - p[0]) * t) * h)} ${n((p[1] + (q[1] - p[1]) * t) * h)}`)
        }
        if (crossings.length === 2) d += `M${crossings[0]}L${crossings[1]}`
      }
    }
  }
  return d
}
