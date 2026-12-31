import { Building, Factory, Machine } from "satisfactory-engine/factory";
import { createViewer } from "satisfactory-engine/model";

export default function (element: HTMLElement) {
  const viewer = createViewer(element);
  const factory = new Factory({
    buildings: [
      new Building("Foundation_8x1_01", { at: [-4, 0.5, 0] }),
      new Building("Foundation_8x1_01", { at: [4, 0.5, 0] }),
      new Machine("ConstructorMk1", { at: [-4, 1, 0] }),
      new Building("PowerPoleMk1", { at: [4, 1, 0] }),
    ],
  });
  viewer.show({
    key: "constructor",
    label: "A Constructor beside a power pole",
    build: (model) => factory.draw(model),
    camera: () => ({ az: -2.45, el: 0.5, dist: 40, cx: 0, cz: 0 }),
    height: () => 5,
  });
}
