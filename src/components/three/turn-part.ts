import { Quaternion, Vector3 } from "three";
import type { Turn } from "@/data/3Dmodels";
import type { ModelPart } from "./ModelBrowser";

/** Turns a part with the whole model it belongs to: its place, and the way it moves out. */
export function turnPart(part: ModelPart, turn: Turn): ModelPart {
  const by = new Quaternion(...turn);
  const { position = [0, 0, 0], rotation = [0, 0, 0, 1], explode } = part;
  return {
    ...part,
    position: new Vector3(...position).applyQuaternion(by).toArray(),
    rotation: by.clone().multiply(new Quaternion(...rotation)).toArray(),
    ...(explode && { explode: new Vector3(...explode).applyQuaternion(by).toArray() }),
  };
}
