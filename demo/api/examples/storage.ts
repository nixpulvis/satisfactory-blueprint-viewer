import {
  awesomeSink,
  dimensionalDepot,
  fluidBuffer,
  hub,
  spaceElevator,
  industrialContainer,
  person,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  dimensionalDepot(root, { at: [0, 0, 0] });
  model.label("dimensionalDepot", [0, 4.4, 0]);
  industrialContainer(root, { at: [9, 0, 0] });
  model.label("industrialContainer", [9, 8, 0]);
  fluidBuffer(root, { at: [23, 0, 0] });
  model.label("fluidBuffer", [23, 12, 0]);
  awesomeSink(root, { at: [44, 0, 0] });
  model.label("awesomeSink", [42, 24, 0]);
  hub(root, { at: [64, 0, 0] });
  model.label("hub", [64, 28, 8.4]);
  spaceElevator(root, { at: [104, 0, 0] });
  model.label("spaceElevator", [104, 118, 0]);
  person(root, { at: [4.5, 0, -8] });
  model.label("person", [4.5, 1.8, -8]);
}
