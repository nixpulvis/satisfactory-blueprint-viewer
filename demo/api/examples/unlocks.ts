import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { GAME_DATA, Recipe, Unlock, kindOf } from "satisfactory-engine/factory";

export default function (
  model: Model,
  { tier, mam, alternates }: { tier: number; mam: boolean; alternates: boolean },
) {
  const unlocked = new Set(
    Unlock.all.filter(({ kind, group }) =>
      kind === "milestone"
        ? Number(group.slice(5)) <= tier
        : kind === "mam"
          ? mam
          : alternates,
    ),
  );
  const recipes = Recipe.all.filter((recipe) => Unlock.has(unlocked, recipe));
  // The height of each block is the number of recipes that the player can use.
  const machines = [...new Set(recipes.map((recipe) => recipe.machine!))];
  machines.forEach((machine, i) => {
    const count = recipes.filter((recipe) => recipe.machine === machine).length;
    box(model.root, {
      size: [5, count / 2, 5],
      at: [i * 8, count / 4, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    model.label(kindOf(machine).name, [i * 8, count / 2, 0], { sub: String(count) });
  });
  return {
    recipes: `${recipes.length} of ${Recipe.all.length}`,
    gameVersion: GAME_DATA.version,
  };
}
