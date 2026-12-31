import { drawCopy, upperFloor, type Blueprint } from "satisfactory-engine/blueprint";
import { createViewer, type Decks } from "satisfactory-engine/model";

export default function (element: HTMLElement, blueprint: Blueprint) {
  const viewer = createViewer(element);
  return ({ decks }: { decks: Decks }) => {
    viewer.show({
      key: blueprint.name,
      label: `${blueprint.name}, ${decks}`,
      decks, // "split", "built", "low" or "up"
      build: (model) => drawCopy(model, model.root, blueprint),
      camera: () => ({ az: -2.45, el: 0.4, dist: 100, cx: 0, cz: 0 }),
      height: (gap) => 12 + gap / 2, // gap is the space between the decks
    });
    return { upperFloor: upperFloor(blueprint) };
  };
}
