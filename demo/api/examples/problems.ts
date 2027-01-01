import { Belt, Factory, Machine, Recipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { recipe }: { recipe: string }) {
  const smelter = new Machine("SmelterMk1", { recipe: Recipe.of(recipe) });
  const constructor = new Machine("ConstructorMk1", {
    at: [0, 0, 20],
    recipe: Recipe.of("Recipe_IronRod"),
    clock: 2,
  });
  const belt = new Belt(smelter, constructor);
  const factory = new Factory({ buildings: [smelter, constructor, belt] });
  factory.draw(model);

  const { analysis } = factory;
  const { out, efficiency, problems } = analysis.of(smelter);
  return {
    "output of the Smelter": out, // in a minute
    "its efficiency": efficiency, // 1 is 100%
    "its problems": problems.map(({ kind }) => kind),
    "on the belt": analysis.of(belt).flow?.perMinute,
    "all problems": analysis.problems.map(({ text }) => text),
  };
}
