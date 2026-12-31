// Makes src/blueprint/data/saved.json: what the game writes in a file for each type of building, and where a belt or a pipe joins it.
// write of a Factory needs this, because the game expects each part of a building in the file. Nobody writes these numbers by hand.
//
//   curl -o recipes.json "https://satisfactory.wiki.gg/index.php?title=Template:DocsRecipes.json&action=raw"
//   curl -o paths.json https://raw.githubusercontent.com/AaditS22/satisfactory-ai/HEAD/data/content_paths.json
//   node tools/saved.mjs <folder with .sbp files> recipes.json paths.json
//
// The folder can have .sav files too. From them come the floors, pillars, beams and lights that no blueprint there has.
// To add types that are not in the list yet, name them. Then all others stay as they are, and saves are read for these types in full:
//
//   node tools/saved.mjs --add PipeHyper,PipeHyperSupport <folder with .sbp and .sav files> recipes.json paths.json
//
// A type that nobody built can be the same as one of a different size, for a floor or a ramp, which have only a class, a recipe and a cost:
//
//   node tools/saved.mjs --add Ramp_8x1_01=Ramp_8x2_01 <folder> recipes.json paths.json
//
// The blueprints must come from the game. Only buildings that are in one of them get into the list. The first download has the cost of each
// building, from the documentation file of the game. The second has the folder of each class. The tool stops if a folder there is not the same
// as in a blueprint.
import fs from "node:fs";
import path from "node:path";
import { BlueprintHeader, BlueprintReader, Parser } from "@etothepii/satisfactory-file-parser";
import { Quaternion, Vector3 } from "three";

const args = process.argv.slice(2),
  adds = args[0] === "--add" ? args.splice(0, 2)[1].split(",") : undefined,
  added = adds?.filter((type) => !type.includes("=")),
  [folder, recipesFile, pathsFile] = args,
  json = (f) => JSON.parse(fs.readFileSync(f, "utf8")),
  DATA = path.join(import.meta.dirname, "../src"),
  className = (p) => p.split(".").pop(),
  after = (p) => p.slice(p.lastIndexOf(".") + 1),
  before = (p) => p.slice(0, p.lastIndexOf(".")),
  M = 100,
  // The same change of the axes as in read.ts: y is up.
  point = (p) => new Vector3((p?.x ?? 0) / M, (p?.z ?? 0) / M, (p?.y ?? 0) / M),
  turn = ({ x, y, z, w }) => new Quaternion(-x, -z, -y, w);

function open(file) {
  const { buffer, byteOffset, byteLength } = fs.readFileSync(file),
    reader = new BlueprintReader(buffer.slice(byteOffset, byteOffset + byteLength));
  reader.context.throwErrors = false;
  BlueprintHeader.Parse(reader);
  reader.inflateChunks();
  return BlueprintReader.ParseObjects(reader);
}

/** The place and the direction out of an end of a belt, a pipe or a lift. */
function endOf({ properties, transform: t }, last) {
  const from = point(t.translation),
    q = turn(t.rotation),
    spline = properties.mSplineData?.values;
  if (!spline) {
    const top = properties.mTopTransform.value.properties.Translation?.value;
    return { lift: true, at: last ? point(top).applyQuaternion(q).add(from) : from };
  }
  const p = spline.at(last ? -1 : 0).properties;
  return {
    at: point(p.Location?.value).applyQuaternion(q).add(from),
    way: point((last ? p.ArriveTangent : p.LeaveTangent)?.value)
      .applyQuaternion(q)
      .normalize()
      .multiplyScalar(last ? 1 : -1),
  };
}

/** The objects of a save. The game keeps floors, pillars and beams in one list, with less about each. A blueprint has them as normal objects. */
function openSave(file) {
  const { buffer, byteOffset, byteLength } = fs.readFileSync(file),
    { levels } = Parser.ParseSave(file, buffer.slice(byteOffset, byteOffset + byteLength)),
    all = Object.values(levels).flatMap((l) => l.objects),
    // The other buildings of a save have what they do at that moment too, such as the items on a belt.
    objects = added ? [...all] : all.filter((o) => /light/i.test(o.typePath) || o.type === "SaveComponent"),
    light = all.find((o) => o.typePath.endsWith("LightweightBuildableSubsystem_C") || o.specialProperties?.type === "BuildableSubsystemSpecialProperties");
  for (const { typeReference, instances } of light?.specialProperties.buildables ?? []) {
    // Some walls have one more property in a blueprint, and this list does not say it.
    if (!added && /Wall/.test(typeReference.pathName)) continue;
    instances.forEach(({ transform, usedRecipe }, i) =>
      objects.push({
        type: "SaveEntity",
        typePath: typeReference.pathName,
        instanceName: `${typeReference.pathName} ${i}`,
        transform,
        properties: { mBuiltWithRecipe: { value: usedRecipe } },
        specialProperties: { type: "EmptySpecialProperties" },
        components: [],
      }),
    );
  }
  return objects;
}

