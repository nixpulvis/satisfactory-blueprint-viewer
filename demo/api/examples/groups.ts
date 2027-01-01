import { MATERIALS, box, cylinder, groupAt, type Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { count, turns }: { count: number; turns: number },
) {
  for (let i = 0; i < count; i++) {
    // The shapes in a group have places relative to it, and turn with it.
    const crane = groupAt(model.root, { at: [i * 12, 0, 0], turns: turns * i });
    box(crane, {
      size: [4, 1, 4],
      at: [0, 0.5, 0],
      material: MATERIALS.slab,
      edges: true,
    });
    cylinder(crane, { radius: 0.6, height: 8, at: [0, 5, 0], material: MATERIALS.steel });

    // A group can be in another group.
    const arm = groupAt(crane, { at: [0, 9, 0] });
    box(arm, {
      size: [8, 1, 1],
      at: [3, 0, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    box(arm, { size: [1, 3, 1], at: [6.5, -2, 0], material: MATERIALS.dark });
  }
}
