/** Dense helpers for the few small symmetric matrices of the connectivity simulation. */
export type Matrix = number[][]

export function dot(a: number[], b: number[]): number {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}

/** Lower triangular C with C C' = m, or null if m is not positive definite. */
export function cholesky(m: Matrix): Matrix | null {
  const c: Matrix = []
  for (let i = 0; i < m.length; i++) {
    c.push(new Array(m.length).fill(0))
    for (let j = 0; j <= i; j++) {
      let sum = m[i][j]
      for (let k = 0; k < j; k++) sum -= c[i][k] * c[j][k]
      if (i !== j) c[i][j] = sum / c[j][j]
      else if (sum > 0) c[i][i] = Math.sqrt(sum)
      else return null
    }
  }
  return c
}

/** Solves C C' x = b for the factor C of `cholesky`. */
export function choleskySolve(c: Matrix, b: number[]): number[] {
  const x = b.slice()
  for (let i = 0; i < x.length; i++) {
    for (let k = 0; k < i; k++) x[i] -= c[i][k] * x[k]
    x[i] /= c[i][i]
  }
  for (let i = x.length - 1; i >= 0; i--) {
    for (let k = i + 1; k < x.length; k++) x[i] -= c[k][i] * x[k]
    x[i] /= c[i][i]
  }
  return x
}

/** C^-1 m C^-T for lower triangular C, row by row in one list. */
export function whiten(c: Matrix, m: Matrix): number[] {
  const n = m.length
  const w = m.flat()
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < i; k++) w[i * n + j] -= c[i][k] * w[k * n + j]
      w[i * n + j] /= c[i][i]
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < j; k++) w[i * n + j] -= c[j][k] * w[i * n + k]
      w[i * n + j] /= c[j][j]
    }
  }
  return w
}

/** Eigenvalues of a symmetric matrix in ascending order, by cyclic Jacobi rotations. */
export function symmetricEigenvalues(m: Matrix): number[] {
  const a = m.map((row) => row.slice())
  const n = a.length
  for (let sweep = 0; sweep < 20; sweep++) {
    let largest = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        largest = Math.max(largest, Math.abs(a[p][q]))
        const angle = Math.atan2(2 * a[p][q], a[q][q] - a[p][p]) / 2
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        for (let k = 0; k < n; k++) {
          const [kp, kq] = [a[k][p], a[k][q]]
          a[k][p] = cos * kp - sin * kq
          a[k][q] = sin * kp + cos * kq
        }
        for (let k = 0; k < n; k++) {
          const [pk, qk] = [a[p][k], a[q][k]]
          a[p][k] = cos * pk - sin * qk
          a[q][k] = sin * pk + cos * qk
        }
      }
    }
    if (largest < 1e-14) break
  }
  return a.map((row, i) => row[i]).sort((x, y) => x - y)
}
