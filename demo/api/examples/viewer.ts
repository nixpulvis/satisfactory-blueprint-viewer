import {
  MATERIALS,
  box,
  createViewer,
  machine,
  powerPole,
} from "satisfactory-engine/model";

export default function (element: HTMLElement) {
  const viewer = createViewer(element);
  viewer.show({
    key: "constructor",
    label: "A Constructor beside a power pole",
    build({ root }) {
      box(root, {
        size: [16, 1, 16],
        at: [0, 0.5, 0],
        material: MATERIALS.slab,
        edges: true,
      });
      machine(root, {
        kind: "constructor",
        at: [-2, 1, 0],
        width: 8,
        length: 10,
        height: 8.5,
      });
      powerPole(root, { at: [5, 1, 0], height: 7 });
    },
    camera: () => ({ az: -2.45, el: 0.5, dist: 40, cx: 0, cz: 0 }),
    height: () => 5,
  });
}
