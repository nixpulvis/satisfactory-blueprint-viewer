// What a person wants to build: factories at their places, the connections between them, and how much to make. A file and a link can have all of it.
import type { Vec3 } from "../model/index.js";
import { Item } from "../items/item.js";
import { Factory } from "./factory.js";
import { Network } from "./network.js";

/** A factory in a plan. */
export interface PlanPlace {
  id: string;
  /** What stands there. The source of a factory with a file in the plan is "file:" and its name. All others belong to the app, such as an example that it has. */
  source: string;
  /** The middle of its first copy on the ground, and its height, in meters. */
  at: Vec3;
  /** Quarter turns, from 0 to 3. */
  turns: number;
  /** What must be left of an item in a minute, after the connections took their part. most is as much as the limits permit. */
  output?: { item: Item; rate: number; most?: boolean };
  /** The most copies. */
  limit?: number;
  /** The highest clock speed: 1 is 100%. */
  clock?: number;
}
/** A connection in a plan. */
export interface PlanLink {
  id: string;
  from: string;
  /** The id of the output. It is empty if nobody chose one. */
  fromPort: string;
  to: string;
  toPort: string;
  item: Item;
}
/** The two files of a blueprint as a plan has them: with the name, and as text in base64, because a plan is a JSON file. `BlueprintFiles` has their bytes. */
export interface PlanFile {
  name: string;
  /** The content of the .sbp file. */
  sbp: string;
  /** The content of the .sbpcfg file. A blueprint without it has no description and no icon. */
  sbpcfg?: string;
}
/**
 * The contents of a plan, as plain data. An app can add its own fields to the plan, its places and its connections, and a `Plan` keeps them. In a file, the
 * key of an item represents it, such as `Desc_IronPlate`.
 */
export interface PlanData {
  places: PlanPlace[];
  links: PlanLink[];
  /** The blueprints that are not part of the app. */
  files?: PlanFile[];
}
/** What `new Plan` takes. */
export interface PlanOptions<Data extends PlanData> {
  name?: string;
  data?: Data;
}
/** Where `plan.add` puts a factory, and how much of it to build. */
export type PlaceInPlan = Partial<Omit<PlanPlace, "id" | "source">>;

/** The error for a text or a link that is not a plan, or that is not complete. */
export class PlanError extends Error {
  override name = "PlanError";
}

/** The number is the version of the format. */
const START = "#plan2=",
  /** A small link must not fill the memory. */
  MOST = 50e6,
  LONGEST_NAME = 60,
  OWN = "file:";

const toText = (bytes: ArrayBuffer | Uint8Array) => {
    let s = "";
    for (const c of new Uint8Array(bytes)) s += String.fromCharCode(c);
    return btoa(s);
  },
  toBytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
  isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

