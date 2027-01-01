# Satisfactory Engine

Build [Satisfactory](https://www.satisfactorygame.com) factories in code, and see them in your browser.

![A Miner feeds two Smelters, and these feed a factory that makes Reinforced Iron Plates. Labels show what each machine and belt carries.](docs/pictures/factory.png)

Give it a blueprint from your game and it draws it in 3D, tells you what it makes, how much power it takes, and which machine is holding up the rest. Or start from nothing: put down a Smelter and a Constructor, join them with a belt, and save the result as a blueprint file.

It knows the game's buildings, items and recipes, so you don't have to. It is a TypeScript library, it draws with [three.js](https://threejs.org), and everything happens in the browser. There is no server, and nobody's files leave their computer.

|                                  ![Two floors of Constructors, joined by belts and a lift](docs/pictures/stack.png)                                   |                ![A Smelter and a Constructor with a belt between them](docs/pictures/belt.png)                |
| :---------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: |
| Ask for eight copies of a factory on two floors, and it works out the [belts between them](https://nixpulvis.com/satisfactory-engine/api.html#stack). | Name two machines, and the [belt finds its own way](https://nixpulvis.com/satisfactory-engine/api.html#join). |

**[See everything that it can do on the API page](https://nixpulvis.com/satisfactory-engine/api.html)**, with live examples and the code of each. You can also [open your own blueprints in the demo](https://nixpulvis.com/satisfactory-engine/).

Two sites are built with it: [Satisfactory Composer](https://nixpulvis.com/satisfactory-composer/), which plans whole factories from your blueprints, and a [guide to the game](https://nixpulvis.com/satisfactory-guide/) with a 3D model of each blueprint.

## Install

The package is not on npm. Install it from GitHub, together with three.js:

```sh
npm install github:nixpulvis/satisfactory-engine three
npm install --save-dev @types/three # for TypeScript
```

The API still changes often. Your `package-lock.json` keeps the commit that you installed, so nothing changes until you update.

## Use it

This makes Iron Rods from Iron Ore, and shows the factory in an element of your page:

```ts
import { Belt, Factory, Machine } from "satisfactory-engine/factory";
import { Viewer } from "satisfactory-engine/model";
import { Recipe } from "satisfactory-engine/plan";
import "satisfactory-engine/viewer.css";

const smelter = new Machine("SmelterMk1", { recipe: Recipe.of("Recipe_IngotIron") });
const constructor = new Machine("ConstructorMk1", { at: [12, 0, 24], recipe: Recipe.of("Recipe_IronRod"), clock: 2 });
const belt = new Belt(smelter, constructor);
const factory = new Factory({ name: "Iron Rods", buildings: [smelter, constructor, belt] });

for (const [item, rate] of factory.analysis.net) console.log(item.name, item.rateText(rate)); // Iron Ore -30/min, Iron Rod 30/min

// The element needs a width and a height.
const viewer = new Viewer(document.querySelector<HTMLElement>("#view")!);
viewer.show({
  key: factory.name,
  label: "A Smelter and a Constructor",
  build: (model) => factory.draw(model),
  camera: () => ({ az: -2.45, el: 0.5, dist: 60, cx: 6, cz: 12 }),
  height: () => 4,
});
```

To start from a file of the game instead, use `Factory.readBlueprint(name, await file.arrayBuffer())`. `factory.writeBlueprint()` goes the other way. It makes the `.sbp` and `.sbpcfg` files for the game. The tests compare them with files that the game saved, but nobody has opened one that was made from nothing in the game yet.

| Import                           | What is in it                                                                 |
| -------------------------------- | ----------------------------------------------------------------------------- |
| `satisfactory-engine/factory`    | Factories and all that you build in them, and how it looks. Start here.       |
| `satisfactory-engine/plan`       | The items, the recipes and the phases of the Space Elevator.                  |
| `satisfactory-engine/model`      | The 3D viewer, and the shapes to draw your own things in it.                  |
| `satisfactory-engine/blueprint`  | Only the files of the game: errors, and the blueprint categories from a save. |
| `satisfactory-engine/viewer.css` | The styles of the viewer.                                                     |
| `satisfactory-engine/theme.css`  | The colors and buttons that our own sites share. You don't need it.           |

## Work on it

You need Node.js 22 or later.

```sh
npm install
npx playwright install chromium # once, for the tests
npm run dev                     # the demo and the API page, on your computer
npm test
```

`npm test` reads real blueprints from the game, runs every example of the API page in a browser, and compiles the code above. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest, such as how to add a building or an example.

Something missing or wrong? [Open an issue](https://github.com/nixpulvis/satisfactory-engine/issues).

## License

MIT, see [LICENSE](LICENSE). [LICENSES.txt](LICENSES.txt) has the licenses of the works that this package uses. Satisfactory is a game of Coffee Stain Studios, and this project is not connected to them.
