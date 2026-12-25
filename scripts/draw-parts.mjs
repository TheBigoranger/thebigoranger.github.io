// Projects the STL files in public/3Dmodels into hidden-line SVG drawings.
//
//   node scripts/draw-parts.mjs
//
// For each view the script welds the mesh, rasterises a depth buffer, keeps the
// parts of every crease and silhouette edge that the depth buffer does not hide,
// and traces the visible faces into flat tones. Output goes to
// src/assets/parts/<name>.svg, plus src/assets/parts/parts.json with the
// bounding box of each mesh in millimetres. Projection is orthographic, so the
// drawings can be compared at one scale: 1 SVG unit is 0.1 mm.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'src/assets/parts')

// yaw turns the part about its thickness axis, pitch tilts it towards the viewer
// (0 = edge on, 90 = straight down). Angles in degrees.
const views = [
  { name: 'snowboard_vise', out: 'snowboard_vise', yaw: 32, pitch: 40 },
  { name: 'TM_FrontPlate', out: 'TM_FrontPlate', yaw: 0, pitch: 90 },
  { name: 'TM_BasePlate_half', out: 'TM_BasePlate_half', yaw: 0, pitch: 90 },
]

const CREASE = Math.cos((25 * Math.PI) / 180)
const TONES = 5
const UNITS_PER_MM = 10

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const unit = (a) => {
  const n = Math.hypot(...a) || 1
  return a.map((v) => v / n)
}

function readStl(buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
  const count = view.getUint32(80, true)
  const vertices = []
  const index = new Map()
  const faces = []
  for (let i = 0; i < count; i++) {
    const face = []
    for (let k = 0; k < 3; k++) {
      const at = 84 + i * 50 + 12 + k * 12
      const p = [0, 4, 8].map((o) => view.getFloat32(at + o, true))
      const key = p.map((v) => Math.round(v * 1e3)).join(',')
      if (!index.has(key)) index.set(key, vertices.push(p) - 1)
      face.push(index.get(key))
    }
    if (new Set(face).size === 3) faces.push(face)
  }
  return { vertices, faces }
}

function projector({ yaw, pitch }) {
  const a = (yaw * Math.PI) / 180
  const b = (pitch * Math.PI) / 180
  const right = [Math.cos(a), Math.sin(a), 0]
  const forward = [-Math.sin(a), Math.cos(a), 0]
  // Direction from the part to the viewer.
  const toViewer = [
    -forward[0] * Math.cos(b),
    -forward[1] * Math.cos(b),
    Math.sin(b),
  ]
  const up = cross(toViewer, right)
  return { right, up, toViewer }
}

