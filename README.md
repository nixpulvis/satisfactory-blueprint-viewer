# Satisfactory engine

A TypeScript library that shows Satisfactory in 3D in a browser, and does the math of a factory: what goes through its belts and pipes, and what its machines make. It has four parts:

| Import                           | What it does                                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `satisfactory-engine/model`      | Draws machines, belts, pipes, floors and other buildings with [three.js](https://threejs.org), and has a viewer that a person can turn, move and zoom. |
| `satisfactory-engine/blueprint`  | Has the shape of each building of the game, and reads the categories in a save.                                                                        |
| `satisfactory-engine/plan`       | Has the recipes, the items and the phases of the game.                                                                                                 |
| `satisfactory-engine/factory`    | Reads, draws, joins, changes and writes factories of any size, and tells what they do.                                                                 |
| `satisfactory-engine/viewer.css` | The styles of the viewer.                                                                                                                              |
| `satisfactory-engine/theme.css`  | The colors, the tags and the buttons that the pages of all apps share.                                                                                 |

See it at work on its [demo page](https://nixpulvis.com/satisfactory-engine/), and see what each function does on the [API page](https://nixpulvis.com/satisfactory-engine/api.html). Both are in this repository too, in `demo`.

There is no server part. A file that a person opens stays in the browser.

## The factory

A `Factory` holds buildings and other factories, at any size. Everything starts from one: it can be read from a blueprint file, drawn, changed, asked for its numbers, and written as a blueprint file. It never changes: `add`, `with`, `withSettings`, `withMarks`, `withTurnedLanes` and `withChainedPower` give a new one.

```ts
import { Factory } from "satisfactory-engine/factory";

const rods = Factory.read("Iron Rods", sbp);
const row = new Factory({ name: "Two Iron Rods" }).add({ id: "left", factory: rods, at: [-8, 0, 0] }).add({ id: "right", factory: rods, at: [16, 0, 0] }); // turns: 1 is a quarter turn

row.analysis.net; // a Map in items per minute: -90 for Iron Ingot, 90 for Iron Rod
row.analysis.power; // in MW
row.write({ designer: "Mk.3" }); // the .sbp and .sbpcfg files, or a FitError with a list of what sticks out
```

A blueprint is only the form in which the game saves a factory. `Factory.read` and `write` are the two ways between them. `toBlueprint` gives what the file would hold, as plain data. Without a `designer`, it can have any size, but the game takes only what fits in a Blueprint Designer (`Factory.blueprintSizes`).

Where an open belt or pipe of one part ends at the same place as one of another part, the two are joined. `flat` is the same factory without parts, where the id of a building is such as `left/` and its own id.

`analysis` has all results: `net`, `flows`, `works`, `power`, `grids`, `notes`, `routes`, `lanes`, `clashes` and more. It works each out when you first ask for it. `ports` of the factory has the free ends of its belts and pipes, `inputs` and `outputs` have these by their direction, and `space` has the corners of the room that it takes.

`belts`, `pipes` and `power` are each a `Network`: nodes, and the connections between them. A node is a machine, or a part. You can also [make a network of your own](#plan-a-factory).

## Machines and other buildings

A `Machine` is one building with a recipe and a clock speed. It is made from its class in the game, without `Build_` and `_C`. The editor knows the names.

```ts
import { Building, Factory, Machine, PowerLine } from "satisfactory-engine/factory";
import { Recipe } from "satisfactory-engine/plan";

const refinery = new Machine("OilRefinery", { at: [0, 1, 0], recipe: Recipe.of("Recipe_Plastic"), clock: 1.5 });
refinery.name; // "Refinery", and description has the text of the game
refinery.recipes.map((recipe) => recipe.name); // all that it can make
refinery.rates.out.map(([item, rate]) => `${item.name} ${item.rateText(rate)}`); // ["Plastic 30/min", "Heavy Oil Residue 15 m³/min"]
refinery.consumption; // in MW
refinery.ports; // where each belt and pipe joins, its direction, and what goes through it
refinery.draw(model);

// Set it with new, or later.
refinery.recipe = refinery.recipes.find((recipe) => recipe.isAlternate);
refinery.clock = 2;
refinery.somersloops = 1;

const pole = new Building("PowerPoleMk1", { at: [8, 1, 0] });
new Factory({ buildings: [refinery, pole, new PowerLine(refinery, pole)] });
```

A `Generator` and an `Extractor` (a miner, a pump or a Resource Well Extractor) are machines too. They have no recipe:

```ts
import { Extractor, Generator } from "satisfactory-engine/factory";
import { Item } from "satisfactory-engine/plan";

const generator = new Generator("GeneratorCoal");
generator.fuel = Item.of("Desc_Coal"); // one of generator.fuels
generator.production; // 75, in MW

const miner = new Extractor("MinerMk1");
miner.item = Item.of("Desc_OreIron"); // one of miner.items
miner.purity = "pure"; // of its node
miner.rates.out; // 120 Iron Ore in a minute
```

A recipe of another machine, a clock speed that the game does not have, or too many Somersloops throw an error. A machine in a `Factory` does not change, because the factory has its results already: `factory.withSettings` gives a new factory. The same is true for the `mark` of a belt, a lift or a pipe, and `factory.withMarks`. All other buildings are a `Building`, which has the same without the recipe. `buildings` of a factory has these too, also when it is read from a file, and `factory.machines` are only the machines, with the generators and the extractors. A recipe is only on a `Machine`, rules are only on a splitter that has them, and so on, so ask `b instanceof Machine` before you read one from any building. `BuildingData` is the plain data of one, such as in a message to a worker, and `Building.from` turns it back.

An `Item` and a `Recipe` are their key where they become text, in `JSON.stringify` and in a template such as `` `${item}` ``, and `of` gives the object back. Numbers for some items are an `ItemMap`:

```ts
import { Item, ItemMap } from "satisfactory-engine/plan";

const rates = new ItemMap([[Item.of("Desc_IronPlate"), 20]]);
const text = JSON.stringify(rates); // {"Desc_IronPlate":20}
ItemMap.from(JSON.parse(text)); // the same again
```

### Belts, pipes, splitters and lines

Anything that you build in the game, you make with `new`. What needs more than a place has a class of its own:

```ts
import { Belt, Lift, Machine, Pipe, PriorityMerger, SmartSplitter, Splitter } from "satisfactory-engine/factory";

const smelter = new Machine("SmelterMk1");
const constructor = new Machine("ConstructorMk1", { at: [12, 0, 24] });
new Belt(smelter.outputs[0], constructor.inputs[0], { mark: 2 }); // finds its way
new Belt(smelter, constructor); // the same, with the openings that have the shortest way
new Belt(smelter.outputs[0], [20, 1, 20]); // to a place, where nothing joins it yet
new Belt([smelter.outputs[0], [0, 1, 10], [12, 1, 10], constructor.inputs[0]]); // exactly through these points
// prettier-ignore
new Belt([[0, 1, 0], [12, 1, 0], [12, 1, 10]], { mark: 3 }); // through these points, with round corners
new Lift({ at: [12, 1, 10], height: 8, turns: 1, endTurns: 2 }); // its start opens to -z, and its end to +z
// prettier-ignore
new Pipe([[0, 1, 4], [10, 1, 4]], { mark: 2 }).speed; // 600 m³ in a minute
new Splitter({ at: [0, 1, 20], turns: 1 });
new SmartSplitter({ at: [6, 1, 20], left: Item.of("Desc_IronPlate"), right: "overflow" }); // the center lets all through, as in a new one
new PriorityMerger({ at: [12, 1, 20], center: "high" });
```

| Class                                                                           | What it takes                                                         |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `Belt`, `Pipe`                                                                  | Its two ends (an opening, a building or a place), or all its points   |
| `Hypertube`, `Railway`                                                          | The points of its line                                                |
| `Lift`                                                                          | Where the items come in, and how high it brings them                  |
| `PowerLine`                                                                     | Two buildings or their ids, or two places for a model without them    |
| `Splitter`, `SmartSplitter`, `ProgrammableSplitter`, `Merger`, `PriorityMerger` | Its middle, where the belts join, and a setting for each of its sides |
| `Machine`                                                                       | A recipe, a clock speed and Somersloops                               |
| `Generator`                                                                     | A fuel and a clock speed                                              |
| `Extractor`                                                                     | The item and the purity of its node, and a clock speed                |
| `Beam`                                                                          | The two places that it goes between                                   |
| `Sign`                                                                          | Its size in the game, and a text that only a model shows              |
| `Building`                                                                      | Only its place: poles, walls, railings, pillars and all others        |

A `Belt` or a `Pipe` between two buildings leaves and arrives straight, turns by 90° where it can, and goes around both buildings. It does not look at other buildings: `clashes` finds what stands in each other. `inputs` and `outputs` of a building are its `ports` by their direction. If you give only the building, the line takes the opening with the shortest way, and it does not know which ones are in use. A way that is too long, too steep or too narrow throws an error. Lifts, splitters, junctions and other lines have `ports` too, thus they join in the same way.

`at` is where a belt or a pipe joins, thus 1 m above the floor for a belt on the ground. Without a turn, items go along +x through a splitter. What the game does not have, such as a belt Mk.7 or a belt that goes straight up, throws an error.

`Building` is the base class of all of these. So each one has a `name`, `description`, `size`, `cost` and `consumption` (its power in MW), knows where belts and pipes (`ports`) and Power Lines (`powerConnectors`) join it, and can be drawn alone:

```ts
import { Beam } from "satisfactory-engine/factory";

const beam = new Beam([0, 0.5, 0], [9, 0.5, 0]);
beam.cost; // [[item, 3]], where item.name is "Steel Beam": 1 for each 4 m, rounded up
new Factory({ buildings: [beam, new Belt([[0, 1, 4], [8, 1, 4]])] }).cost; // prettier-ignore
```

`size` is the width, length and height before it is turned. Most buildings have one size. Only what a player can stretch, such as a ladder or a Personnel Elevator, takes a `height`: `new Building("Ladder", { height: 8 })`.

The cost counts that height or the length of a line, and the Power Shards and Somersloops in a machine. Each entry is an `Item` and how many. The cost of a factory is what its file says, or the sum of its buildings if there is no file or something changed.

## Show a blueprint file

```ts
import { Viewer } from "satisfactory-engine/model";
import type { Drawn } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import "satisfactory-engine/viewer.css";

// The element needs a width and a height.
const viewer = new Viewer(document.querySelector<HTMLElement>("#view")!);

export async function open(file: File) {
  // It throws a BlueprintError, with a message for the person, if the file is not a blueprint.
  const factory = Factory.read(file.name, await file.arrayBuffer());
  let drawn: Drawn;
  viewer.show({
    key: factory.name,
    label: `3D model of ${factory.name}`,
    build: (model) => (drawn = factory.draw(model)),
    camera: () => ({ az: -2.45, el: 0.5, dist: 60, cx: 0, cz: 0 }),
    height: () => (drawn.size.min.y + drawn.size.max.y) / 2,
  });
}
```

`Factory.read` also takes the content of the `.sbpcfg` file, for the description. `countBuildings` and `machines` of the analysis are lists of what is in a factory, and `drawn.layers` has one group for each layer, so a page can hide the walls or the belts.

### Draw many copies

`drawCopy` draws a factory at a place in a larger model, such as a row of copies. If it has an upper floor, the viewer can move that away from the lower one (`floors` of a scene).

```ts
const { flows } = factory.analysis;
factory.drawCopy(model, {
  at: [32, 0, 0],
  style: (belt) => ({ mark: Belt.markFor(flows.get(belt.id)?.perMinute ?? 0), moving: true }),
  against: (pipe) => (flows.get(pipe.id)?.perMinute ?? 0) < 0,
});
```

`flows` of the analysis has how much goes through each belt, lift and pipe in a minute, from the recipes and the clock speeds. `routes` tells which machine brings which item to which, through all belts, splitters and pipes between them. `lanes` has the belts and the pipes that go straight through a factory, and the place (`next`) where such a lane goes on to the next copy. `withTurnedLanes` turns the lane of an input the other way round, so that a row takes these items at its other end (`back` of a `Stack`). A port with `turns` can do that.

### Tell what a building is

A `Viewer` tells a page where the mouse is and where the person clicks or taps, `drawn.pick` finds the building there, and `describe` of the analysis tells what it is.

```ts
const viewer = new Viewer(box, {
  onHover: (at) => drawn.mark("hover", at && drawn.pick(at.ray)),
  onClick(at) {
    const building = drawn.pick(at.ray);
    drawn.mark("chosen", building);
    if (building) console.log(factory.analysis.describe(building)); // its name, the game's description, its recipe, power, size and more
  },
});
```

A building of a mod has the name of the mod, and all buildings of that mod have one color. `describe` then gives what the file says about it.

## Write a blueprint file

`write` makes the two files that the game reads.

```ts
const { sbp, sbpcfg } = factory.write({ original }); // the bytes of the .sbp file and of the .sbpcfg file
```

`original` is the content of the `.sbp` file that the factory comes from. Each building that is still in it then keeps all that the file says about it, also what this package does not know, such as the rules of a Smart Splitter. Its place, its recipe, its speed and its type (such as a faster belt) can change. Without `original`, all buildings are new.

Make a new building as a [`Machine` or a `Building`](#machines-and-other-buildings). Belts, lifts, splitters and power lines have [classes of their own](#belts-pipes-splitters-and-lines). All others can have the same values as in a file: a freight platform has `reversed` if trains go through it the other way. `ends` says what is joined, by the names of its `ports`. `icon` of an `Item` or a building is the number of its icon in the game, for the `icon` of a factory.

`src/blueprint/data/saved.json` has what the game saves for each building. `tools/saved.mjs` measures that in blueprints from the game, and in saves for what no blueprint there has. A railway, a signal, a switch and a platform are joined in `ends` too: `TrackConnection0` and `TrackConnection1` can each have more than one. The files are in the form of game version 1.1, which later versions read too. The tests compare them with files from the game, but no file that was made without an original has been opened in the game yet.

## Power without poles

`withChainedPower()` gives the factory without its power poles. Its power lines go from building to building, which needs the research Upgraded Power Connectors in the game. Each group of buildings that shared poles becomes one line, with a free connection at both ends. It looks for the order where the fewest power lines go through a building.

## Group blueprints as in the game

The game keeps the categories of the build menu in the save file (`.sav`), and not in the files of the blueprints. A `Save` finds them, also in a large file, because it opens only the part that has them.

```ts
import { Save } from "satisfactory-engine/blueprint";

const save = Save.read(await file.arrayBuffer());
const { session, saved, categories } = save;
const groups = save.group([{ name: "Iron Plate Constructor x4" }]);
```

For only the `session` and the time (`saved`), the first megabyte of the file is enough: `Save.read(await file.slice(0, 1e6).arrayBuffer())`.

## Plan a factory

A `Network` has nodes, such as factories, and the connections between them. `solve` finds how much of each node an output needs, what each connection carries, and what must come from outside. `limit` of a node is the most it does, and `least` is what it does in any case, also if nobody needs it.

```ts
import { Network } from "satisfactory-engine/factory";
import { Item } from "satisfactory-engine/plan";

const network = new Network({
  nodes: [plates, frames].map((factory) => ({ id: factory.name, factory })),
  links: [{ id: "a", from: plates.name, to: frames.name, item: Item.of("Desc_IronPlateReinforced") }],
});
const solution = network.solve({ nodes: { [frames.name]: { output: { item: Item.of("Desc_ModularFrame"), rate: 10 } } } });
solution.copies(plates.name); // { copies: 4, speed: 0.93 }
solution.copies(plates.name, { clock: 2 }); // { copies: 2, speed: 1.86 }
solution.shortfalls; // the outputs that a limit holds back, and how much they need
```

A cap (`caps`) is the most of an item that some connections carry together, such as all that comes into a part of the factory. A mix (`mixes`) says how several sources share one input, such as a quarter from one and the rest from the other. `last` has connections that carry only what the others can't bring, such as the inputs of a Priority Merger with a low priority. A node without a factory has a `net` of its own: a `Map` with the rate of each item, above 0 for what it makes. `stuck` of a node names the items that stop it when they have no place to go: it does not grow for its byproduct if another node can bring the rest.

`ports` of a factory has its free ends. A lane that goes on to the next copy has one port, not two. `floorBelow` is the thickness of the floor that a person builds below a blueprint without foundations. `space` has the corners with all of that floor, and `built` has those of the buildings alone.

An output with `most: true` makes as much as the limits of the other nodes permit. If there is no limit, `full: 2` at a node gives the output the size where whole copies of it run at 200%.

`mostSpeed` of an analysis says how far all machines of a factory can be overclocked, `powerAt(speed)` how much power they then need, and `powerShards(speed)` how many Power Shards that takes.

`src/plan/data/recipes.json` has the recipes of game version 1.0. `tools/recipes.mjs` makes it from the data of [SatisfactoryTools](https://github.com/greeny/SatisfactoryTools).

`sinkPoints` of an `Item` says what an AWESOME Sink takes. A connection to a blueprint with a sink carries only what the other connections leave over.

`Phase.all` has the phases of the Space Elevator. `needs` of a phase has its Project Parts, and `minutesFor` says how long it takes at some rates.

A `Plan` has what a person wants: factories at their places, the connections between them, and how much to make. Its `network` is a `Network`.

```ts
const plan = new Plan({ name: "Iron Rods" });
const smelters = plan.add(ingots, { clock: 1.5 }); // ingots and rods are a Factory
const constructors = plan.add(rods, { at: [0, 0, 40], output: { item: Item.of("Desc_IronRod"), rate: 60 } });
plan.connect(smelters, constructors); // the item that one makes and the other needs

const link = await plan.linkTo("https://nixpulvis.com/satisfactory-composer/"); // the whole plan is in the link
const same = await Plan.fromLink(link);
```

`write` and `Plan.read` do the same with the text of a file. In the text, an item is its key. `data` is all that is in the plan. An app can have more in there, and the plan keeps that.

### Tell how a factory works

`analysis` has all that a page can show about a factory: what it needs and makes, its power, what each belt and pipe carries, and what is wrong.

```ts
const { net, flows, power, notes } = factory.analysis;
net; // a Map in items per minute: -30 for Iron Ingot, 20 for Iron Plate
flows.get(belt.id); // { perMinute: 30, items: [Item.of("Desc_IronIngot")], most: 60 }
power; // { consumption: 4, maxConsumption: 4, production: 0 } in MW
notes; // ["1 machine gets too little Iron Rod, so it waits at times."]
factory.analysis.describe(belt); // its name, the text of the game, and what it carries
```

`branches` tells what comes in and goes out at each side of a splitter, a merger, a pipeline junction, a container or a sink, and to which building that leads. `works` has the same for each building: what it takes and makes, and its power. `plates` has short texts of all this, with a place for each, for example for `model.label`: one for each machine, and one for each line of belts or pipes.

It uses the recipe, the clock speed and the Somersloops of each machine in the file. A machine that gets too few parts from the others waits, and one whose product has no place to go stops at times. Then the rates and the power are lower, and `power.maxConsumption` is what the factory can need at once. Pumps and lights count too. A blueprint file does not say what a generator burns, thus its power counts, but its fuel does not until a person chooses one.

`withSettings` gives the factory with other settings, for example those that a person tries on a page. The function gets each machine, and gives what changes, or nothing. A setting that the game does not have throws an error, as on a machine. The ids stay the same, but a machine that changes is a new one, so read it from the new factory.

```ts
import { Item } from "satisfactory-engine/plan";

factory.withSettings(() => ({ clock: 1.5 })).analysis.power; // all machines
factory.withSettings((machine) => machine.id === smelter.id && { clock: 1.5, somersloops: 1 }); // only one
factory.withSettings((machine) => machine.type === "GeneratorCoal" && { fuel: Item.of("Desc_Coal") });
```

An `Item` knows its `name`, its `unit`, its `sinkPoints`, and if it `isFluid`. `item.rateText(30)` writes a rate, such as 30/min or 30 m³/min. Buildings, factories and their analysis give items. Plain data, such as a file, has only the key of an item, and `Item.of("Desc_IronPlate")` finds the item. There is one object for each item, so you can compare them with `===`. `Item.power` is the power, as an item in MW.

A `Recipe` knows its `name`, its `machine`, its `time`, what one round takes and makes (`in`, `out`), the same in a minute (`rates`), and its `consumption`. `Recipe.of("Recipe_IronPlate")` finds one, `Recipe.all` has all, and there is one object for each. `recipes` of a machine has those that it can be set to, `somersloopSlots` is the number of Somersloops that fit in it, and `powerShards` has the Power Shards for its clock speed. `Machine.powerShardsFor(clock)` and `Machine.powerFactor(clock)` say what any clock speed needs.

### Stack the copies

`Stack` places the copies of a blueprint in rows, columns and floors. Rows go along x, the next row is along z, and the columns follow from the number of copies. `draw` draws all of it, with the belts and the pipes that take the items to all rows and floors. `feeds` has these lines. A belt goes along the rows, up at the end of them, and back along the rows of the next floor. Each lift has a place of its own, and belts part only on level ground, because a splitter fits there.

```ts
import { Stack } from "satisfactory-engine/factory";

const stack = new Stack(plates, { copies: 12, rows: 2, floors: 3 }); // stack.columns is 2
for (let i = 0; i < 12; i++) stack.toWorld([0, 0, 0], stack.spot(i)); // where the corner of each copy goes
stack.draw(model);
stack.wiringSteps; // how to build the lines in front of the blueprints in the game
```

`gate(port)` is the place where a belt from outside joins the stack. If one belt cannot carry everything, give `most` the number of copies that one can serve, for each opening. Then the stack has as many belts as it needs there, each for some of the rows and floors, and `gates(port)` has all of them. A pipe does not have to go around the blueprints. `through` of the analysis has where each pipe can go straight on to the next row and up to the next floor. Give that to the stack as `through`, and it joins the copies there.

Then the fluid can go another way in some copies than in the blueprint alone. `pipeRuns` of the analysis finds the direction in each pipe from `stack.taps(port, copy)`, and `runs` of `drawCopy` draws it.

`joins(lanes)` has the belts and the pipes from one copy of a row to the next, each with the number of copies behind it. `carries(port, copy)` is that number for a lane inside a copy. In a long row, the copies near the opening need a faster belt than their file has: `withMarks` gives a factory with these. Its function gets each belt, lift and pipe, and gives the Mk. that it needs, or nothing.

```ts
const { lanes } = plates.analysis;
for (const { path, copies } of stack.joins(lanes)) new Belt(path, { mark: Belt.markFor(30 * copies) }).draw(model);
const laneOf = (id: string) => lanes.find(({ lines }) => lines.has(id));
plates.withMarks(({ id }) => laneOf(id) && Belt.markFor(30 * stack.carries(laneOf(id)!.port, 0))).draw(model); // the first copy
```

`Stack.canHaveRows(factory)` says if it has an opening at the side of the next row.

`wiringSteps` says how to build the lines in front of the blueprints in the game, and `wiring` of a feed what one of them needs. A stack takes only the places of a factory too (`ports` and `space`), but then it can't draw it.

### Find what nobody can build

`clashes` of the analysis has the belts, lifts, splitters and pipes that stand in each other. The function `clashes` of `satisfactory-engine/plan` does the same for lines that nobody has built yet, such as the ways that a planner tries. `lines` of the analysis has those of a factory, to put beside them.

```ts
factory.analysis.clashes; // [{ what: "lifts", at: [3, 2, 6] }]
```

## Draw your own model

In `build`, draw the buildings in the model. Each function for another part takes a group first, such as `model.root`, and then its options:

```ts
import { Building, Machine } from "satisfactory-engine/factory";
import { MATERIALS, box, type Model } from "satisfactory-engine/model";

function build(model: Model) {
  box(model.root, { size: [32, 1, 32], at: [16, 0.5, 16], material: MATERIALS.slab, edges: true });
  new Machine("ConstructorMk1", { at: [8, 1, 16] }).draw(model);
  new Building("PowerPoleMk1", { at: [16, 1, 16] }).draw(model);
}
```

What nobody builds has a function, such as `ruler`, `arrow` and `person`. They are in `src/model/parts.ts`, and the basic shapes are in `src/model/shapes.ts`. All sizes are in meters, and y is up. A size of a shape is a list: width (x), height (y) and length (z).

The apps also draw lines that are only a plan: `model.pipes`, `model.flow` and `model.branches` take points, and `model.beltJoint` draws the body of a splitter with any `ports`. It does not check them. `Model.portsAt` finds the ports from the belts, and `merges` says if it is a merger.

A small arrow is at each port. Orange goes in and white goes out, as in the game. The outputs of a Smart Splitter and the inputs of a Priority Merger show their setting too:

| Sign                           | Setting                      |
| ------------------------------ | ---------------------------- |
| A white arrow                  | Any, or Any Undefined        |
| A white arrow with a square    | One item, or some items      |
| Two blue arrows                | Overflow                     |
| No arrow                       | None                         |
| One, two or three orange lines | Low, medium or high priority |

## Add a building

`src/blueprint/catalog.ts` says which shape each building has. A building that is not there appears as a box with `guess: true`. One line in `KNOWN` fixes that.

`src/blueprint/power.ts` has the places where a power line can join each building. A black disc shows each one, or a black insulator on a bracket where the simple shape does not reach the real place. `crossings()` of a drawn blueprint finds the power lines that go through a building. `tools/joints.mjs` measures them in blueprints that the game saved.

The names and the sizes in `src/blueprint/data` come from the documentation file of game Update 8. Newer buildings are in `catalog.ts`.

What it does not do yet: the paint colors of a building do not show, and the directions of some buildings, such as corner ramps, are not checked against the game.

## The demo page

`demo` is the page of this library. It starts with an example (`demo/example.ts`): a blueprint, a second one that feeds it, and a miner without a blueprint, with the numbers at each step. It also opens blueprint files from the game, one or a whole folder, and shows them in 3D. With the save file, they are in the same groups as in the game. The files stay in the browser.

It is at https://nixpulvis.com/satisfactory-engine/. Each push to `master` runs the tests, and then puts the new version there (see `.github/workflows/deploy.yml`). Each pull request from a branch of this repository has a live preview at `/pr-preview/pr-<number>/` there, and a comment on the pull request has the link.

`npm run dev` starts it on your computer, and `npm run build:demo` makes a folder `site` that any static host can serve.

To serve your own blueprints, put the `.sbp` file, and the `.sbpcfg` file with the same name, in `demo/public/blueprints`. Folders are the groups in the list: `Category/Subcategory/NAME.sbp`. The page lists them (but not the two of the example), and `?blueprint=Category/Subcategory/NAME` opens one directly.

`node tools/demo.mjs` makes the two blueprints of the example.

## The API page

`demo/api.html` shows what the library can do. Each example is a file in `demo/api/examples`. The page shows its code, and runs the same code to draw the model beside it. To add one, write such a file and add it to `demo/api/examples.ts`, with its title, its text and its controls.

The list of all names at the end comes from the `.d.ts` files in `dist` and their comments, so a comment in the code is also the text on the page. Run `npm run build` after a change to them.

## Work on it

You need Node.js 22 or later.

```sh
npm install     # also makes dist
npm test        # reads real blueprint files, and opens the demo page in Chromium
npm run build
```

The tests need Chromium once: `npx playwright install chromium`.

To release a version, change `version` in `package.json`, commit, and push. Then move the apps to that commit: see the README of [satisfactory-guide](https://github.com/nixpulvis/satisfactory-guide).

The descriptions of the buildings are the text of the game. `tools/descriptions.mjs` gets them again after an update of the game, so do not edit them by hand. The same goes for `saved.json` and `tools/saved.mjs`.

## License

The license is MIT, see `LICENSE`. `LICENSES.txt` has the licenses of the works that this package uses. Satisfactory is a game of Coffee Stain Studios. This project is not connected to them.
