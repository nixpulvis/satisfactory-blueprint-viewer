import {
  drawBlueprint,
  readBlueprint,
  writeBlueprint,
  type Blueprint,
  type Building,
} from "satisfactory-engine/blueprint";
import type { Model, Vec3 } from "satisfactory-engine/model";

const building = (
  id: string,
  type: string,
  position: Vec3,
  more: Partial<Building> = {},
): Building => ({
  id,
  type,
  position,
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ...more,
});

export default function (model: Model, { copies }: { copies: number }) {
  const buildings = Array.from({ length: copies }, (_, i) => [
    building(`floor ${i}`, "Foundation_8x1_01", [8 * i, 0.5, 0]),
    building(`smelter ${i}`, "SmelterMk1", [8 * i, 1, 0], {
      recipeClass: "Recipe_IngotCopper",
      clock: 1.5,
    }),
  ]).flat();
  const blueprint: Blueprint = {
    name: "Copper",
    description: "Made in code",
    designer: [4, 4, 4],
    cost: [],
    buildings,
    gameBuild: 0,
  };
  const { sbp, sbpcfg } = writeBlueprint(blueprint); // the two files for the game

  const again = readBlueprint("Copper", sbp.buffer, sbpcfg.buffer);
  drawBlueprint(model, again);
  return {
    sbp: `${sbp.length} bytes`,
    sbpcfg: `${sbpcfg.length} bytes`,
    cost: again.cost,
  };
}
