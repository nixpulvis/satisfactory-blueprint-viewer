import type { Factory } from "satisfactory-engine/factory";
import { Viewer } from "satisfactory-engine/model";

export default function (
  element: HTMLElement,
  factory: Factory,
  tell: (about: object) => void,
) {
  const viewer = new Viewer(element, {
    onHover: ({ building }) => viewer.mark("hover", building),
    onClick({ building }) {
      viewer.mark("chosen", building);
      if (building) tell(factory.analysis.describe(building));
    },
  });
  viewer.show(factory);

  const constructor = factory.buildings.find((b) => b.type === "ConstructorMk1")!;
  tell(factory.analysis.describe(constructor));
}
