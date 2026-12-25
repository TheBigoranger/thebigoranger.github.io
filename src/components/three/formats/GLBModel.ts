import { MeshoptDecoder } from "meshoptimizer";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { trianglesFromObject } from "./triangles";

export default async function loadGLB(url: string) {
  const dracoLoader = new DRACOLoader();
  try {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setDRACOLoader(dracoLoader);
    return trianglesFromObject((await loader.loadAsync(url)).scene);
  } finally {
    dracoLoader.dispose();
  }
}
