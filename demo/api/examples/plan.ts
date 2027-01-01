import { Plan, type Factory } from "satisfactory-engine/factory";
import { Item } from "satisfactory-engine/plan";

export default async function (ingots: Factory, rods: Factory) {
  const plan = new Plan({ name: "Iron Rods" });
  const smelters = plan.add(ingots, { clock: 1.5 });
  const constructors = plan.add(rods, {
    at: [0, 0, 40],
    goal: { item: Item.of("Desc_IronRod"), rate: 240 },
  });
  plan.connect(smelters, constructors); // the item that one makes and the other needs

  const solution = plan.solve();
  const copies = plan.places.map((place) => [
    plan.factoryAt(place)!.name,
    solution.copies(place.id, place), // place has the clock speed
  ]);

  // The whole plan is in the link, with the files of both blueprints.
  const link = await plan.linkTo("https://nixpulvis.com/satisfactory-composer/");
  const same = await Plan.fromLink(link);
  return {
    copies: Object.fromEntries(copies),
    link: `${link.slice(0, 60)}… (${link.length} characters)`,
    same: same.name,
  };
}
