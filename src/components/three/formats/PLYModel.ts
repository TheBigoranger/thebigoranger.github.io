import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";
import { trianglesFromGeometry } from "./triangles";

export default async function loadPLY(url: string) {
  return trianglesFromGeometry(await new PLYLoader().loadAsync(url));
}
