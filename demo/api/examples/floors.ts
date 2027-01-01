import type { Factory } from "satisfactory-engine/factory";
import { Viewer, type Drawable, type Floors } from "satisfactory-engine/model";

export default function (element: HTMLElement, factory: Factory) {
  const viewer = new Viewer(element);
  const copy: Drawable = {
    name: factory.name,
    draw(model) {
      factory.drawCopy(model);
    },
  };
  return ({ floors }: { floors: Floors }) => {
    viewer.show(copy, { floors }); // "split", "built", "lower" or "upper"
    return { upperFloor: factory.upperFloor };
  };
}
