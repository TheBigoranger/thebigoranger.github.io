import { Vector3, type BufferGeometry, type Matrix4, type Mesh, type Object3D } from "three";

function appendTriangles(geometry: BufferGeometry, matrix: Matrix4 | null, out: number[]) {
  const position = geometry.getAttribute("position");
  if (!position) return;
  const index = geometry.getIndex();
  const corners = index ? index.count : position.count;
  const point = new Vector3();
  for (let i = 0; i < corners - (corners % 3); i++) {
    point.fromBufferAttribute(position, index ? index.getX(i) : i);
    if (matrix) point.applyMatrix4(matrix);
    out.push(point.x, point.y, point.z);
  }
}

/** Nine coordinates for each triangle of one geometry. */
export function trianglesFromGeometry(geometry: BufferGeometry) {
  const out: number[] = [];
  appendTriangles(geometry, null, out);
  return out;
}

/** Nine coordinates for each triangle of every mesh in a scene, in world space. */
export function trianglesFromObject(root: Object3D) {
  const out: number[] = [];
  root.updateMatrixWorld(true);
  root.traverse((child) => {
    if ((child as Mesh).isMesh) appendTriangles((child as Mesh).geometry, child.matrixWorld, out);
  });
  return out;
}