const count = (list, key) => (list[key] = (list[key] ?? 0) + 1),
  most = (list) => Object.entries(list).sort(([, a], [, b]) => b - a)[0],
  /** The value of a property that is the same in all blueprints, in a short form. $ is the building itself. */
  short = ({ type, value, values }, id) => {
    // What is only in that blueprint, such as the floor hole of a lift, is empty in a new building.
    const ref = ({ pathName }) => (pathName.startsWith("Persistent_Level:") && !pathName.startsWith(id + ".") ? "" : pathName.replace(id, "$"));
    if (type === "ObjectProperty") return { ref: ref(value) };
    if (type === "FloatProperty") return { float: value };
    if (type === "IntProperty") return { int: value };
    if (type === "ArrayProperty" && values.every((v) => typeof v === "string" && v.includes("::"))) return { enums: values };
    if (type === "ArrayProperty" && values.every((v) => typeof v?.pathName === "string")) return { refs: values.map(ref) };
  };

/** What a building of a save does at that moment, or how a player built it. A new building does not have that. */
const NOW =
  /^(mBuiltWithRecipe|mCurrentRecipe|mColorSlot|mCustomizationData|mCurrentFuelClass|m(Pending|Current)(Potential|ProductionBoost)|mProducingTimer|BuiltBy|mBlueprintProxy|mIsProducing|mUploadTimer|mSelectedPoleVersion|mBuiltWithPipeline.*)$/;

const found = {};
let files = 0;
const names = fs.readdirSync(folder);
for (const name of [...names.filter((f) => f.endsWith(".sbp")), ...names.filter((f) => f.endsWith(".sav"))]) {
  const save = name.endsWith(".sav");
  let objects;
  try {
    objects = (save ? openSave : open)(path.join(folder, name));
    files++;
  } catch (error) {
    console.error(`${name}: ${error.message}`);
    continue;
  }
  const byId = new Map(objects.map((o) => [o.instanceName, o]));
  for (const o of objects) {
    if (o.type !== "SaveEntity" || !o.typePath.startsWith("/Game/")) continue;
    const type = className(o.typePath).replace(/^Build_|_C$/g, ""),
      wanted = !added || added.includes(type);
    if (!wanted) continue;
    const f = (found[type] ??= { n: 0, save, path: o.typePath, recipe: {}, special: o.specialProperties.type, props: {}, parts: {}, ends: {}, lifts: {} });
    if (save && !f.save) continue;
    f.n++;
    const recipe = o.properties.mBuiltWithRecipe?.value.pathName;
    if (recipe) count(f.recipe, recipe);
    for (const [k, p] of Object.entries(o.properties)) {
      if (NOW.test(k)) continue;
      const v = short(p, o.instanceName);
      if (v) count((f.props[k] ??= {}), JSON.stringify(v));
    }
    for (const { pathName } of o.components) {
      const c = byId.get(pathName);
      if (!c) continue;
      const part = { class: c.typePath, flags: c.flags },
        { mArbitrarySlotSizes: sizes, mCachedFeetOffset: feet, mTargetConsumption: power } = c.properties;
      if (sizes) part.slots = sizes.values;
      if (feet) part.feet = feet.values.length;
      if (power) part.power = +power.value.toFixed(4);
      count((f.parts[after(pathName)] ??= {}), JSON.stringify(part));
      const to = c.properties.mConnectedComponent?.value.pathName,
        line = to && byId.get(before(to));
      if (!line || !/^(ConveyorAny|PipelineConnection|PipeHyperConnection)[01]$/.test(after(to)) || o.properties.mSplineData || o.properties.mTopTransform) continue;
      const end = endOf(line, to.endsWith("1")),
        q = turn(o.transform.rotation).invert(),
        round = (v) => v.toArray().map((n) => +n.toFixed(2) + 0),
        at = round(end.at.sub(point(o.transform.translation)).applyQuaternion(q));
      if (end.lift) count((f.lifts[after(pathName)] ??= {}), JSON.stringify(at));
      // The way out of the building is against the way out of the belt.
      else
        count((f.ends[after(pathName)] ??= {}), JSON.stringify([at, round(end.way.applyQuaternion(q).negate()).map((n) => (/^HyperTubeJ/i.test(type) ? n : Math.round(n)) + 0)]));
    }
  }
}

const paths = json(pathsFile),
  recipes = json(recipesFile),
  known = { ...paths.buildings, ...paths.items, ...paths.recipes },
  folderOf = (c) => {
    if (!known[c + "_C"]) throw new Error(`No folder for ${c}`);
    return before(known[c + "_C"]);
  },
  buildings = {};
