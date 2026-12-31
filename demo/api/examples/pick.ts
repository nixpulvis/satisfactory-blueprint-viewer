import {
  describeBuilding,
  drawBlueprint,
  type Blueprint,
  type Drawn,
} from "satisfactory-engine/blueprint";
import { createViewer } from "satisfactory-engine/model";
import { numbersOf } from "satisfactory-engine/plan";

export default function (
  element: HTMLElement,
  blueprint: Blueprint,
  tell: (about: object) => void,
) {
  const numbers = numbersOf(blueprint);
  let drawn: Drawn;
  const viewer = createViewer(element, {
    onHover(at) {
      drawn.mark("hover", at && drawn.pick(at.ray));
      viewer.refresh();
    },
    onClick(at) {
      const building = drawn.pick(at.ray);
      drawn.mark("chosen", building);
      viewer.refresh();
      if (building) tell(describeBuilding(building, blueprint, numbers));
    },
  });
  viewer.show({
    key: blueprint.name,
    label: blueprint.name,
    build: (model) => (drawn = drawBlueprint(model, blueprint)),
    camera: () => ({ az: -2.45, el: 0.5, dist: 48, cx: -4, cz: 0 }),
    height: () => 3,
  });
  tell(
    describeBuilding(
      blueprint.buildings.find((b) => b.type === "ConstructorMk1")!,
      blueprint,
      numbers,
    ),
  );
}
