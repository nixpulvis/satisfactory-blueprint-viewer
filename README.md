# Satisfactory engine

A TypeScript library that shows Satisfactory in 3D in a browser, and does the math of a factory: what goes through its belts and pipes, and what its machines make. It has four parts:

| Import                           | What it does                                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `satisfactory-engine/model`      | Draws machines, belts, pipes, floors and other buildings with [three.js](https://threejs.org), and has a viewer that a person can turn, move and zoom. |
| `satisfactory-engine/blueprint`  | Reads and writes the blueprint files of the game (`.sbp` and `.sbpcfg`) in the browser, and draws them with the first part.                            |
| `satisfactory-engine/plan`       | Finds what goes in and out of any blueprint, and works out how many copies a factory needs.                                                            |
| `satisfactory-engine/factory`    | Puts buildings and blueprints together to a factory of any size, and tells what it does.                                                               |
| `satisfactory-engine/viewer.css` | The styles of the viewer.                                                                                                                              |
| `satisfactory-engine/theme.css`  | The colors, the tags and the buttons that the pages of all apps share.                                                                                 |

See it at work on its [demo page](https://nixpulvis.com/satisfactory-engine/), and see what each function does on the [API page](https://nixpulvis.com/satisfactory-engine/api.html). Both are in this repository too, in `demo`.

There is no server part. A file that a person opens stays in the browser.

## Show a blueprint file

```ts
import { createViewer } from "satisfactory-engine/model";
import { drawBlueprint, readBlueprint, type Drawn } from "satisfactory-engine/blueprint";
import "satisfactory-engine/viewer.css";

// The element needs a width and a height.
const viewer = createViewer(document.querySelector<HTMLElement>("#view")!);

export async function open(file: File) {
  // It throws a BlueprintError, with a message for the person, if the file is not a blueprint.
  const blueprint = readBlueprint(file.name, await file.arrayBuffer());
  let drawn: Drawn;
  viewer.show({
    key: blueprint.name,
    label: `3D model of ${blueprint.name}`,
    build: (model) => (drawn = drawBlueprint(model, blueprint)),
    camera: () => ({ az: -2.45, el: 0.5, dist: 60, cx: 0, cz: 0 }),
    height: () => (drawn.size.min.y + drawn.size.max.y) / 2,
  });
}
```

`readBlueprint` also takes the content of the `.sbpcfg` file, for the description. `countBuildings` and `countRecipes` make lists of what is in a blueprint, and `drawn.layers` has one group for each layer, so a page can hide the walls or the belts.

### Draw many copies

`drawCopy` draws a blueprint at a place in a larger model, such as a row of copies. If the blueprint has an upper floor, the viewer can move it away from the lower one (`decks` of a scene).

```ts
const flows = flowsOf(blueprint); // from satisfactory-engine/plan
drawCopy(model, model.root, blueprint, {
  at: [32, 0, 0],
  style: (belt) => ({ mark: markFor(flows.get(belt.id) ?? 0), moving: true }),
  against: (pipe) => (flows.get(pipe.id) ?? 0) < 0,
});
```

`flowsOf` finds how much goes through each belt, lift and pipe in a minute, from the recipes and the clock speeds. `routesOf` tells which machine brings which item to which, through all belts, splitters and pipes between them. `lanesOf` finds the belts and the pipes that go straight through a blueprint, and the place (`next`) where such a lane goes on to the next copy. `withTurnedLanes` of a `Factory` gives it with the lane of an input the other way round, so that a row takes these items at its other end (`back` of a `Stack`). A port with `turns` can do that.

### Tell what a building is

`createViewer` tells a page where the mouse is and where the person clicks or taps, `drawn.pick` finds the building there, and `describeBuilding` tells what it is.

```ts
const viewer = createViewer(box, {
  onHover: (at) => drawn.mark("hover", at && drawn.pick(at.ray)),
  onClick(at) {
    const building = drawn.pick(at.ray);
    drawn.mark("chosen", building);
    if (building) console.log(describeBuilding(building, blueprint)); // its name, the game's description, its recipe, power, size and more
  },
});
```

A building of a mod has the name of the mod, and all buildings of that mod have one color. `describeBuilding` then gives what the file says about it.

## Write a blueprint file

`writeBlueprint` makes the two files that the game reads.

```ts
const { sbp, sbpcfg } = writeBlueprint(blueprint, original); // the bytes of the .sbp file and of the .sbpcfg file
```

`original` is the content of the `.sbp` file that the blueprint comes from. Each building that is still in the blueprint then keeps all that the file says about it, also what this package does not know, such as the rules of a Smart Splitter. Its place, its recipe, its speed and its type (such as a faster belt) can change. Without `original`, all buildings are new.

A new building needs its `type`, `position` and `rotation`, and what is special about it: `recipeClass` and `clock`, `spline` for a belt or a pipe, `top`, `topTurn` and `holes` for a lift, and `wire` for a power line. A Smart Splitter has `rules`, and a freight platform has `reversed` if trains go through it the other way. `ends` says what is joined. `connectorsOf(type)` has the place, the direction and the name of each connector of a building, and `roundedSpline` makes a belt with round corners. `iconOf(type)` has the number of the icon of an item or a building, such as `Desc_IronPlate` or `Build_StreetLight`, for `icon` of a blueprint. `canWrite(type)` tells if this package knows how the game saves a building.

`src/blueprint/data/saved.json` has what the game saves for each building. `tools/saved.mjs` measures that in blueprints from the game, and in saves for what no blueprint there has. A railway, a signal, a switch and a platform are joined in `ends` too: `TrackConnection0` and `TrackConnection1` can each have more than one. The files are in the form of game version 1.1, which later versions read too. The tests compare them with files from the game, but no file that was made without an original has been opened in the game yet.

## Power without poles

`chainPower(blueprint)` gives the blueprint without its power poles. Its power lines go from building to building, which needs the research Upgraded Power Connectors in the game. Each group of buildings that shared poles becomes one line, with a free connection at both ends. It looks for the order where the fewest power lines go through a building.

## Group blueprints as in the game

The game keeps the categories of the build menu in the save file (`.sav`), and not in the files of the blueprints. `readCategories` finds them, also in a large save, because it opens only the part of the file that has them.

```ts
import { groupBlueprints, readCategories, readSaveInfo } from "satisfactory-engine/blueprint";

const { session, saved } = readSaveInfo(await save.slice(0, 1e6).arrayBuffer()); // the start of the file is enough
const categories = readCategories(await save.arrayBuffer());
const groups = groupBlueprints([{ name: "Iron Plate Constructor x4" }], categories);
```

## Put a factory together

A `Factory` holds buildings and other factories, and it can have any size. It never changes: `add`, `with`, `withSettings`, `withMarks` and `withTurnedLanes` give a new one.

```ts
import { Factory } from "satisfactory-engine/factory";

const rods = Factory.read("Iron Rods", sbp); // or Factory.fromBlueprint(blueprint)
const row = new Factory({ name: "Two Iron Rods" }).add({ id: "left", factory: rods, at: [-8, 0, 0] }).add({ id: "right", factory: rods, at: [16, 0, 0] }); // turns: 1 is a quarter turn

row.analysis.net; // { Desc_IronIngot: -90, Desc_IronRod: 90 } in a minute
row.analysis.power; // in MW
row.toFiles({ designer: "Mk.3" }); // the .sbp and .sbpcfg files, or a FitError with a list of what sticks out
```

Where an open belt or pipe of one part ends at the same place as one of another part, the two are joined. `flat` is the same factory without parts, where the id of a building is such as `left/` and its own id. `toBlueprint()` gives the plain data that all other functions take, such as `drawBlueprint`. Without a `designer`, it can have any size, but the game takes only what fits in a Blueprint Designer.

`analysis` has all results: `net`, `ports`, `flows`, `works`, `power`, `grids`, `notes`, `routes`, `lanes`, `clashes` and more. It works each out when you first ask for it.

`belts`, `pipes` and `power` are each a `Network`: nodes, and the connections between them. A node is a machine, or a part. You can also make a network of your own, and ask how many copies of each node a goal needs.

```ts
import { Network } from "satisfactory-engine/factory";

const network = new Network({
  nodes: [plates, frames].map((f) => ({ id: f.name, net: f.analysis.net })),
  links: [{ id: "a", from: plates.name, to: frames.name, item: "Desc_IronPlateReinforced" }],
});
const solution = network.solve({ stops: { [frames.name]: { goal: { item: "Desc_ModularFrame", rate: 10 } } } });
solution.copies(plates.name); // { copies: 4, speed: 0.93 }
solution.shortfalls; // the goals that a limit holds back
```

The next part has the functions behind these classes. Those that a class replaces still work.

## Plan with blueprints

`pieceOf` follows the belts and the pipes of a blueprint. It gives the free ends (`ports`), and what the blueprint needs and makes (`net`). A lane that goes on to the next copy has one port, not two. `slab` is the thickness of the floor that a person builds below a blueprint without foundations. `min` and `max` are the corners with all of that floor, and `tight` has those of the buildings alone. `solve` takes such pieces with the connections between them, and gives the copies, the flows and what must come from outside. A cap is the most of an item that some connections carry together, such as all that comes into a part of the factory. `least` of a stop or a cap is what it does in any case, also if nobody needs it. A mix says how several sources share one input, such as a quarter from one and the rest from the other. The last argument of `solve` has connections that carry only what the others can't bring, such as the inputs of a Priority Merger with a low priority. `stuck` of a stop names the items that stop it when they have no place to go: it does not grow for its byproduct if another stop can bring the rest.

```ts
import { copiesOf, pieceOf, solve } from "satisfactory-engine/plan";

const stops = [
  { id: "plates", piece: pieceOf(plates) },
  { id: "frames", piece: pieceOf(frames), goal: { item: "Desc_ModularFrame", rate: 10 } },
];
const { runs } = solve(stops, [{ id: "a", from: "plates", to: "frames", item: "Desc_IronPlateReinforced" }]);
copiesOf(runs.plates); // { copies: 4, speed: 0.93 }
copiesOf(runs.plates, { clock: 2 }); // { copies: 2, speed: 1.86 }
```

A goal with `most: true` makes as much as the limits of the other blueprints permit. If there is no limit, `full: 2` at a blueprint gives the goal the size where whole copies of that blueprint run at 200%.

`mostSpeed` says how far all machines of a blueprint can be overclocked, and `pieceShards` how many Power Shards that takes. If a `limit` holds a goal back, `shortfalls` says which one, and how much the goal needs.

`src/plan/data/recipes.json` has the recipes of game version 1.0. `tools/recipes.mjs` makes it from the data of [SatisfactoryTools](https://github.com/greeny/SatisfactoryTools).

`sinkPoints` says what an AWESOME Sink takes. A connection to a blueprint with a sink carries only what the other connections leave over.

`PHASES` has what the Space Elevator needs for each phase, and `minutesFor` says how long a phase takes at some rates.

`linkTo` makes a link to Composer that has a whole plan in it, and `planIn` reads it.

### Tell how a blueprint works

`numbersOf` gives all that a page can show about one blueprint: what it needs and makes, its power, what each belt and pipe carries, and what is wrong.

```ts
import { burning, numbersOf, rateText, withSettings } from "satisfactory-engine/plan";

const { piece, flows, power, notes } = numbersOf(blueprint);
piece.net; // { Desc_IronIngot: -30, Desc_IronPlate: 20 } in a minute
flows.get(belt.id); // { perMinute: 30, items: ["Desc_IronIngot"], most: 60 }
power; // { consumption: 4, maxConsumption: 4, production: 0 } in MW
notes; // ["1 machine gets too little Iron Rod, so it waits at times."]
describeBuilding(belt, blueprint, numbersOf(blueprint)); // then it also tells what the belt carries
```

`branches` tells what comes in and goes out at each side of a splitter, a merger, a pipeline junction, a container or a sink, and to which building that leads. `piece.works` has the same for each building: what it takes and makes, and its power. `platesOf` makes short texts of all this, with a place for each, for example for `model.label`: one for each machine, and one for each line of belts or pipes.

It uses the recipe, the clock speed and the Somersloops of each machine in the file. A machine that gets too few parts from the others waits, and one whose product has no place to go stops at times. Then the rates and the power are lower, and `power.most` is what the blueprint can need at once. Pumps and lights count too. A blueprint file does not say what a generator burns, thus its power counts, but its fuel does not until a person chooses one.

`withSettings` gives the blueprint with other settings, for example those that a person tries on a page. The file does not change.

```ts
const settings = new Map([
  [smelter.id, { clock: 1.5, somersloops: 1 }],
  [generator.id, { recipe: burning("GeneratorCoal", "Desc_Coal") }],
]);
numbersOf(withSettings(blueprint, settings));
```

`ratesOf` gives what one recipe takes and makes in a minute, and `rateText` writes a rate, such as 30/min. `recipesOf` lists the recipes of a machine, and the fuels of a generator. `somersloopSlots` is the number of Somersloops that fit in it, and `shardsFor` the Power Shards for a clock speed.

### Stack the copies

`Stack` places the copies of a blueprint in rows, columns and floors. Rows go along x, the next row is along z, and the columns follow from the number of copies. `feeds` has the belts and the pipes that take the items to all rows and floors, and `branches` draws them. A belt goes along the rows, up at the end of them, and back along the rows of the next floor. Each lift has a place of its own, and belts part only on level ground, because a splitter fits there.

```ts
import { branches } from "satisfactory-engine/model";
import { Stack, markFor } from "satisfactory-engine/plan";

const stack = new Stack(pieceOf(plates), { copies: 12, rows: 2, floors: 3 }); // stack.columns is 2
for (let i = 0; i < 12; i++) stack.toWorld([0, 0, 0], stack.spot(i)); // where the corner of each copy goes
for (const feed of stack.feeds) branches(model, model.root, { ...feed, style: (share) => ({ mark: markFor(240 * share), moving: true }) });
```

`gate(port)` is the place where a belt from outside joins the stack. If one belt cannot carry everything, give `most` the number of copies that one can serve, for each opening. Then the stack has as many belts as it needs there, each for some of the rows and floors, and `gates(port)` has all of them. A pipe does not have to go around the blueprints. `throughOf(blueprint)` finds where each pipe can go straight on to the next row and up to the next floor. Give a port what it found as `through`, and the stack joins the copies there.

Then the fluid can go another way in some copies than in the blueprint alone. `pipeRuns` finds the direction in each pipe from `stack.taps(port, copy)`, and `runs` of `drawCopy` draws it.

`joins(lanes)` has the belts and the pipes from one copy of a row to the next, each with the number of copies behind it. `carries(port, copy)` is that number for a lane inside a copy. In a long row, the copies near the opening need a faster belt than their file has: `upgraded` gives a blueprint with these.

```ts
const lanes = lanesOf(blueprint, stack.piece.ports);
for (const { path, copies } of stack.joins(lanes)) beltLine(model, model.root, path, { mark: markFor(30 * copies), moving: true });
const marks = lanes.flatMap(({ port, lines }) => [...lines].map((id): [string, number] => [id, markFor(30 * stack.carries(port, 0))]));
drawBlueprint(model, upgraded(blueprint, new Map(marks))); // the first copy
```

`canHaveRows` says if a blueprint has an opening at the side of the next row.

`wiringSteps(stack)` says how to build the lines in front of the blueprints in the game, and `wiringOf(feed, stack.floorHeight)` what one of them needs.

### Find what nobody can build

`clashes` finds belts, lifts, splitters and pipes that stand in each other. The checks of the apps use it.

```ts
import { clashes, linesIn } from "satisfactory-engine/plan";

clashes(linesIn(blueprint.buildings)); // [{ what: "lifts", at: [3, 2, 6] }]
```

## Draw your own model

In `build`, add parts to `model.root`. Each function takes the group first, and then its options:

```ts
import { MATERIALS, box, machine, powerPole, type Model } from "satisfactory-engine/model";

function build({ root }: Model) {
  box(root, { size: [32, 1, 32], at: [16, 0.5, 16], material: MATERIALS.slab, edges: true });
  machine(root, { kind: "constructor", at: [8, 1, 16], width: 8, length: 10, height: 8.5 });
  powerPole(root, { at: [16, 1, 16], height: 7 });
}
```

The buildings that are not machines are in `src/model/parts.ts`, and the basic shapes are in `src/model/shapes.ts`. All sizes are in meters, and y is up. A size is width (x), height (y) and length (z).

`splitter`, `smartSplitter`, `programmableSplitter`, `merger` and `priorityMerger` draw these buildings of the game, each with its own inputs and outputs. The settings are per side, for example `smartSplitter(group, { left: "item", right: "overflow" })`. What you leave out is as in a new building.

Below them is `beltJoint`, which draws a body with any `ports` and does not check them. It is for code that finds the ports from belts: `portsAt` does that, and `merges` says if it is a merger.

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
