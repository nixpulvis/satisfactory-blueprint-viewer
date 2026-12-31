// Makes the two blueprints of the demo page, in demo/public/blueprints. They are in the file format of the game, but nobody built them there.
//
//   npm run build && node tools/demo.mjs
//
// Iron Ingots feeds Reinforced Iron Plates: 60 ore/min become 60 ingots, and those become 5 plates. All places are in meters, y is up, and the
// items go along z. demo/example.ts puts them in one line, so the belts between them have the same x.
//
// writeBlueprint cannot make a building that data/saved.json does not have yet, such as a wall with a window. Those stay as they are in the file,
// thus a change to one of them here has no effect until saved.json has it.
import fs from "node:fs";
import path from "node:path";
import { canWrite, connectorsOf, readBlueprint, roundedSpline, writeBlueprint } from "satisfactory-engine/blueprint";

const OUT = path.join(import.meta.dirname, "../demo/public/blueprints");
/** The buildings of the blueprint that this script makes now. */
let buildings = [];

/** Put a building at a place. turns are quarter turns around the vertical axis. */
function build(type, at, more = {}, { turns = 0 } = {}) {
  const half = (turns * Math.PI) / 4,
    b = { id: `${type} ${buildings.length}`, type, position: at, rotation: [0, Math.sin(half), 0, Math.cos(half)], scale: [1, 1, 1], ...more };
  buildings.push(b);
  return b;
}
const machine = (type, recipe, at, clock = 1, turns = 0) => build(type, at, { recipeClass: "Recipe_" + recipe, clock }, { turns });
/** A belt or a tube along straight lines, with round corners. */
function line(type, points, radius) {
  const spline = roundedSpline(
    points.map((p) => p.map((v, i) => v - points[0][i])),
    radius,
  );
  return build(type, points[0], { spline, path: spline.map((p) => p.at) });
}
const belt = (...points) => line("ConveyorBeltMk1", points);
/** A lift that is open to -z at both ends. It stops in the middle of the upper floor, at a floor hole, and a second lift goes on from there. */
function lift(x, z, from, to) {
  const middle = HIGH - 0.5,
    hole = build("FoundationPassthrough_Lift", [x, middle, z], { length: 1 }),
    above = build("ConveyorLiftMk1", [x, middle, z], { top: [0, to - middle, 0], holes: [hole.id] }, { turns: 1 });
  build(
    "ConveyorLiftMk1",
    [x, from, z],
    { top: [0, middle - from, 0], holes: [undefined, hole.id], ends: [{ name: "ConveyorAny1", pipe: false, to: [above.id, "ConveyorAny0"] }] },
    { turns: 1 },
  );
}
// The items go through them along +z, or along -z with way = -1.
const splitter = (x, y, z, way = 1) => build("ConveyorAttachmentSplitter", [x, y, z], {}, { turns: -way });
const merger = (x, y, z, way = 1) => build("ConveyorAttachmentMerger", [x, y, z], {}, { turns: -way });

/** A power line between two places on two buildings. */
const wire = ([from, start], [to, end]) => build("PowerLine", [0, 0, 0], { wire: [from.id, to.id], line: [start, end] });
const joins = (o, x, y, z) => [o, [x, y, z]];

// The top of the lower floor is at 1 m, and the top of the upper one is at 13 m.
const LOW = 1,
  HIGH = 13,
  BELT = 1, // The top of a belt is 1 m above its floor.
  X = -4; // The items come in here, and the ingots go out here.

// No line goes through a building: test/example.test.ts looks at it.
const pole = (x, floor, z) => joins(build("PowerPoleMk2", [x, floor, z]), x, floor + 7.6, z);
// The connector of each machine, from src/blueprint/power.ts in the library. The two machines for screws have a half turn.
const CONNECTOR = { smelter: [2.2, 4.8, -3.1], constructor: [2.1, 6.85, -4.7], assembler: [4.85, 6.75, 0.75], lamp: [0, 9.49, -1.73] };
function at(o, kind, x, floor, z, turned = false) {
  const [dx, dy, dz] = CONNECTOR[kind],
    way = turned ? -1 : 1;
  return joins(o, x + way * dx, floor + dy, z + way * dz);
}
const lamp = (x, floor, z) => at(build("StreetLight", [x, floor, z]), "lamp", x, floor, z);

