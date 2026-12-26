/**
 * Rebuilds CAD-like topology (faces, edges, corners) from a triangle mesh.
 *
 * STL and similar formats store loose triangles, so a viewer can only pick
 * arbitrary surface points. Here coplanar triangles become planes, facet strips
 * on a common circle become cylinders, other smooth strips become freeform
 * faces, and the borders between faces become lines, circles, or curves.
 */

/** Type codes used by three-cad-viewer (OpenCascade GeomAbs ordinals). */
export const FACE = { plane: 0, cylinder: 1, other: 10 } as const;
export const EDGE = { line: 0, circle: 1, other: 8 } as const;

export type CadShape = {
  vertices: Float32Array;
  normals: Float32Array;
  triangles: Uint32Array;
  triangles_per_face: Uint32Array;
  face_types: Uint32Array;
  edges: Float32Array;
  segments_per_edge: Uint32Array;
  edge_types: Uint8Array;
  obj_vertices: Float32Array;
};

export type CadModel = {
  shape: CadShape;
  bounds: { min: Vec3; max: Vec3 };
  /** False when the mesh has open borders, so back faces can be visible. */
  closed: boolean;
};

export type Vec3 = [number, number, number];
type Circle = { x: number; y: number; r: number };
type Region = { triangles: number[]; normal: Vec3; vertices: number[] };

