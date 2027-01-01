import { Building, Factory, Machine } from "satisfactory-engine/factory";
import { Viewer } from "satisfactory-engine/model";

export default function (element: HTMLElement) {
  const factory = new Factory({
    name: "Constructor beside a power pole",
    buildings: [
      new Building("Foundation_8x1_01", { at: [-4, 0.5, 0] }),
      new Building("Foundation_8x1_01", { at: [4, 0.5, 0] }),
      new Machine("ConstructorMk1", { at: [-4, 1, 0] }),
      new Building("PowerPoleMk1", { at: [4, 1, 0] }),
    ],
  });
  const viewer = new Viewer(element);
  viewer.show(factory);
}