/** 60 ore a minute become 60 ingots. */
function ingots() {
  const y = LOW + BELT;
  for (let x = -12; x <= 4; x += 8) for (let z = -20; z < 0; z += 8) build("Foundation_8x1_01", [x, 0.5, z], { paint: "Concrete" });
  belt([X, y, -24], [X, y, -21]);
  splitter(X, y, -19);
  belt([-6, y, -19], [-10, y, -19], [-10, y, -16]);
  belt([-2, y, -19], [2, y, -19], [2, y, -16]);
  const smelters = [-10, 2].map((x) => machine("SmelterMk1", "IngotIron", [x, LOW, -11]));
  merger(X, y, -4);
  belt([-10, y, -6], [-10, y, -4], [-6, y, -4]);
  belt([2, y, -6], [2, y, -4], [-2, y, -4]);
  belt([X, y, -2], [X, y, 0]);
  const p = pole(X, LOW, -15);
  smelters.forEach((m, i) => wire(p, at(m, "smelter", [-10, 2][i], LOW, -11)));
}

/** 60 ingots a minute become 5 Reinforced Iron Plates, on two floors. */
function plates() {
  // They fill the largest designer, which has 6 × 6 foundations (Mk.3). The upper floor is shorter, so that the light at the front is under the sky.
  for (let x = -20; x <= 20; x += 8)
    for (let z = -20; z <= 20; z += 8) {
      build("Foundation_8x1_01", [x, 0.5, z], { paint: "Concrete" });
      // Orange, thus not the usual paint of a new foundation.
      if (z > -8) build("Foundation_8x1_01", [x, HIGH - 0.5, z], { paint: "Slot0" });
    }
  // They stand in the lower floor and end below the upper one, a little inside the edges, so that no two faces are at the same place.
  for (const x of [-22.5, 22.5]) for (const z of [-6.5, 22.5]) for (let y = 2; y < 12; y += 4) build("Pillar_Small_Metal", [x, y, z]);

  // Lower floor: the ingots go through a container, and become 30 plates and 15 rods.
  const y = LOW + BELT;
  belt([X, y, -24], [X, y, -20]);
  build("StorageContainerMk1", [X, LOW, -15]);
  belt([X, y, -10], [X, y, -3]);
  splitter(-4, y, -1);
  belt([-6, y, -1], [-13, y, -1], [-13, y, 3]);
  belt([-4, y, 1], [-4, y, 3]);
  belt([-2, y, -1], [8, y, -1], [8, y, 3]);
  const low = [
    machine("ConstructorMk1", "IronPlate", [-13, LOW, 8], 0.75),
    machine("ConstructorMk1", "IronPlate", [-4, LOW, 8], 0.75),
    machine("ConstructorMk1", "IronRod", [8, LOW, 8]),
  ];
  belt([-13, y, 13], [-13, y, 14]);
  merger(-13, y, 16);
  belt([-4, y, 13], [-4, y, 16], [-11, y, 16]);
  belt([-13, y, 18], [-13, y, 21]);
  belt([8, y, 13], [8, y, 21]);

  // Upper floor: the rods become 60 screws a minute, and the assembler takes those and the plates.
  const up = HIGH + BELT;
  lift(-13, 21, y, up);
  lift(8, 21, y, up);
  belt([8, up, 21], [8, up, 19]);
  splitter(8, up, 17, -1);
  belt([6, up, 17], [3.5, up, 17], [3.5, up, 12]);
  belt([10, up, 17], [12.5, up, 17], [12.5, up, 12]);
  const screws = [3.5, 12.5].map((x) => machine("ConstructorMk1", "Screw", [x, HIGH, 7], 0.75, 2));
  belt([3.5, up, 2], [3.5, up, -1], [6, up, -1]);
  belt([12.5, up, 2], [12.5, up, -1], [10, up, -1]);
  merger(8, up, -1, -1);
  belt([8, up, -3], [8, up, -5], [-8, up, -5], [-8, up, 0]);
  belt([-13, up, 21], [-13, up, 18], [-17, up, 18], [-17, up, -5], [-12, up, -5], [-12, up, 0]);
  const assembler = machine("AssemblerMk1", "IronPlateReinforced", [-10, HIGH, 8]);
  belt([-10, up, 16], [-10, up, 19], [-8, up, 19]);
  build("StorageContainerMk1", [-3, HIGH, 19], {}, { turns: 1 });

  // Power: a line of poles on each floor, and one cable up, in front of the upper floor.
  const B = pole(2, LOW, 1.5),
    C = pole(17, LOW, -19),
    D = pole(17, HIGH, -6),
    E = pole(-2, HIGH, -2),
    F = pole(-2, HIGH, 13.5);
  low.forEach((m, i) => wire(B, at(m, "constructor", [-13, -4, 8][i], LOW, 8)));
  wire(B, C);
  wire(C, D);
  wire(D, E);
  wire(E, F);
  screws.forEach((m, i) => wire(F, at(m, "constructor", [3.5, 12.5][i], HIGH, 7, true)));
  wire(F, at(assembler, "assembler", -10, HIGH, 8));
  // A light in front of the lower floor, and one on the upper floor.
  wire(B, lamp(-20, LOW, -12));
  wire(F, lamp(20, HIGH, 21));

  // A hypertube along the side, up to the upper floor.
  build("PipeHyperStart", [22, 2.5, -15]);
  line(
    "PipeHyper",
    [
      [22, 2.5, -15],
      [22, 2.5, -9.5],
      [22, 15, -9.5],
      [22, 15, 1],
    ],
    3,
  );

  // Railings at the open side of the upper floor and windows at the back.
  for (let x = -22; x <= 22; x += 4) build("Railing_01", [x, HIGH, -8], {}, { turns: 1 });
  for (let x = -20; x <= 20; x += 8) for (const h of [LOW, LOW + 4, HIGH, HIGH + 4]) build("Wall_Window_8x4_01", [x, h, 24], {}, { turns: 1 });
}

