import { Quaternion, Vector3 } from "three";
import type { Turn } from "@/data/3Dmodels";
import type { ModelPart } from "./ModelBrowser";

/** Turns a part with the whole model it belongs to: its place, and the way it moves out. */
export function turnPart(part: ModelPart, turn: Turn): ModelPart {
  const by = new Quaternion(...turn);
  const { position = [0, 0, 0], rotation = [0, 0, 0, 1], explode, via } = part;
  const turned = (move: [number, number, number]) => new Vector3(...move).applyQuaternion(by).toArray();
  return {
    ...part,
    position: turned(position),
    rotation: by.clone().multiply(new Quaternion(...rotation)).toArray(),
    ...(explode && { explode: turned(explode) }),
    ...(via && { via: via.map(turned) }),
  };
}
