import {
  merger,
  priorityMerger,
  programmableSplitter,
  smartSplitter,
  splitter,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model, { turns }: { turns: number }) {
  const { root } = model;
  splitter(root, { at: [0, 0, 0], turns });
  merger(root, { at: [6, 0, 0], turns });
  // What is not here is as in a new one: all through the center.
  smartSplitter(root, { at: [12, 0, 0], turns, left: "item", right: "overflow" });
  programmableSplitter(root, { at: [18, 0, 0], turns, left: ["item", "overflow"] });
  priorityMerger(root, { at: [24, 0, 0], turns, center: "high", left: "medium" });

  const names = ["Splitter", "Merger", "Smart Splitter", "Programmable Splitter"];
  [...names, "Priority Merger"].forEach((name, i) => model.label(name, [i * 6, 2, 0]));
}