// Say what each belt and lift joins, as the game does. Without that, nobody can tell what flows. The belts here stop at the outside of a building,
// thus its connector is up to 3 m behind their end.
function joinAll() {
  const places = buildings.flatMap((b) => {
      const [, sin, , cos] = b.rotation,
        [s, c] = [2 * sin * cos, cos * cos - sin * sin],
        turned = ([x, y, z]) => [x * c + z * s, y, z * c - x * s],
        place = (p) => turned(p).map((v, i) => v + b.position[i]),
        line = b.path ? [b.path[0], b.path.at(-1)] : b.top && [[0, 0, 0], b.top];
      if (line) return line.map((at, i) => ({ b, name: "ConveyorAny" + i, out: i === 1, at: place(at) }));
      return connectorsOf(b.type).map(({ name, at, way }) => ({ b, name, out: name.startsWith("Out"), at: place(at), way: turned(way) }));
    }),
    meet = (p, q) => {
      if (p.way && q.way) return false;
      const { at, way = [0, 0, 0] } = p.way ? p : q,
        gap = (p.way ? q : p).at.map((v, i) => v - at[i]),
        out = Math.min(3.1, Math.max(0, gap[0] * way[0] + gap[2] * way[2]));
      return Math.hypot(...gap.map((v, i) => v - way[i] * out)) < 0.6;
    };
  for (const from of places.filter((p) => p.out)) {
    if (from.b.ends?.some((e) => e.name === from.name)) continue;
    const to = places.find((p) => !p.out && p.b !== from.b && meet(p, from));
    if (!to) continue;
    (from.b.ends ??= []).push({ name: from.name, pipe: false, to: [to.b.id, to.name] });
    (to.b.ends ??= []).push({ name: to.name, pipe: false, to: [from.b.id, from.name] });
  }
}

/** Write a blueprint. What this package cannot write stays as it is in the file. */
function save(name, make, { description, designer }) {
  buildings = [];
  make();
  joinAll();
  const file = path.join(OUT, name + ".sbp"),
    original = fs.existsSync(file) ? new Uint8Array(fs.readFileSync(file)).buffer : undefined,
    isNew = (b) => canWrite(b.type),
    kept = original ? readBlueprint(name, original).buildings.filter((b) => !isNew(b)) : [],
    all = [...buildings.filter(isNew), ...kept],
    { sbp, sbpcfg } = writeBlueprint({ name, description, designer, cost: [], buildings: all, gameBuild: 0 }, original);
  fs.writeFileSync(file, sbp);
  fs.writeFileSync(file + "cfg", sbpcfg);
  console.log(`${name}: ${all.length} buildings, ${sbp.length} bytes`);
}
save("Iron Ingots", ingots, { description: "Two Smelters make 60 Iron Ingots/min.", designer: [4, 4, 4] });
save("Reinforced Iron Plates", plates, { description: "60 Iron Ingots/min become 5 Reinforced Iron Plates/min, on two floors.", designer: [6, 6, 6] });
