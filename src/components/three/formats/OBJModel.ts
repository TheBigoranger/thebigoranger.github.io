import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { trianglesFromObject } from "./triangles";

export default async function loadOBJ(url: string) {
  return trianglesFromObject(await new OBJLoader().loadAsync(url));
}