function draw(mesh, view) {
  const { right, up, toViewer } = projector(view)
  const points = mesh.vertices.map((p) => [dot(p, right), -dot(p, up), dot(p, toViewer)])
  const min = [0, 1].map((k) => Math.min(...points.map((p) => p[k])))
  const max = [0, 1].map((k) => Math.max(...points.map((p) => p[k])))
  const pad = 1
  const size = [0, 1].map((k) => max[k] - min[k] + 2 * pad)
  for (const p of points) {
    p[0] += pad - min[0]
    p[1] += pad - min[1]
  }

  const normals = mesh.faces.map(([a, b, c]) =>
    unit(cross(sub(mesh.vertices[b], mesh.vertices[a]), sub(mesh.vertices[c], mesh.vertices[a]))),
  )

  // Depth buffer, one cell every 0.08 mm or so.
  const res = 3000 / Math.max(...size)
  const W = Math.ceil(size[0] * res)
  const H = Math.ceil(size[1] * res)
  const depth = new Float32Array(W * H).fill(-Infinity)
  const tone = new Int8Array(W * H).fill(-1)
  const light = unit([
    ...[0, 1, 2].map((k) => 0.55 * -right[k] + 0.35 * up[k] + 0.75 * toViewer[k]),
  ])
  mesh.faces.forEach((face, f) => {
    if (dot(normals[f], toViewer) <= 1e-6) return
    const lit = Math.max(0, dot(normals[f], light))
    const t = Math.min(TONES - 1, Math.floor(lit * TONES))
    const [a, b, c] = face.map((i) => [points[i][0] * res, points[i][1] * res, points[i][2]])
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(area) < 1e-9) return
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])))
    const x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])))
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])))
    const y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])))
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5
        const py = y + 0.5
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area
        const w = 1 - u - v
        if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue
        const z = u * a[2] + v * b[2] + w * c[2]
        const at = y * W + x
        if (z > depth[at]) {
          depth[at] = z
          tone[at] = t
        }
      }
    }
  })

  // Crease, border and silhouette edges. Edges that border the background are
  // drawn as the outline, the rest as creases.
  const edges = new Map()
  mesh.faces.forEach((face, f) => {
    for (let k = 0; k < 3; k++) {
      const a = face[k]
      const b = face[(k + 1) % 3]
      const key = a < b ? `${a},${b}` : `${b},${a}`
      if (!edges.has(key)) edges.set(key, { a, b, faces: [] })
      edges.get(key).faces.push(f)
    }
  })
  const bias = 0.25
  const HIDDEN = 0
  const INNER = 1
  const OUTER = 2
  const classify = (x, y, z) => {
    // An edge is on the border of its own faces: take the friendliest neighbour.
    let nearest = Infinity
    const cx = Math.floor(x * res)
    const cy = Math.floor(y * res)
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const X = cx + dx
        const Y = cy + dy
        if (X < 0 || Y < 0 || X >= W || Y >= H) return OUTER
        nearest = Math.min(nearest, depth[Y * W + X])
      }
    }
    if (nearest === -Infinity) return OUTER
    return nearest > z + bias ? HIDDEN : INNER
  }
  const segments = { outline: [], crease: [] }
  for (const { a, b, faces } of edges.values()) {
    const facing = faces.map((f) => dot(normals[f], toViewer) > 1e-6)
    if (!facing.some(Boolean)) continue
    const outline = faces.length < 2 || facing.includes(false)
    const crease = faces.length >= 2 && dot(normals[faces[0]], normals[faces[1]]) < CREASE
    if (!outline && !crease) continue
    const p = points[a]
    const q = points[b]
    const steps = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 4))
    const at = (s) => [0, 1, 2].map((k) => p[k] + ((q[k] - p[k]) * s) / steps)
    let start = 0
    let kind = classify(...at(0.5))
    for (let s = 1; s <= steps; s++) {
      const now = s < steps ? classify(...at(s + 0.5)) : null
      if (now === kind) continue
      if (kind !== HIDDEN) segments[kind === OUTER ? 'outline' : 'crease'].push([at(start), at(s)])
      start = s
      kind = now
    }
  }

  const n = (v) => String(Math.round(v * UNITS_PER_MM))
  const toPath = (list) => {
    // Chain touching segments so that joins are round and the file stays small.
    const key = (p) => `${n(p[0])},${n(p[1])}`
    const open = new Map()
    const add = (k, s) => open.set(k, [...(open.get(k) ?? []), s])
    const rest = new Set()
    for (const s of list) {
      if (key(s[0]) === key(s[1])) continue
      rest.add(s)
      add(key(s[0]), s)
      add(key(s[1]), s)
    }
    let d = ''
    for (const first of rest) {
      rest.delete(first)
      const line = [key(first[0]), key(first[1])]
      for (const grow of ['push', 'unshift']) {
        for (;;) {
          const end = grow === 'push' ? line[line.length - 1] : line[0]
          const next = (open.get(end) ?? []).find((s) => rest.has(s))
          if (!next) break
          rest.delete(next)
          line[grow](key(next[0]) === end ? key(next[1]) : key(next[0]))
        }
      }
      d += `M${line.join('L')}`
    }
    return d
  }

  const fills = []
  for (let t = 0; t < TONES; t++) {
    const d = trace(tone, W, H, t)
      .map((ring) => simplify(ring, 1.3))
      .filter((ring) => ring.length > 3)
      .map((ring) => `M${ring.map(([x, y]) => `${n(x / res)},${n(y / res)}`).join('L')}Z`)
      .join('')
    if (d) fills.push(`<path class="tone-${t}" d="${d}"/>`)
  }
  const box = size.map((v) => Math.round(v * UNITS_PER_MM))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box[0]} ${box[1]}" class="part-drawing" aria-hidden="true" focusable="false"><g class="tones" fill-rule="evenodd">${fills.join('')}</g><path class="part-crease" d="${toPath(segments.crease)}"/><path class="part-outline" d="${toPath(segments.outline)}"/></svg>\n`
  return { svg, box }
}

