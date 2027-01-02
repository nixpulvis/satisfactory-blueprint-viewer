import { Belt, Lift, Splitter } from "satisfactory-engine/factory";
import { Viewer, type Drawable } from "satisfactory-engine/model";
import type { Object3D } from "three";

export default function (element: HTMLElement) {
  // prettier-ignore
  const line = [
    new Belt([[-16, 1, 0], [-2, 1, 0]], { mark: 2 }),
    new Splitter({ at: [0, 1, 0], turns: 1 }),
    new Belt([[2, 1, 0], [10, 1, 0], [10, 1, 10]], { mark: 2 }),
    new Lift({ at: [10, 1, 10], height: 6, turns: 1, endTurns: 2, mark: 2 }),
  ];
  const parts: Object3D[] = [];
  const drawable: Drawable = {
    name: "Line of belts",
    draw(model) {
      for (const building of line) parts.push(building.draw(model));
    },
  };
  const viewer = new Viewer(element);
  viewer.show(drawable);
  return ({ color }: { color: string }) => {
    viewer.outline(color === "none" ? [] : [{ parts, color: Number(color) }]);
  };
}
