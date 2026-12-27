/**
 * Nearest point under one linear matrix inequality and some linear ones:
 *   minimise    |y - goal|^2 + RHO s     over y and s >= 0
 *   subject to  F(y) + s I >= 0 (semidefinite),   F(y) = F_0 + sum_k y_k F_k
 *               a_r . y + b_r + s >= 0            for every row r
 *
 * The slack s is an exact penalty: it is zero whenever the constraints can be
 * met and RHO exceeds the sum of the multipliers. With it the problem always
 * has a solution, and y = 0 with a large enough s is a strictly feasible start.
 *
 * Log-barrier method: for increasing t, damped Newton steps on
 *   t (|y - goal|^2 + RHO s) - log det(F(y) + s I) - sum_r log(a_r . y + b_r + s) - log s
 */
import { cholesky, choleskySolve, dot, whiten, type Matrix } from './matrix.ts'

export type NearestPointProblem = {
  goal: number[]
  /** F_0 */
  constant: Matrix
  /** F_k, one for each entry of y */
  slopes: Matrix[]
  rows: { a: number[]; b: number }[]
}

const RHO = 1e3
/** Values of t. The objective ends within (size of F + number of rows + 1) / t of the optimum. */
const PATH = [1, 1e2, 1e4, 1e6, 1e8]
/** A step from a squared Newton decrement below this one is the last for its t: the next would be far smaller. */
const CENTRED = 0.02
const MAX_NEWTON_STEPS = 50

export function nearestPoint({ goal, constant, slopes, rows }: NearestPointProblem): number[] {
  // The slack is the last entry of z, and s >= 0 is one more row.
  const n = goal.length
  const identity = constant.map((row, i) => row.map((_, j) => (i === j ? 1 : 0)))
  const directions = [...slopes, identity]
  const limits = [...rows.map(({ a, b }) => ({ a: [...a, 1], b })), { a: [...goal.map(() => 0), 1], b: 0 }]
  // The trace of a change of F, plus the sum of the changes of the rows, is its product with `units`.
  const units = [...limits.map(() => 1), ...identity.flat()]
  // F_1, F_2, ... entry by entry, so that F(z) is a table of dot products.
  const entries = constant.map((row, i) => row.map((_, j) => directions.map((d) => d[i][j])))

  /** The function to minimise at z with what its derivatives need, or null outside its domain. */
  function evaluate(z: number[], t: number) {
    const margins = limits.map(({ a, b }) => dot(a, z) + b)
    if (margins.some((margin) => margin <= 0)) return null
    const factor = cholesky(constant.map((row, i) => row.map((value, j) => value + dot(entries[i][j], z))))
    if (!factor) return null
    let value = t * RHO * z[n]
    for (let k = 0; k < n; k++) value += t * (z[k] - goal[k]) ** 2
    for (const margin of margins) value -= Math.log(margin)
    for (let i = 0; i < factor.length; i++) value -= 2 * Math.log(factor[i][i])
    return { value, margins, factor }
  }

  // By Gershgorin's theorem, F_0 + s I is positive definite from this s on.
  const deficits = constant.map((row, i) => row.reduce((sum, value, j) => sum + (i === j ? 0 : Math.abs(value)), -row[i]))
  let z = [...goal.map(() => 0), 1 + Math.max(0, ...deficits, ...rows.map(({ b }) => -b))]

  for (const t of PATH) {
    let here = evaluate(z, t)!
    for (let count = 0; count < MAX_NEWTON_STEPS; count++) {
      const { margins, factor } = here
      // With F(z) = C C', direction k changes the constraints by C^-1 F_k C^-T and a_rk / margin_r.
      // The Hessian of the logarithms is the table of inner products of these relative changes.
      const changes = directions.map((d, k) =>
        limits.map(({ a }, r) => a[k] / margins[r]).concat(whiten(factor, d)))
      const gradient = changes.map((change, k) => t * (k < n ? 2 * (z[k] - goal[k]) : RHO) - dot(change, units))
      const hessian = changes.map((left, k) => changes.map((right, l) =>
        l > k ? 0 : dot(left, right) + (k === l && k < n ? 2 * t : 0)))

      const newton = cholesky(hessian) // reads the lower triangle only
      if (!newton) break
      const direction = choleskySolve(newton, gradient)
      const decrement = dot(gradient, direction)

      let size = 1
      let candidate = z
      let there: typeof here | null = null
      while (size > 1e-10 && !there) {
        candidate = z.map((value, k) => value - size * direction[k])
        there = evaluate(candidate, t)
        if (there && there.value > here.value - 0.1 * size * decrement) there = null
        size /= 2
      }
      if (!there) break // rounding hides any further decrease
      z = candidate
      here = there
      if (decrement < CENTRED) break
    }
  }
  return z.slice(0, n)
}
