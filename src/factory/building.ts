// A building of the game, with all that is known about it. A Machine is a building with a recipe and a clock speed.
import * as THREE from "three";
import { kindOf, type BuildingType, type Layer } from "../blueprint/catalog.js";
import { connectorsOf } from "../blueprint/connectors.js";
import { drawBuilding } from "../blueprint/draw.js";
import { placed, type BuildingData, type Quat } from "../blueprint/read.js";
import { textOf } from "../blueprint/texts.js";
import { machineTip } from "../model/machines.js";
import { Model, type Vec3 } from "../model/index.js";
import { isOutAt, recipeOf } from "../plan/joined.js";
import {
  LEAST_CLOCK,
  MOST_CLOCK,
  RECIPES,
  boostOf,
  generatorPower,
  isFluid,
  isGenerator,
  isMachine,
  powerOf,
  ratesOf,
  recipesOf,
  shardsFor,
  somersloopSlots,
  type MachineType,
} from "../plan/recipes.js";

/** A place where a belt or a pipe joins a building. */
export interface BuildingPort {
  /** The name in the game, as in `ends`. */
  name: string;
  /** If things come out of it. A pipe of a junction or a buffer can go both ways, and then it is not set. */
  out?: boolean;
  pipe: boolean;
  /** The place in the factory. */
  at: Vec3;
  /** The direction out of the building. */
  way: Vec3;
  /** What the recipe of a machine can bring through it. An empty list is anything, or that no recipe is set. */
  items: string[];
}

/** Where a building stands, and what is special about it. */
export interface BuildingOptions extends Partial<Omit<BuildingData, "type" | "position" | "mod" | "recipe" | "clock" | "boost">> {
  /** Without it, it gets one of its own. */
  id?: string;
  /** The middle of its bottom. The origin of a small part, such as a splitter, is its middle. */
  at?: Vec3;
  /** Quarter turns, as in the models. For another direction, there is `rotation`. */
  turns?: number;
}
export interface MachineOptions extends BuildingOptions {
  /** The key of the recipe in RECIPES. For a generator, it is what it burns. It must be one of `recipes`. */
  recipe?: string;
  /** The clock speed: 1 is 100%. It goes from 1% to 250%, as in the game. */
  clock?: number;
  somersloops?: number;
}

const hasSettings = ({ type, mod }: Pick<BuildingData, "type" | "mod">) => !mod && (isMachine(type) || isGenerator(type));
const quarter = (turns: number): Quat => [0, Math.sin((turns * Math.PI) / 4), 0, Math.cos((turns * Math.PI) / 4)];
let made = 0;

/** The values that are set. Thus a building does not have a list of names without a value. */
const given = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

/**
 * One building of the game, such as a power pole, a splitter or a wall. type is its class in the game, without Build_ and _C.
 * Its values are those of the file (BuildingData), and the rest comes from what the game says about its type.
 */
export class Building implements BuildingData {
  declare id: string;
  declare type: string;
  declare classPath?: string;
  declare mod?: string;
  declare settings?: BuildingData["settings"];
  declare position: Vec3;
  declare rotation: Quat;
  declare scale: Vec3;
  declare path?: Vec3[];
  declare spline?: BuildingData["spline"];
  declare top?: Vec3;
  declare topTurn?: Quat;
  declare holes?: BuildingData["holes"];
  declare length?: number;
  declare stops?: BuildingData["stops"];
  declare wire?: BuildingData["wire"];
  declare line?: BuildingData["line"];
  declare paint?: string;
  declare recipe?: string;
  declare clock?: number;
  declare boost?: number;
  declare rules?: BuildingData["rules"];
  declare priorities?: number[];
  declare reversed?: boolean;
  declare ends?: BuildingData["ends"];

  constructor(type: BuildingType | (string & {}), { id = `${type} ${++made}`, at = [0, 0, 0], turns = 0, rotation = quarter(turns), ...more }: BuildingOptions = {}) {
    if (new.target === Building && hasSettings({ type })) throw new Error(`${kindOf(type).name} has a recipe or a clock speed. Make it with new Machine("${type}").`);
    Object.assign(this, { id, type, position: at, rotation, scale: [1, 1, 1] }, given(more));
  }

  /** The building with the values of a file. It is a Machine if it can have a recipe. */
  static from(data: BuildingData): Building {
    if (data instanceof Building) return data;
    return Object.assign(Object.create(hasSettings(data) ? Machine.prototype : Building.prototype), data);
  }