async function through(bytes: Uint8Array<ArrayBuffer>, by: CompressionStream | DecompressionStream) {
  const reader = new Blob([bytes]).stream().pipeThrough(by).getReader(),
    parts: BlobPart[] = [];
  let size = 0;
  for (let q; !(q = await reader.read()).done;) {
    parts.push(q.value);
    if ((size += q.value.length) > MOST) throw new PlanError("The plan is too large.");
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
/** What is in a file has the keys of the items. */
const asItem = (v: unknown) => (isRecord(v) && typeof v.item === "string" && v.item ? { ...v, item: Item.of(v.item) } : v),
  withItem = (key: string) => (v: unknown) => (isRecord(v) && key in v ? { ...v, [key]: asItem(v[key]) } : v);
const newId = (start: string, used: { id: string }[]) => {
  let n = used.length + 1;
  while (used.some((u) => u.id === start + n)) n++;
  return start + n;
};

/**
 * A design for what a person wants to build: factories at their places, the connections between them, and how much to make. Save a plan as a file with `write`
 * and load it with `read`. To share a plan as a link, use `linkTo` and `fromLink`.
 */
export class Plan<Data extends PlanData = PlanData> {
  name: string;
  /** All of it, as an app can change it. */
  readonly data: Data;
  /** The factories by the source of their places. Those with a file in the plan come by themselves, and an app adds its own. */
  readonly factories = new Map<string, Factory>();

  constructor({ name = "Plan", data = { places: [], links: [] } as PlanData as Data }: PlanOptions<Data> = {}) {
    this.name = name;
    this.data = data;
  }

  get places(): Data["places"] {
    return this.data.places;
  }
  get links(): Data["links"] {
    return this.data.links;
  }

  /** Add a factory, or something that the app knows by its source. A factory also brings its file, thus a plan can have only one with each name. */
  add(what: Factory | string, { at = [0, 0, 0], turns = 0, output, limit, clock }: PlaceInPlan = {}): Data["places"][number] {
    const place: PlanPlace = {
      ...{ id: newId("p", this.places), source: typeof what === "string" ? what : this.bring(what), at: [...at], turns: ((turns % 4) + 4) % 4 },
      ...(output && { output }),
      ...(limit !== undefined && { limit }),
      ...(clock !== undefined && { clock }),
    };
    this.places.push(place);
    return place;
  }
  /** Put the file of a factory in the plan. */
  private bring(factory: Factory): string {
    const { name } = factory,
      source = OWN + name;
    if (!name) throw new Error("A factory needs a name to be in a plan.");
    if (this.factories.get(source) === factory) return source;
    if (this.factories.has(source) || this.data.files?.some((f) => f.name === name)) throw new Error(`The plan has another factory with the name ${name}.`);
    const { sbp, sbpcfg } = factory.writeBlueprint();
    (this.data.files ??= []).push(Plan.packBlueprint(name, sbp, sbpcfg));
    this.factories.set(source, factory);
    return source;
  }
  /** The factory at a place. It is undefined if the plan has only its source. */
  factoryAt({ source }: PlanPlace): Factory | undefined {
    const known = this.factories.get(source);
    if (known) return known;
    const file = source.startsWith(OWN) && this.data.files?.find((f) => OWN + f.name === source);
    if (!file) return undefined;
    const factory = Plan.readBlueprint(file);
    this.factories.set(source, factory);
    return factory;
  }

  /** The files of a blueprint as a plan has them: the .sbp file, and the .sbpcfg file if there is one. */
  static packBlueprint(name: string, sbp: ArrayBuffer | Uint8Array, sbpcfg?: ArrayBuffer | Uint8Array): PlanFile {
    return { name, sbp: toText(sbp), ...(sbpcfg && { sbpcfg: toText(sbpcfg) }) };
  }
  /** The factory in the files of a blueprint that a plan has. It throws an error for a damaged file, as `Factory.readBlueprint` does. */
  static readBlueprint({ name, sbp, sbpcfg }: PlanFile): Factory {
    return Factory.readBlueprint(name, toBytes(sbp).buffer, sbpcfg ? toBytes(sbpcfg).buffer : undefined);
  }

  /** Connect two places. Without an item, it is the one that the first makes and the second needs. */
  connect(from: PlanPlace, to: PlanPlace, item: Item = this.between(from, to)): Data["links"][number] {
    for (const { id } of [from, to]) if (!this.places.some((p) => p.id === id)) throw new Error(`The plan has no place ${id}.`);
    const link: PlanLink = { id: newId("l", this.links), from: from.id, fromPort: "", to: to.id, toPort: "", item };
    this.links.push(link);
    return link;
  }
  private between(from: PlanPlace, to: PlanPlace): Item {
    const [a, b] = [from, to].map((p) => this.knownAt(p)),
      needs = b.analysis.net,
      items = [...a.analysis.net].flatMap(([item, rate]) => (rate > 0 && (needs.get(item) ?? 0) < 0 ? [item] : []));
    if (items.length !== 1) throw new Error(items.length ? `Say which item goes there: ${items.map((i) => i.name).join(", ")}.` : `${a.name} makes nothing that ${b.name} needs.`);
    return items[0];
  }
  private knownAt(place: PlanPlace): Factory {
    const factory = this.factoryAt(place);
    if (!factory) throw new Error(`The plan has no factory for ${place.source}. Put it in factories.`);
    return factory;
  }

  /** The factories and their connections, without the outputs and the limits. */
  get network(): Network {
    return new Network({
      nodes: this.places.map((p) => ({ id: p.id, factory: this.knownAt(p) })),
      links: this.links,
    });
  }
  /** The text of a file with the plan. Without its files, it has the blueprints only by their names. */
  write({ files = true }: { files?: boolean } = {}): string {
    const { files: own, ...rest } = this.data;
    return JSON.stringify({ composer: 1, name: this.name, ...rest, ...(files && own && { files: own }) });
  }
  /**
   * Read the text of a file. It throws a PlanError if that is not a plan. It does not look at each value: somebody can have changed the text by hand, and only
   * the app knows all that is in its plans. The items of the connections and the outputs are an Item, and what else an app has in a plan is as it is in the file.
   */
  static read<Data extends PlanData = PlanData>(text: string): Plan<Data> {
    let all: unknown;
    try {
      all = JSON.parse(text);
    } catch (cause) {
      throw new PlanError("This is not a plan.", { cause });
    }
    if (!isRecord(all) || all.composer !== 1 || !Array.isArray(all.places) || !Array.isArray(all.links)) throw new PlanError("This is not a plan.");
    const { composer, name, ...rest } = all,
      data = { ...rest, places: all.places.map(withItem("output")), links: all.links.map(asItem) };
    return new Plan({ ...(typeof name === "string" && name && { name: name.slice(0, LONGEST_NAME) }), data: data as unknown as Data });
  }

  /** A link that has the whole plan in it, after the #, which a browser never sends to a server. page is the address of the app, such as Composer. */
  async linkTo(page: string, options?: { files?: boolean }): Promise<string> {
    const packed = await through(new TextEncoder().encode(this.write(options)), new CompressionStream("deflate-raw"));
    return page.split("#")[0] + START + toText(packed).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  }
  /** If an address has a plan in it. */
  static isLink(url: string): boolean {
    return /#plan\d*=/.test(url);
  }
  /** The plan in a link. It throws a PlanError if a part of the link is gone. */
  static async fromLink<Data extends PlanData = PlanData>(url: string): Promise<Plan<Data>> {
    const [, packed] = url.split(START);
    if (packed === undefined) throw new PlanError(Plan.isLink(url) ? "This link is from another version." : "This link has no plan.");
    let text: string;
    try {
      text = new TextDecoder().decode(await through(toBytes(packed.replaceAll("-", "+").replaceAll("_", "/")), new DecompressionStream("deflate-raw")));
    } catch (cause) {
      throw cause instanceof PlanError ? cause : new PlanError("A part of this link is gone.", { cause });
    }
    return Plan.read<Data>(text);
  }
}
