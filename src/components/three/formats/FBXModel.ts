import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { trianglesFromObject } from "./triangles";

export default async function loadFBX(url: string) {
  return trianglesFromObject(await new FBXLoader().loadAsync(url));
}