  /** The name in the game. */
  get name(): string {
    return kindOf(this.type).name;
  }
  /** The text of the game about it. A building of a mod has none. */
  get description(): string | undefined {
    return textOf(this)?.text;
  }
  get layer(): Layer {
    return kindOf(this.type).layer;
  }
  /** Its size before it is turned, in meters: width is along x, and depth is along z. */
  get size(): { width: number; depth: number; height: number } {
    const { shape: s } = kindOf(this.type);
    if (s.is === "machine" || s.is === "box" || s.is === "floor") return { width: s.w, depth: s.l, height: s.h };
    const { min, max } = this.box,
      [width, height, depth] = max.sub(min).toArray();
    return { width, depth, height };
  }
  /** The middle of its top, or the place on a machine where its plate points to. A label looks good there. */
  get tip(): Vec3 {
    const { shape: s } = kindOf(this.type);
    if (s.is === "machine") return placed(this, machineTip({ kind: s.kind, at: [0, 0, 0], width: s.w, length: s.l, height: s.h }));
    const { min, max } = this.box;
    return placed(this, [(min.x + max.x) / 2, max.y, (min.z + max.z) / 2]);
  }
  /** The space that its model takes, as the building sees it. */
  private get box(): THREE.Box3 {
    const { type, path, top, length } = this,
      model = new Model(undefined as never);
    return new THREE.Box3().setFromObject(drawBuilding(model, model.root, { id: "", type, path, top, length, position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }));
  }
  /** The places where belts and pipes join it, measured in blueprints that the game saved. */
  get ports(): BuildingPort[] {
    const { needs, makes } = this.items;
    return connectorsOf(this.type).map(({ name, pipe, at, way }) => {
      // The names of the others, such as Connection0 of a junction, do not tell it. A machine always knows: its other openings take something.
      const out = this instanceof Machine || /input|output|^ConveyorAny/i.test(name) ? isOutAt(this, name) : undefined;
      return {
        name,
        ...(out !== undefined && { out }),
        pipe,
        at: placed(this, at),
        way: placed({ position: [0, 0, 0], rotation: this.rotation }, way),
        items: (out ? makes : needs).filter((item) => isFluid(item) === pipe),
      };
    });
  }
  /** What goes in and out. Only a machine has it. */
  protected get items(): { needs: string[]; makes: string[] } {
    return { needs: [], makes: [] };
  }

  /** Draw it in a model, or in one group of the model. It gives the new group. */
  draw(model: Model, { group = model.root }: { group?: THREE.Object3D } = {}): THREE.Group {
    return drawBuilding(model, group, this);
  }
}

/** A machine, a miner, a pump or a generator: a building with a recipe and a clock speed. */
export class Machine extends Building {
  declare type: MachineType;

  constructor(type: MachineType, { recipe, clock, somersloops, ...options }: MachineOptions = {}) {
    super(type, options);
    if (!hasSettings({ type })) throw new Error(`${this.name} has no recipe and no clock speed. Make it with new Building("${type}").`);
    if (recipe !== undefined && !this.recipes.includes(recipe)) throw new Error(`${this.name} has no recipe ${RECIPES[recipe]?.name ?? recipe}.`);
    if (clock !== undefined && !(clock >= LEAST_CLOCK && clock <= MOST_CLOCK)) throw new RangeError(`The clock speed must be from ${LEAST_CLOCK * 100}% to ${MOST_CLOCK * 100}%.`);
    if (somersloops !== undefined && !(Number.isInteger(somersloops) && somersloops >= 0 && somersloops <= this.somersloopSlots))
      throw new RangeError(`${this.name} has room for ${this.somersloopSlots} Somersloops.`);
    Object.assign(this, given({ recipe, clock, boost: somersloops === undefined ? undefined : boostOf(type, somersloops) }));
  }

  /** What it can be set to: the keys in RECIPES, by name, with the alternate ones last. */
  get recipes(): string[] {
    return recipesOf(this.type);
  }
  /** What it takes and makes in a minute, at its clock speed and with its Somersloops. Without a recipe, both lists are empty. */
  get rates(): { in: [item: string, perMinute: number][]; out: [item: string, perMinute: number][] } {
    const recipe = this.set;
    return recipe ? ratesOf(recipe, this.clock, this.boost) : { in: [], out: [] };
  }
  /** The power that it needs in MW, at its clock speed and with its Somersloops. Without a recipe, it needs none. */
  get consumption(): number {
    return this.set ? powerOf(this.set, this.clock, this.boost) : 0;
  }
  /** The power that a generator makes in MW. */
  get production(): number {
    return this.set ? generatorPower(this.type, this.clock) : 0;
  }
  /** The Power Shards that its clock speed needs. */
  get powerShards(): number {
    return shardsFor(this.clock ?? 1);
  }
  /** The Somersloops in it. */
  get somersloops(): number {
    return Math.round(((this.boost ?? 1) - 1) * this.somersloopSlots);
  }
  /** How many Somersloops fit in it. */
  get somersloopSlots(): number {
    return somersloopSlots(this.type);
  }
  /** Its recipe. A pump has no choice, thus a file does not say it. */
  private get set() {
    return RECIPES[recipeOf(this) ?? ""];
  }
  protected override get items() {
    return { needs: this.set?.in.map(([item]) => item) ?? [], makes: this.set?.out.map(([item]) => item) ?? [] };
  }
}
