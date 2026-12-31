import {
  MATERIALS,
  beam,
  box,
  cylinder,
  drum,
  extrude,
  frame,
  quad,
  ramp,
  ribbon,
  turned,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  /** A group at its own place, with a label above it. */
  const place = (name: string, column: number, row: number) => {
    model.label(name, [column * 9, 5, row * 10]);
    return turned(model.root, { at: [column * 9, 0, row * 10] });
  };
  box(place("box", 0, 0), {
    size: [4, 4, 4],
    at: [0, 2, 0],
    material: MATERIALS.orange,
    edges: true,
  });
  cylinder(place("cylinder", 1, 0), {
    radius: 2,
    height: 4,
    at: [0, 2, 0],
    material: MATERIALS.steel,
  });
  drum(place("drum", 2, 0), {
    radius: 2.4,
    bottom: 0,
    top: 4,
    at: [0, 0],
    sides: 8,
    material: MATERIALS.generator,
  });
  beam(place("beam", 3, 0), {
    from: [-2, 0, -2],
    to: [2, 4, 2],
    width: 0.6,
    material: MATERIALS.orange,
  });
  ramp(place("ramp", 4, 0), {
    at: [-3, 0, -2],
    length: 6,
    height: 4,
    width: 4,
    material: MATERIALS.concrete,
  });
  const corners: [x: number, y: number][] = [
    [-2, 0],
    [2, 0],
    [2, 2],
    [0, 4],
    [-2, 2],
  ];
  extrude(place("extrude", 0, 1), {
    corners,
    width: 4,
    material: MATERIALS.extractor,
    edges: true,
  });
  ribbon(place("ribbon", 1, 1), {
    points: [
      [-3, 1, -2],
      [0, 1, -2],
      [0, 3, 3],
    ],
    material: MATERIALS.slate,
  });
  quad(place("quad", 2, 1), {
    corners: [
      [-2, 1, -2],
      [2, 1, -2],
      [2, 4, 2],
      [-2, 4, 2],
    ],
    material: MATERIALS.glass,
  });
  frame(place("frame", 3, 1), { size: [5, 4, 5], at: [0, 2, 0] });
  box(turned(place("turned", 4, 1), { turns: 0.5 }), {
    size: [4, 4, 4],
    at: [0, 2, 0],
    material: MATERIALS.splitter,
    edges: true,
  });
}
