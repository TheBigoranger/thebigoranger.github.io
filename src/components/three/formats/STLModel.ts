import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { trianglesFromGeometry } from "./triangles";

export default async function loadSTL(url: string) {
  return trianglesFromGeometry(await new STLLoader().loadAsync(url));
}