const DEG = Math.PI / 180;
/** Triangles whose normals differ by less than this lie on one plane. */
const COPLANAR_ANGLE = 0.2 * DEG;
/** Facets of a tessellated curve meet at less than this; real corners do not. */
const SMOOTH_ANGLE = 35 * DEG;
/** A flat face next to a freeform strip is this many times wider than the strip. */
const MAX_STRIP_WIDTH_RATIO = 3;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: Vec3): Vec3 => {
  const l = length(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const angleBetween = (a: Vec3, b: Vec3) => Math.atan2(length(cross(a, b)), dot(a, b));

/** Two unit vectors that span the plane perpendicular to `axis`. */
function planeBasis(axis: Vec3): [Vec3, Vec3] {
  const helper: Vec3 = Math.abs(axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = unit(cross(axis, helper));
  return [u, cross(axis, u)];
}

/** Circle through the most widely spread points, or null if they are collinear. */
function fitCircle(points: [number, number][], tolerance: number): Circle | null {
  const a = points[0];
  let b = a;
  for (const p of points) {
    if (Math.hypot(p[0] - a[0], p[1] - a[1]) > Math.hypot(b[0] - a[0], b[1] - a[1])) b = p;
  }
  const area = (p: [number, number]) =>
    (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  let c = a;
  for (const p of points) if (Math.abs(area(p)) > Math.abs(area(c))) c = p;
  const chord = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (chord === 0 || Math.abs(area(c)) / chord <= tolerance) return null;

  const d = 2 * area(c);
  const bx = b[0] - a[0];
  const by = b[1] - a[1];
  const cx = c[0] - a[0];
  const cy = c[1] - a[1];
  const b2 = bx * bx + by * by;
  const c2 = cx * cx + cy * cy;
  const x = (cy * b2 - by * c2) / d;
  const y = (bx * c2 - cx * b2) / d;
  return { x: a[0] + x, y: a[1] + y, r: Math.hypot(x, y) };
}

const onCircle = (c: Circle, points: [number, number][], tolerance: number) =>
  points.every((p) => Math.abs(Math.hypot(p[0] - c.x, p[1] - c.y) - c.r) <= tolerance);

/** Merges vertices closer than `tolerance`; returns points and corner indices. */
function weld(positions: ArrayLike<number>, tolerance: number) {
  const points: Vec3[] = [];
  const cells = new Map<string, number[]>();
  const corners = new Uint32Array(positions.length / 3);
  for (let i = 0; i < corners.length; i++) {
    const p: Vec3 = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
    const cell = p.map((v) => Math.floor(v / tolerance));
    let found = -1;
    // The point's own cell first: exact duplicates are by far the common case.
    for (let n = 0; n < 27 && found < 0; n++) {
      const k = (n + 13) % 27;
      const key = `${cell[0] + (k % 3) - 1},${cell[1] + (Math.floor(k / 3) % 3) - 1},${cell[2] + Math.floor(k / 9) - 1}`;
      for (const j of cells.get(key) ?? []) {
        if (length(sub(points[j], p)) <= tolerance) {
          found = j;
          break;
        }
      }
    }
    if (found < 0) {
      found = points.length;
      points.push(p);
      const key = cell.join(",");
      const bucket = cells.get(key);
      if (bucket) bucket.push(found);
      else cells.set(key, [found]);
    }
    corners[i] = found;
  }
  return { points, corners };
}

export type PlacedTriangles = {
  /** Triangle soup: nine numbers for each triangle. */
  triangles: ArrayLike<number>;
  /** Added after `rotation`, a unit quaternion x, y, z, w. */
  position?: Vec3;
  rotation?: [number, number, number, number];
};

/** Puts all parts in one frame, with the middle of their common bounding box at 0,0,0. */
export function placeTriangles(parts: PlacedTriangles[]): Float32Array[] {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const placed = parts.map(({ triangles, position = [0, 0, 0], rotation: [x, y, z, w] = [0, 0, 0, 1] }) => {
    const out = new Float64Array(triangles.length);
    for (let i = 0; i < out.length; i += 3) {
      const p: Vec3 = [triangles[i], triangles[i + 1], triangles[i + 2]];
      const t = cross([x, y, z], p);
      const u = cross([x, y, z], t);
      for (let k = 0; k < 3; k++) {
        const value = p[k] + 2 * (w * t[k] + u[k]) + position[k];
        min[k] = Math.min(min[k], value);
        max[k] = Math.max(max[k], value);
        out[i + k] = value;
      }
    }
    return out;
  });
  return placed.map((out) => Float32Array.from(out, (value, i) => value - (min[i % 3] + max[i % 3]) / 2));
}

/** @param positions Triangle soup: nine numbers for each triangle. */
export function buildCadModel(positions: ArrayLike<number>): CadModel {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) {
    const axis = i % 3;
    if (!Number.isFinite(positions[i])) throw new Error("The model contains invalid coordinates.");
    if (positions[i] < min[axis]) min[axis] = positions[i];
    if (positions[i] > max[axis]) max[axis] = positions[i];
  }
  if (positions.length < 9) throw new Error("The model contains no triangles.");
  const size = length(sub(max, min));
  const tolerance = size * 2e-5;
  const { points, corners } = weld(positions, size * 1e-6);

  // Triangles, their normals, and which triangles share each mesh edge.
  const triangles: [number, number, number][] = [];
  const normals: Vec3[] = [];
  const edgeKey = (a: number, b: number) => (a < b ? a * points.length + b : b * points.length + a);
  const edgeTriangles = new Map<number, number[]>();
  for (let i = 0; i < corners.length; i += 3) {
    const t: [number, number, number] = [corners[i], corners[i + 1], corners[i + 2]];
    const normal = cross(sub(points[t[1]], points[t[0]]), sub(points[t[2]], points[t[0]]));
    if (t[0] === t[1] || t[1] === t[2] || t[2] === t[0] || length(normal) === 0) continue;
    for (let k = 0; k < 3; k++) {
      const key = edgeKey(t[k], t[(k + 1) % 3]);
      const list = edgeTriangles.get(key);
      if (list) list.push(triangles.length);
      else edgeTriangles.set(key, [triangles.length]);
    }
    triangles.push(t);
    normals.push(unit(normal));
  }
  if (!triangles.length) throw new Error("The model contains no triangles.");

  // 1. Flat regions of connected coplanar triangles.
  const regionOf = new Int32Array(triangles.length).fill(-1);
  const regions: Region[] = [];
  const areaOf = (i: number) => {
    const t = triangles[i];
    return length(cross(sub(points[t[1]], points[t[0]]), sub(points[t[2]], points[t[0]])));
  };
  // Large triangles first: their normals are the most accurate.
  const areas = triangles.map((_, i) => areaOf(i));
  const seeds = triangles.map((_, i) => i).sort((a, b) => areas[b] - areas[a]);
  for (const seed of seeds) {
    if (regionOf[seed] >= 0) continue;
    const id = regions.length;
    const normal = normals[seed];
    const offset = dot(normal, points[triangles[seed][0]]);
    const members = [seed];
    regionOf[seed] = id;
    for (let i = 0; i < members.length; i++) {
      const t = triangles[members[i]];
      for (let k = 0; k < 3; k++) {
        for (const next of edgeTriangles.get(edgeKey(t[k], t[(k + 1) % 3]))!) {
          if (regionOf[next] >= 0) continue;
          const flat = triangles[next].every(
            (v) => Math.abs(dot(normal, points[v]) - offset) <= tolerance,
          );
          // A sliver's normal is noise, so its position alone decides.
          const sliver = areas[next] < tolerance * size;
          if (!flat || (!sliver && angleBetween(normal, normals[next]) > COPLANAR_ANGLE)) continue;
          regionOf[next] = id;
          members.push(next);
        }
      }
    }
    regions.push({
      triangles: members,
      normal,
      vertices: [...new Set(members.flatMap((m) => triangles[m]))],
    });
  }

  // Regions that meet at a shallow angle, with one shared mesh edge each.
  const smooth: Map<number, [number, number]>[] = regions.map(() => new Map());
  for (const [key, list] of edgeTriangles) {
    if (list.length !== 2) continue;
    const [a, b] = [regionOf[list[0]], regionOf[list[1]]];
    if (a === b || angleBetween(regions[a].normal, regions[b].normal) > SMOOTH_ANGLE) continue;
    const ends: [number, number] = [Math.floor(key / points.length), key % points.length];
    smooth[a].set(b, ends);
    smooth[b].set(a, ends);
  }

  // 2. Cylinders: strips whose vertices all lie on one circle around an axis.
  const faceOf = new Int32Array(regions.length).fill(-1);
  const faces: { type: number; regions: number[]; axis?: Vec3; center?: Vec3 }[] = [];
  for (let a = 0; a < regions.length; a++) {
    for (const b of smooth[a].keys()) {
      if (faceOf[a] >= 0) break;
      if (faceOf[b] >= 0) continue;
      const axis = unit(cross(regions[a].normal, regions[b].normal));
      const [u, v] = planeBasis(axis);
      const flatten = (r: number) =>
        regions[r].vertices.map((i): [number, number] => [dot(points[i], u), dot(points[i], v)]);
      const seedPoints = [...flatten(a), ...flatten(b)];
      const circle = fitCircle(seedPoints, tolerance / 100);
      if (!circle || circle.r > size * 10 || !onCircle(circle, seedPoints, tolerance)) continue;
      const strips = [a, b];
      const seen = new Set(strips);
      for (let i = 0; i < strips.length; i++) {
        for (const next of smooth[strips[i]].keys()) {
          if (seen.has(next) || faceOf[next] >= 0) continue;
          if (Math.abs(dot(regions[next].normal, axis)) > 2e-3) continue;
          if (!onCircle(circle, flatten(next), tolerance)) continue;
          seen.add(next);
          strips.push(next);
        }
      }
      // Any two strips fit a circle; three or more are evidence of a cylinder.
      if (strips.length < 3) continue;
      for (const s of strips) faceOf[s] = faces.length;
      const center = [0, 1, 2].map((k) => circle.x * u[k] + circle.y * v[k]) as Vec3;
      faces.push({ type: FACE.cylinder, regions: strips, axis, center });
    }
  }

  // 3. Other smooth strips form freeform faces; what is left is flat.
  const widthFrom = (region: number, [p, q]: [number, number]) => {
    const direction = unit(sub(points[q], points[p]));
    return Math.max(
      ...regions[region].vertices.map((i) => length(cross(sub(points[i], points[p]), direction))),
    );
  };
  for (let a = 0; a < regions.length; a++) {
    if (faceOf[a] >= 0) continue;
    const members = [a];
    faceOf[a] = faces.length;
    for (let i = 0; i < members.length; i++) {
      for (const [next, ends] of smooth[members[i]]) {
        if (faceOf[next] >= 0) continue;
        const [w1, w2] = [widthFrom(members[i], ends), widthFrom(next, ends)];
        if (Math.max(w1, w2) > MAX_STRIP_WIDTH_RATIO * Math.min(w1, w2)) continue;
        faceOf[next] = faces.length;
        members.push(next);
      }
    }
    faces.push({ type: members.length > 1 ? FACE.other : FACE.plane, regions: members });
  }

  // 4. Borders between faces, chained into edges that end at corners.
  let closed = true;
  const links = new Map<number, { to: number; pair: string; key: number }[]>();
  for (const [key, list] of edgeTriangles) {
    if (list.length !== 2) closed = false;
    const ids = [...new Set(list.map((t) => faceOf[regionOf[t]]))].sort((x, y) => x - y);
    if (ids.length === 1 && list.length === 2) continue;
    const [p, q] = [Math.floor(key / points.length), key % points.length];
    const pair = ids.join("-");
    for (const [from, to] of [[p, q], [q, p]]) {
      const list = links.get(from);
      if (list) list.push({ to, pair, key });
      else links.set(from, [{ to, pair, key }]);
    }
  }
  const isCorner = (v: number) => {
    const l = links.get(v)!;
    return l.length !== 2 || l[0].pair !== l[1].pair;
  };
  const used = new Set<number>();
  const chains: number[][] = [];
  const cornerPoints = new Set<number>();
  const starts = [...links.keys()].sort((a, b) => Number(isCorner(b)) - Number(isCorner(a)));
  for (const start of starts) {
    for (const first of links.get(start)!) {
      if (used.has(first.key)) continue;
      const chain = [start];
      let link: typeof first | undefined = first;
      while (link) {
        used.add(link.key);
        chain.push(link.to);
        if (isCorner(link.to)) break;
        link = links.get(link.to)!.find((l) => !used.has(l.key));
      }
      chains.push(chain);
      if (isCorner(start)) cornerPoints.add(start).add(chain[chain.length - 1]);
    }
  }
  const edgeType = (chain: number[]) => {
    const p = chain.map((i) => points[i]);
    const direction = unit(sub(p[p.length - 1], p[0]));
    if (chain[0] !== chain[chain.length - 1]) {
      const offsets = p.map((q) => length(cross(sub(q, p[0]), direction)));
      if (Math.max(...offsets) <= tolerance) return EDGE.line;
    }
    // Three segments give four points: one more than any circle can fit.
    if (chain.length < 4) return EDGE.other;
    let normal: Vec3 = [0, 0, 0];
    for (let i = 1; i < p.length - 1; i++) {
      const c = cross(sub(p[i], p[0]), sub(p[i + 1], p[0]));
      if (length(c) > length(normal)) normal = c;
    }
    normal = unit(normal);
    if (p.some((q) => Math.abs(dot(sub(q, p[0]), normal)) > tolerance)) return EDGE.other;
    const [u, v] = planeBasis(normal);
    const flat = p.map((q): [number, number] => [dot(q, u), dot(q, v)]);
    const circle = fitCircle(flat, tolerance / 100);
    if (!circle || !onCircle(circle, flat, tolerance)) return EDGE.other;
    // Few long segments (a square, a hexagon) touch a circle without being one.
    const turn = Math.max(
      ...flat.slice(1).map((q, i) => {
        const half = Math.hypot(q[0] - flat[i][0], q[1] - flat[i][1]) / (2 * circle.r);
        return 2 * Math.asin(Math.min(1, half));
      }),
    );
    return turn <= SMOOTH_ANGLE ? EDGE.circle : EDGE.other;
  };

  // 5. Pack faces with their own vertices, so normals stay crisp at real edges.
  const vertices: number[] = [];
  const outNormals: number[] = [];
  const outTriangles: number[] = [];
  const trianglesPerFace: number[] = [];
  for (const face of faces) {
    const local = new Map<number, number>();
    const sums: Vec3[] = [];
    const ids: number[] = [];
    let count = 0;
    for (const r of face.regions) {
      for (const t of regions[r].triangles) {
        for (const v of triangles[t]) {
          let index = local.get(v);
          if (index === undefined) {
            index = ids.length;
            local.set(v, index);
            ids.push(v);
            sums.push([0, 0, 0]);
          }
          for (let k = 0; k < 3; k++) sums[index][k] += regions[r].normal[k] * areas[t];
          outTriangles.push(vertices.length / 3 + index);
        }
        count++;
      }
    }
    // Only after the loop, because the triangle indices use the old length.
    ids.forEach((v, i) => {
      let normal = unit(sums[i]);
      if (face.axis && face.center) {
        const d = sub(points[v], face.center);
        const along = dot(d, face.axis);
        const radial = unit(sub(d, face.axis.map((c) => c * along) as Vec3));
        normal = dot(radial, normal) < 0 ? (radial.map((c) => -c) as Vec3) : radial;
      }
      vertices.push(...points[v]);
      outNormals.push(...normal);
    });
    trianglesPerFace.push(count);
  }

  return {
    shape: {
      vertices: new Float32Array(vertices),
      normals: new Float32Array(outNormals),
      triangles: new Uint32Array(outTriangles),
      triangles_per_face: new Uint32Array(trianglesPerFace),
      face_types: new Uint32Array(faces.map((face) => face.type)),
      edges: new Float32Array(
        chains.flatMap((chain) => chain.slice(1).flatMap((v, i) => [...points[chain[i]], ...points[v]])),
      ),
      segments_per_edge: new Uint32Array(chains.map((chain) => chain.length - 1)),
      edge_types: new Uint8Array(chains.map(edgeType)),
      obj_vertices: new Float32Array([...cornerPoints].flatMap((v) => points[v])),
    },
    bounds: { min, max },
    closed,
  };
}
