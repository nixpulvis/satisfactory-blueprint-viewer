import type { Drawn, Factory } from "satisfactory-engine/factory";
import { Viewer } from "satisfactory-engine/model";

export default function (
  element: HTMLElement,
  factory: Factory,
  tell: (about: object) => void,
) {
  // What `factory.draw` returns. The viewer calls it in `build`, below.
  let drawn: Drawn;
  const viewer = new Viewer(element, {
    onHover(at) {
      drawn.mark("hover", at && drawn.pick(at.ray));
      viewer.refresh();
    },
    onClick(at) {
      const building = drawn.pick(at.ray);
      drawn.mark("chosen", building);
      viewer.refresh();
      if (building) tell(factory.analysis.describe(building));
    },
  });
  viewer.show({
    key: factory.name,
    label: factory.name,
    build: (model) => (drawn = factory.draw(model)),
    camera: () => ({ az: -2.45, el: 0.5, dist: 48, cx: -4, cz: 0 }),
    height: () => 3,
  });
  const constructor = factory.buildings.find((b) => b.type === "ConstructorMk1")!;
  tell(factory.analysis.describe(constructor));
}
