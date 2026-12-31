import type { Factory } from "satisfactory-engine/factory";
import { createViewer, type Floors } from "satisfactory-engine/model";

export default function (element: HTMLElement, factory: Factory) {
  const viewer = createViewer(element);
  return ({ floors }: { floors: Floors }) => {
    viewer.show({
      key: factory.name,
      label: `${factory.name}, ${floors}`,
      floors, // "split", "built", "lower" or "upper"
      build: (model) => factory.drawCopy(model),
      camera: () => ({ az: -2.45, el: 0.4, dist: 100, cx: 0, cz: 0 }),
      height: (gap) => 12 + gap / 2, // gap is the space between the floors
    });
    return { upperFloor: factory.upperFloor };
  };
}