for (const [type, f] of Object.entries(found).sort(([a], [b]) => (a < b ? -1 : 1))) {
  const recipe = most(f.recipe)?.[0];
  if (!recipe) continue;
  for (const p of [f.path, recipe]) if (known[className(p)] && known[className(p)] !== p) throw new Error(`${p} has a different folder in ${pathsFile}`);
  const cost = recipes[className(recipe)]?.find((r) => r.stable)?.ingredients.map(({ item, amount }) => [item.replace(/_C$/, ""), amount]),
    all = (list) => Object.values(list).reduce((a, b) => a + b, 0),
    // Older files have some names with a different capital letter. The game does not see a difference there.
    names = Object.entries(f.parts).filter(([k, v]) => !Object.entries(f.parts).some(([o, w]) => o !== k && o.toLowerCase() === k.toLowerCase() && all(w) > all(v))),
    ends = {};
  for (const [k] of names) {
    if (f.ends[k]) ends[k] = JSON.parse(most(f.ends[k])[0]);
  }
  // If only lifts joined an end, its place along the building is not exact. Then it is as far out as another end on the same side.
  for (const [k] of names) {
    if (ends[k] || !f.lifts[k]) continue;
    const at = JSON.parse(most(f.lifts[k])[0]),
      axis = Math.abs(at[0]) > Math.abs(at[2]) ? 0 : 2,
      mate = Object.entries(ends).find(([o, [p, way]]) => way[axis] && way[axis] === Math.sign(at[axis]) && /^In/.test(o) === /^In/.test(k) && p[1] === at[1]);
    if (!mate) continue;
    at[axis] = mate[1][0][axis];
    ends[k] = [at, mate[1][1]];
  }
  const props = Object.entries(f.props).flatMap(([k, v]) => (most(v)[1] >= 0.75 * f.n ? [[k, JSON.parse(most(v)[0])]] : []));
  buildings[type] = {
    path: before(f.path),
    recipe: before(recipe),
    ...(cost && { cost }),
    ...(f.special !== "EmptySpecialProperties" && { special: f.special }),
    ...(props.length && { props: Object.fromEntries(props) }),
    ...(names.length && { parts: Object.fromEntries(names.filter(([, v]) => all(v) >= 0.5 * f.n).map(([k, v]) => [k, JSON.parse(most(v)[0])])) }),
    ...(Object.keys(ends).length && { ends }),
  };
}

if (added) {
  const old = json(path.join(DATA, "blueprint/data/saved.json")).buildings,
    missing = added.filter((type) => !buildings[type]);
  if (missing.length) throw new Error(`No blueprint or save has ${missing.join(", ")}`);
  const every = { ...old, ...buildings };
  for (const [type, like] of adds.map((q) => q.split("=")).filter((q) => q[1])) {
    if (Object.keys(every[like]).some((k) => !["path", "recipe", "cost"].includes(k))) throw new Error(`${like} has more than a class, a recipe and a cost`);
    every[type] = {
      path: folderOf(`Build_${type}`),
      recipe: folderOf(`Recipe_${type}`),
      cost: recipes[`Recipe_${type}_C`].find((r) => r.stable).ingredients.map(({ item, amount }) => [item.replace(/_C$/, ""), amount]),
    };
  }
  const all = every;
  for (const type of Object.keys(all).sort()) {
    delete buildings[type];
    buildings[type] = all[type];
  }
}

const { recipes: made, items } = json(path.join(DATA, "plan/data/recipes.json")),
  file = path.join(DATA, "blueprint/data/saved.json"),
  sorted = (list) => Object.fromEntries([...new Set(list)].sort().map((c) => [c, folderOf(c)])),
  out = {
    recipes: sorted(Object.keys(made)),
    items: sorted([
      ...Object.keys(items).filter((c) => known[c + "_C"]),
      ...Object.values(buildings).flatMap((b) => (b.cost ?? []).map(([item]) => item)),
      "Desc_CrystalShard",
      "Desc_WAT1",
    ]),
    buildings,
  },
  lines = (o) =>
    "{\n" +
    Object.entries(o)
      .map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
      .join(",\n") +
    "\n  }";
fs.writeFileSync(
  file,
  "{\n" +
    Object.entries(out)
      .map(([k, v]) => `  ${JSON.stringify(k)}: ${lines(v)}`)
      .join(",\n") +
    "\n}\n",
);
console.log(`${files} blueprints, ${Object.keys(buildings).length} types of buildings`);
for (const [type, { cost }] of Object.entries(buildings)) if (!cost) console.log(`No cost for ${type}`);