/** Closed pixel boundaries of the cells whose label is `label`. */
function trace(labels, W, H, label) {
  const is = (x, y) => x >= 0 && y >= 0 && x < W && y < H && labels[y * W + x] === label
  const next = new Map()
  const link = (x0, y0, x1, y1) => {
    const k = y0 * (W + 1) + x0
    const v = y1 * (W + 1) + x1
    if (next.has(k)) next.get(k).push(v)
    else next.set(k, [v])
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!is(x, y)) continue
      if (!is(x, y - 1)) link(x, y, x + 1, y)
      if (!is(x + 1, y)) link(x + 1, y, x + 1, y + 1)
      if (!is(x, y + 1)) link(x + 1, y + 1, x, y + 1)
      if (!is(x - 1, y)) link(x, y + 1, x, y)
    }
  }
  const rings = []
  for (const start of next.keys()) {
    while (next.get(start)?.length) {
      const ring = []
      let at = start
      do {
        ring.push([at % (W + 1), Math.floor(at / (W + 1))])
        at = next.get(at).pop()
      } while (at !== start && next.get(at)?.length)
      if (ring.length > 24) rings.push(ring)
    }
  }
  return rings
}

/** Douglas-Peucker on a closed ring. */
function simplify(ring, tolerance) {
  const keep = new Uint8Array(ring.length)
  let far = 0
  ring.forEach((p, i) => {
    if (Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]) > Math.hypot(ring[far][0] - ring[0][0], ring[far][1] - ring[0][1])) far = i
  })
  const at = (i) => ring[i % ring.length]
  const stack = [[0, far], [far, ring.length]]
  keep[0] = keep[far] = 1
  while (stack.length) {
    const [i, j] = stack.pop()
    const [a, b] = [at(i), at(j)]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    let worst = 0
    let index = -1
    for (let k = i + 1; k < j; k++) {
      const p = at(k)
      const d = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / length
      if (d > worst) [worst, index] = [d, k]
    }
    if (worst > tolerance) {
      keep[index] = 1
      stack.push([i, index], [index, j])
    }
  }
  return ring.filter((_, i) => keep[i])
}

await mkdir(outDir, { recursive: true })
const facts = {}
for (const view of views) {
  const mesh = readStl(await readFile(path.join(root, 'public/3Dmodels', `${view.name}.STL`)))
  const { svg, box } = draw(mesh, view)
  await writeFile(path.join(outDir, `${view.out}.svg`), svg)
  const extent = [0, 1, 2].map((k) => {
    const values = mesh.vertices.map((p) => p[k])
    return Math.round((Math.max(...values) - Math.min(...values)) * 10) / 10
  })
  facts[view.out] = { mm: extent, triangles: mesh.faces.length, drawing: box }
  console.log(view.out, extent.join(' x '), 'mm', `${(svg.length / 1024).toFixed(0)} KB`)
}
await writeFile(path.join(outDir, 'parts.json'), `${JSON.stringify(facts, null, 2)}\n`)
