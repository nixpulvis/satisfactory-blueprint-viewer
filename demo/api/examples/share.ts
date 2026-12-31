import { hasPlan, linkTo, planIn } from "satisfactory-engine/plan";

export default async function () {
  const plan = { name: "Iron", text: JSON.stringify({ planner: 1, places: [] }) }; // a plan as Composer saves it
  const link = await linkTo("https://nixpulvis.com/satisfactory-composer/", plan);
  const { hash } = new URL(link);
  return { link, hasPlan: hasPlan(hash), plan: await planIn(hash) };
}
