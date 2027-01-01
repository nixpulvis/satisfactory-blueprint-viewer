// The demo page of the engine. It starts with an example that connects two blueprints and a machine. It also reads the files of a person in the
// browser, draws them, and lists what is in them.
import "../src/model/viewer.css";
import { BlueprintError, fromDrop, fromInput, type Added } from "../src/blueprint/index.js";
import { LAYERS, kindOf, type About, type Drawn, type Layer, type Rate } from "../src/factory/index.js";
import { Building, Extractor, Generator, Machine, Factory } from "../src/factory/index.js";
import { Item, number, type Purity, type Recipe, type Setting } from "../src/plan/index.js";
import { MATERIALS, Viewer, cssColor, modColor, type Model, type PointerAt } from "../src/model/index.js";
import blueprints from "virtual:blueprints";
import { add, lonely, sessions, type OpenedFile, type Session } from "./collection.js";
import { END, FEED, STEPS, example } from "./example.js";

const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
/** An element with a text or other elements in it. The texts of a file never become markup. */
function el(tag: string, content: string | (string | Node)[], attributes: Record<string, string> = {}) {
  const e = document.createElement(tag);
  typeof content === "string" ? (e.textContent = content) : e.append(...content);
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  return e;
}
const rows = (list: [string | Node, string][]) =>
  el(
    "ul",
    list.map(([a, b]) => el("li", [el("span", [a]), el("span", b)])),
  );
const count = (n: number) => n.toLocaleString("en-US");
const megawatts = (n: number) => `${number(n)} MW`;

// The viewer empties its box if the browser has no 3D graphics.
const tip = $("tip");
const viewer = new Viewer($("view"), { controls: $("panel"), wheel: "always", onHover: hover, onClick: click });
let model: Model | undefined, drawn: Drawn<Building> | undefined, pointed: Building | undefined, chosen: Building | undefined;
/** The factory of the file, and the same with the settings that the person tries. The model has the buildings of the file. */
let original: Factory | undefined, shown: Factory | undefined;
const settings = new Map<string, Setting>();
/** If the example shows, and not a file. */
let inExample = false;
/** A building of the model as it is now. */
const now = (b: Building) => shown!.flat.buildings.find((o) => o.id === b.id)!;

/** A small square in the color that a building of a mod has in the model. */
const swatch = (color: string) => {
  const e = el("i", "", { class: "swatch" });
  e.style.background = color;
  return e;
};

/** A name. The mark of a belt or a lift has the color that it has in the guide. */
function title(name: string): (string | Node)[] {
  const [, what, mark] = /^(Conveyor (?:Belt|Lift) )Mk\.(\d)$/.exec(name) ?? [];
  return mark ? [what, el("span", `Mk.${mark}`, { class: `mk mk${Math.min(+mark, 4)}` })] : [name];
}

/** A rate. If the machine waits at times, also the one at its full speed. */
const rateOf = (rate: Rate) => (rate.full === undefined ? "" : `${number(rate.perMinute)} of `) + rate.item.rateText(rate.full ?? rate.perMinute);
/** What goes in and out of a machine, without a side that is empty. */
const sides = (b: Building, { in: needs, out }: { in: Rate[]; out: Rate[] }) =>
  ([["Input", needs], ["Output", out]] as [string, Rate[]][]).filter(([, list]) => list.length); // prettier-ignore

type Branch = About["branches"][number];
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
/** What goes through a branch. */
const what = ({ rate, items }: Branch) => [rate ?? (items ? "" : "Not known"), items].filter(Boolean).join(" ");
/** If the branches with a side are the ones that go out, as on a splitter. */
const sided = ({ branches }: About) => branches.find((o) => o.side)?.out;

/** The name of what the mouse is on, beside the mouse. */
function hover(at: PointerAt | undefined) {
  const b = at && drawn?.pick(at.ray);
  if (b !== pointed) {
    pointed = b;
    drawn?.mark("hover", b === chosen ? undefined : b);
    viewer.refresh();
    if (b) {
      const about = shown!.analysis.describe(now(b)),
        // What it does, in a few short lines. Without that, what it is.
        does = [
          ...(about.recipe ? sides(b, about.recipe).map(([name, list]) => `${name} ${list.map((r) => `${rateOf(r)} ${r.item.name}`).join(", ")}`) : []),
          ...about.branches.map((o) => `${capital(o.side && sided(about) === o.out ? o.side : o.out ? "output" : "input")}: ${what(o)}`),
          ...about.numbers.map(([name, value]) => (name === "Carries" ? value : `${name}: ${value}`)),
        ],
        more = does.length ? does : [about.recipe?.name ?? (about.mod ? `From the mod ${about.mod}` : about.color ? "Not known to this viewer" : "")].filter(Boolean);
      tip.replaceChildren(el("b", [...(about.color ? [swatch(about.color)] : []), ...title(about.name)]), ...more.map((line) => el("span", line)));
    }
  }
  tip.hidden = !b;
  if (!at || !b) return;
  // It stays in the picture, and never lies below the mouse.
  const { clientWidth: w } = $("view"),
    left = at.x + 16 + tip.offsetWidth > w ? at.x - 12 - tip.offsetWidth : at.x + 16;
  tip.style.transform = `translate(${Math.max(4, left)}px, ${at.y > tip.offsetHeight + 16 ? at.y - tip.offsetHeight - 8 : at.y + 20}px)`;
}

function click(at: PointerAt) {
  const b = drawn?.pick(at.ray);
  choose(b === chosen ? undefined : b);
}

/** Show the details of a building above the list, or close them. */
function choose(b: Building | undefined) {
  chosen = b;
  drawn?.mark("chosen", b);
  drawn?.mark("hover");
  viewer.refresh();
  details();
  if (!b) return;
  $("part").parentElement!.scrollTop = 0;
  // On a narrow screen the details are below the model.
  if (matchMedia("(max-width: 900px)").matches) $("part").scrollIntoView({ block: "nearest" });
}

function details() {
  $("part").hidden = !chosen;
  if (!chosen) return $("part").replaceChildren();
  const b = now(chosen),
    about = shown!.analysis.describe(b),
    close = el("button", "Close", { class: "close" }),
    link = (text: string, href: string) => el("p", [el("a", text, { href, target: "_blank", rel: "noopener" })]),
    parts: Node[] = [el("div", [el("h2", [...(about.color ? [swatch(about.color)] : []), ...title(about.name)]), close], { class: "part-top" })];
  close.onclick = () => choose(undefined);
  if (about.mod) parts.push(el("p", `This is from the mod ${about.mod}. The viewer shows what the file says about it.`));
  else if (about.color) parts.push(el("p", "This viewer does not know this building. It can be from a newer version of the game."));
  // First what it does now, then what a person can set, and what it is.
  if (about.recipe && !(b instanceof Machine)) parts.push(el("h3", `Recipe: ${about.recipe.name}`));
  for (const [name, list] of about.recipe ? sides(b, about.recipe) : []) parts.push(el("h4", name), rows(list.map((r): [string, string] => [r.item.name, rateOf(r)])));
  for (const out of [false, true]) {
    const list = about.branches.filter((o) => o.out === out);
    if (list.length) parts.push(el("h4", out ? "Output" : "Input"), rows(list.map((o): [Node, string] => [wayOf(o), what(o)]))); // prettier-ignore
  }
  if (about.numbers.length) parts.push(el("div", [rows(about.numbers)], { class: "now" }));
  if (chosen instanceof Machine && b instanceof Machine) parts.push(el("h3", "Settings"), ...controls(chosen, b));
  parts.push(el("h3", "Details"), rows([...about.facts, ["In this factory", count(about.count)]]));
  if (about.description) parts.push(el("p", about.description, { class: "text" }));
  if (about.guess) parts.push(el("p", about.color ? "Its size and shape in the model are a guess." : "Its shape or its direction in the model is a guess.", { class: "note" }));
  if (about.mod) parts.push(link("Look for this mod on ficsit.app", "https://ficsit.app/mod/" + encodeURIComponent(about.mod)));
  else if (!about.color) parts.push(link("Look it up in the wiki", "https://satisfactory.wiki.gg/index.php?search=" + encodeURIComponent(about.name)));
  $("part").replaceChildren(...parts);
}

/** Where a branch is and where it leads. A click opens the building there. */
function wayOf({ out, side, to }: Branch) {
  const name = el("button", to?.name ?? "", { class: "open" });
  name.onclick = () => choose(original!.flat.buildings.find((o) => o.id === to!.id));
  const start = side ? `${capital(side)}, ${out ? "to" : "from"} ` : out ? "To " : "From ";
  return el("span", [start, to ? name : "outside"]);
}

/** What a machine is set to: its recipe, its fuel, or the item of its node. */
const workOf = (m: Machine) => (m instanceof Generator ? m.fuel : m instanceof Extractor ? m.item : m.recipe);
/** The same for all machines that do the same. */
const keyOf = (m: Machine) => [m.type, workOf(m)?.key, m instanceof Extractor && (m.purity ?? "normal"), m.clock ?? 1, m.boost ?? 1].join();
/** The recipe, the clock speed and the Somersloops of a machine. The numbers follow, and the file stays as it is. */
function controls(file: Machine, b: Machine): Node[] {
  const field = (name: string, input: HTMLElement, after = "") => el("label", [el("span", name), el("span", [input, after])], { class: "field" }),
    choice = (name: string, options: [value: string, text: string][], value: string, set: (value: string) => Setting) => {
      const e = el("select", options.map(([v, t]) => el("option", t, { value: v }))) as HTMLSelectElement; // prettier-ignore
      e.id = "set-" + name;
      e.value = value;
      e.onchange = () => change([file], set(e.value));
      return e;
    },
    /** A choice from a list. The first one says what the file has, if that is not in the list. */
    pick = <T extends Item | Recipe>(name: string, list: T[], now: T | undefined, set: (value: T) => Setting) => {
      const options = list.map(({ key, name }): [string, string] => [key, name]),
        own = now?.key ?? "";
      if (!options.some(([key]) => key === own)) options.unshift([own, own || "Not set"]);
      return field(
        name,
        choice(name.toLowerCase(), options, own, (key) => set(list.find((value) => value.key === key)!)),
      );
    },
    fields: Node[] = [];
  if (b instanceof Generator) fields.push(pick("Fuel", b.fuels, b.fuel, (fuel) => ({ fuel })));
  // A Water Extractor takes only water, and water has no purity.
  else if (b instanceof Extractor && b.type !== "WaterPump")
    fields.push(
      pick("Resource", b.items, b.item, (item) => ({ item })),
      field(
        "Purity",
        choice(
          "purity",
          Object.keys(Extractor.purities).map((purity) => [purity, capital(purity)]),
          b.purity ?? "normal",
          (purity) => ({ purity: purity as Purity }),
        ),
      ),
    );
  else if (b.recipes.length > 1) fields.push(pick("Recipe", b.recipes, b.recipe, (recipe) => ({ recipe })));
  const clock = el("input", "", { type: "number", id: "set-clock", min: String(Machine.minClock * 100), max: String(Machine.maxClock * 100), step: "any" }) as HTMLInputElement;
  clock.value = String(+((b.clock ?? 1) * 100).toFixed(4));
  clock.onchange = () =>
    clock.value && Number.isFinite(clock.valueAsNumber) ? change([file], { clock: Math.min(Machine.maxClock, Math.max(Machine.minClock, clock.valueAsNumber / 100)) }) : details();
  fields.push(field("Clock speed", clock, " %"));
  const slots = b.somersloopSlots;
  if (slots)
    fields.push(
      field(
        "Somersloops",
        choice("somersloops", Array.from({ length: slots + 1 }, (_, i) => [String(i), `${i} of ${slots}`]), String(b.somersloops), (n) => ({ somersloops: +n })), // prettier-ignore
      ),
    );
  // The machines that do the same in the file.
  const alike = original!.flat.machines.filter((o) => o.type === file.type && workOf(o) === workOf(file)),
    settingOf = (o: Machine): Setting => ({
      ...(o instanceof Generator
        ? { fuel: o.fuel }
        : o instanceof Extractor
          ? { item: o.item, purity: o.purity }
          : { recipe: o.recipe && o.recipes.includes(o.recipe) ? o.recipe : undefined }),
      clock: o.clock ?? 1,
      ...(slots && { somersloops: o.somersloops }),
    });
  if (alike.length > 1 && !alike.every((o) => keyOf(now(o) as Machine) === keyOf(b))) {
    const does = workOf(file),
      all = el(
        "button",
        `Use for all ${count(alike.length)}${does ? ` that ${file instanceof Generator ? "burn" : file instanceof Extractor ? "take" : "have"} ${does.name}` : ""}`,
        {
          class: "close",
        },
      );
    all.onclick = () => change(alike, settingOf(b));
    fields.push(el("p", [all]));
  }
  return fields;
}

function change(list: Building[], setting: Setting) {
  for (const { id } of list) settings.set(id, { ...settings.get(id), ...setting });
  update();
}
/** Work out the numbers again, and show them. The place in the page stays. */
function update() {
  const focus = document.activeElement?.id;
  shown = original!.withSettings((m) => settings.get(m.id));
  pointed = undefined;
  details();
  info(shown);
  plates();
  if (focus) document.getElementById(focus)?.focus();
}
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && chosen) choose(undefined);
});

/** Show the example at one of its steps. The settings stay, because it is the same factory. */
function showStep(step: number, end: Factory, feed: Factory) {
  const kept = inExample ? [...settings] : [];
  show(example(step, end, feed), true);
  for (const [id, setting] of kept) settings.set(id, setting);
  if (kept.length) update();
  $("steps")
    .querySelectorAll("button")
    .forEach((e, i) => e.setAttribute("aria-pressed", String(i === step)));
  $("steps").querySelector("p")!.textContent = STEPS[step].text;
}
/** The numbers on the model are on in the example, and off at first in a file. A small screen has no room for them. */
const showNumbers = (on: boolean) => {
  if ($("view").classList.contains("bare") === on) $("controls").querySelector<HTMLElement>("[data-a=labels]")!.click();
};

function show(factory: Factory, isExample = false) {
  const changes = isExample !== inExample;
  inExample = isExample;
  $("steps").hidden = !isExample;
  // The whole factory is not from one file, so it has no designer.
  $("designer").hidden = isExample && factory.name !== END;
  choose(undefined);
  pointed = undefined;
  tip.hidden = true;
  settings.clear();
  original = shown = factory;
  $("panel").hidden = false;
  const { name, designer } = factory.toData(),
    { buildings } = factory.flat;
  $("name").textContent = name;
  const [x, z, up] = designer.map((n) => n * 8);
  // The three designers of the game are cubes. A mod can have one of a different size.
  const mark = x === z && z === up ? [32, 40, 48].indexOf(x) + 1 : 0;
  $("designer").replaceChildren(
    ...(mark ? [el("span", `Blueprint Mk.${mark}`, { class: `dz dz${mark}` })] : []),
    el("span", mark ? `${designer[0]} × ${designer[1]} foundations, ${up} m high` : `${x} × ${z} × ${up} m (width × length × height)`),
  );
  viewer.show({
    // Each step of the example has more in it, so the camera starts again.
    key: isExample ? `${name}, ${buildings.length}` : name,
    label: `3D model of ${name}, ${buildings.length} buildings`,
    build(m) {
      drawn = factory.draw((model = m));
      plates();
    },
    camera() {
      const { min, max } = drawn!.size;
      if (drawn!.size.isEmpty()) return { az: -2.45, el: 0.5, dist: 60, cx: 0, cz: 0 };
      return {
        az: -2.45,
        el: 0.5,
        dist: Math.max(40, Math.hypot(max.x - min.x, max.y - min.y, max.z - min.z) * 1.5),
        cx: (min.x + max.x) / 2,
        cz: (min.z + max.z) / 2,
      };
    },
    height: () => (drawn!.size.isEmpty() ? 0 : (drawn!.size.min.y + drawn!.size.max.y) / 2),
  });
  if (changes) showNumbers(isExample && !matchMedia("(max-width: 900px)").matches);
  layers();
  info(factory);
  $("info").parentElement!.scrollTop = 0;
}

/** The numbers on the model, which a button shows. White is a machine, dark is a belt or a pipe, and a red edge is something to look at. */
function plates() {
  if (!model || !shown) return;
  model.clearLabels();
  for (const { layer, lines, at, size, rank, wrong } of shown.analysis.plates)
    if (drawn!.layers[layer]?.visible)
      model.label(lines[0], at, {
        ...(lines.length > 1 && { sub: lines.slice(1).join("\n") }),
        ...(wrong && { color: "#e0452f" }),
        stamp: { size, n: 1, rank },
        dark: rank > 0,
      });
  viewer.refresh();
}

// One button for each layer that the blueprint has.
function layers() {
  $("layers").replaceChildren(
    ...(Object.keys(LAYERS) as Layer[]).flatMap((k) => {
      const group = drawn?.layers[k];
      if (!group) return [];
      const button = el("button", LAYERS[k], { "aria-pressed": "true" });
      button.onclick = () => {
        group.visible = !group.visible;
        button.setAttribute("aria-pressed", String(group.visible));
        if (chosen && !group.visible && kindOf(chosen.type).layer === k) choose(undefined);
        plates();
        viewer.refresh();
      };
      return [button];
    }),
  );
}

/** What the factory needs and makes in a minute, its power, and its machines. */
function works({ analysis: { piece, net: all, power, notes }, flat }: Factory): Node[] {
  const parts: Node[] = [],
    part = (name: string, list: [Item, number][]) => {
      if (list.length) parts.push(el("h3", name), rows(list.sort((p, q) => q[1] - p[1]).map(([i, v]): [string, string] => [i.name, i.rateText(v)])));
    },
    net = [...all];
  part("Input", net.filter(([, v]) => v < 0).map(([i, v]) => [i, -v])); // prettier-ignore
  part("Output", net.filter(([, v]) => v > 0)); // prettier-ignore
  part(
    "Goes to the AWESOME Sink",
    Object.entries(piece.sunk).map(([key, v]) => [Item.of(key), v]),
  );
  const watts: [string, string][] = [];
  if (power.consumption) watts.push(["Consumption", megawatts(power.consumption)]);
  if (power.maxConsumption > power.consumption * 1.001) watts.push(["Maximum Consumption", megawatts(power.maxConsumption)]);
  if (power.production) watts.push(["Production", megawatts(power.production)]);
  if (watts.length) parts.push(el("h3", "Power"), rows(watts));
  for (const n of notes) parts.push(el("p", n, { class: "note" }));
  if (settings.size) {
    const back = el("button", "Back to the file", { class: "close" });
    back.onclick = () => {
      settings.clear();
      update();
    };
    parts.push(
      el("p", [`These numbers are with your settings for ${settings.size === 1 ? "1 machine" : `${count(settings.size)} machines`}. The file stays as it is. `, back], {
        class: "note",
      }),
    );
  }
  // The machines that do the same are one row. A click opens the first one.
  const groups = new Map<string, Machine[]>();
  for (const m of flat.machines) {
    const key = keyOf(m);
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  if (groups.size)
    parts.push(
      el("h3", "Machines"),
      rows(
        [...groups.values()]
          .sort((p, q) => q.length - p.length)
          .map((list): [Node, string] => {
            const [m] = list,
              open = el("button", workOf(m)?.name ?? (m instanceof Generator ? "No fuel set" : m instanceof Extractor ? m.name : "No recipe"), { class: "open" }),
              clock = m.clock ?? 1,
              { somersloops } = m;
            open.onclick = () => choose(original!.flat.buildings.find((o) => o.id === m.id));
            return [
              open,
              `${count(list.length)} × ${m.name}` +
                (Math.abs(clock - 1) > 0.001 ? `, ${number(clock * 100)}%` : "") +
                (somersloops ? `, ${somersloops} ${somersloops === 1 ? "Somersloop" : "Somersloops"}` : ""),
            ];
          }),
      ),
    );
  return parts;
}

const colorOf = ({ mod }: { mod?: string }) => cssColor(mod ? modColor(mod) : MATERIALS.alien.color.getHex());
function info(factory: Factory) {
  const parts: Node[] = [],
    { description, cost, flat } = factory,
    kinds = factory.countBuildings(),
    guesses = kinds.filter((k) => k.guess);
  if (description) parts.push(el("h3", "Description"), el("p", description, { class: "about" }));
  parts.push(...works(factory));
  parts.push(
    el("h3", `Buildings, ${count(flat.buildings.length)}`),
    rows(kinds.map((k): [string | Node, string] => [k.mod || k.unknown ? el("span", [swatch(colorOf(k)), k.name]) : el("span", title(k.name)), count(k.count)])),
  );
  if (cost.length) parts.push(el("h3", "Items to build it"), rows(cost.map(([item, n]): [string, string] => [item.name, count(n)])));
  const mods = [...new Set(kinds.flatMap((k) => k.mod ?? []))];
  if (mods.length) parts.push(el("p", `The colored squares are from ${mods.length > 1 ? "mods" : "a mod"}: ${mods.join(", ")}.`, { class: "note" }));
  if (guesses.length) parts.push(el("p", `The shape or the direction of these is a guess: ${guesses.map((k) => k.name).join(", ")}.`, { class: "note" }));
  $("info").replaceChildren(...parts);
}

function fail(message: string) {
  $("error").textContent = message;
  $("error").hidden = !message;
}

/** Read and show one blueprint. The panel stays as it was if the file is not good. */
function load(name: string, main: ArrayBuffer, config?: ArrayBuffer) {
  try {
    const factory = Factory.readBlueprint(name, main, config);
    fail("");
    show(factory);
    return true;
  } catch (e) {
    if (!(e instanceof BlueprintError)) throw e;
    fail(`${name}: ${e.message}`);
    return false;
  }
}

// The lists of blueprints. A button or a link opens each one.
let current: { mark: HTMLElement; item: OpenedFile } | undefined;
function mark(e: HTMLElement) {
  document.querySelectorAll(".names [aria-current]").forEach((o) => o.removeAttribute("aria-current"));
  e.setAttribute("aria-current", "true");
}
/** The headings of the groups, with the names below them. A blueprint without a group needs no heading if there are no others. */
function groups<T extends { name: string }>(list: { name: string; none: boolean; subcategories: { name: string; blueprints: T[] }[] }[], entry: (item: T) => HTMLElement): Node[] {
  const plain = list.length === 1 && list[0].none;
  return list.map((c) =>
    el(
      "div",
      [
        ...(plain ? [] : [el("h3", c.name)]),
        ...c.subcategories.flatMap((s) => [
          ...(plain || (c.none && c.subcategories.length === 1) ? [] : [el("h4", s.name)]),
          el("div", s.blueprints.map(entry), { class: "names" }),
        ]),
      ],
      { class: "category" },
    ),
  );
}

const buttons = new Map<OpenedFile, HTMLElement>();
let latest = 0;
async function openItem(item: OpenedFile) {
  const turn = ++latest,
    [main, config] = await Promise.all([item.main!.arrayBuffer(), item.config?.arrayBuffer()]);
  // The person can press a different name before the file is read.
  if (turn !== latest || !load(item.name, main, config)) return;
  const button = buttons.get(item);
  if (button) {
    mark(button);
    current = { mark: button, item };
  }
  history.replaceState(null, "", location.pathname);
  $("panel").scrollIntoView({ block: "nearest" });
}

function showList(list: Session[]) {
  const all = list.reduce((n, s) => n + s.count, 0),
    open = new Set([...document.querySelectorAll<HTMLDetailsElement>("#sessions details[open]")].map((d) => d.dataset.name)),
    first = !$("sessions").childElementCount;
  buttons.clear();
  $("list").hidden = all < 2;
  $("count").textContent = `Your blueprints, ${count(all)}`;
  $("search").closest("label")!.hidden = all < 12;
  $("sessions").replaceChildren(
    ...list.flatMap((s, i) => {
      const inside = groups(s.groups, (item) => {
        const b = el("button", item.name);
        b.onclick = () => openItem(item);
        buttons.set(item, b);
        return b;
      });
      if (list.length === 1) return inside;
      const d = el("details", [el("summary", `${s.name || "Single files"}, ${count(s.count)}`), ...inside], { "data-name": s.name });
      d.toggleAttribute("open", first ? !i : open.has(s.name));
      return [d];
    }),
  );
  const again = current && buttons.get(current.item);
  if (again) mark(again);
  const missing = list.filter((s) => !s.grouped);
  $("groups-note").hidden = !missing.length;
  $("groups-note").textContent =
    missing.length < list.length
      ? `There is no save file for ${missing.map((s) => s.name || "the single files").join(", ")}, so those are not in groups.`
      : "The groups from the game are in the save file. To see them, add the .sav file of this session, or the whole SaveGames folder.";
  search();
}
function search() {
  const wanted = $<HTMLInputElement>("search").value.trim().toLowerCase(),
    hide = (e: Element, inside: string) => ((e as HTMLElement).hidden = ![...e.querySelectorAll<HTMLElement>(inside)].some((b) => !b.hidden));
  for (const [item, b] of buttons) b.hidden = !item.name.toLowerCase().includes(wanted);
  document.querySelectorAll("#sessions .names").forEach((e) => {
    const heading = e.previousElementSibling as HTMLElement | null;
    hide(e, "button");
    if (heading?.tagName === "H4") heading.hidden = (e as HTMLElement).hidden;
  });
  document.querySelectorAll("#sessions .category").forEach((e) => hide(e, "button"));
  document.querySelectorAll<HTMLDetailsElement>("#sessions details").forEach((e) => {
    hide(e, "button");
    if (wanted && !e.hidden) e.open = true;
  });
  $("nothing").hidden = !wanted || [...buttons.values()].some((b) => !b.hidden);
}
$("search").oninput = search;

async function open(added: Added[]) {
  latest++; // The demo must not come over it.
  const problems = await add(added),
    { list, problems: more } = await sessions(),
    all = list.flatMap((s) => s.groups.flatMap((c) => c.subcategories.flatMap((s) => s.blueprints))),
    has = (end: string) => added.some(({ file }) => file.name.toLowerCase().endsWith(end)),
    mains = new Set(added.map(({ file }) => file)),
    { configs } = lonely();
  problems.push(...more);
  showList(list);
  if (!all.length) {
    if (configs.length) problems.push(`${configs[0].config!.name} has only the description. Add ${configs[0].name}.sbp too, which has the blueprint.`);
    else if (has(".sav") && !problems.length) problems.push("A save file has the groups, but not the blueprints. Add the blueprint files (.sbp) too.");
    else if (!problems.length) problems.push("There are no blueprints in what you added. Choose files that end in .sbp. The game makes one for each blueprint.");
  }
  fail(problems.join(" "));
  // Show something new at once. A save alone changes only the list, and a description belongs to the blueprint that shows now.
  const next = all.find((i) => mains.has(i.main!)) ?? (current && mains.has(current.item.config!) ? current.item : undefined);
  if (next) await openItem(next);
  if (problems.length) fail(problems.join(" "));
}
for (const id of ["file", "folder"])
  $<HTMLInputElement>(id).onchange = (e) => {
    const input = e.target as HTMLInputElement,
      added = fromInput(input.files!);
    // The same file can be chosen again after the person saved it in the game.
    input.value = "";
    open(added);
  };
const over = (on: boolean) => document.body.classList.toggle("over", on);
addEventListener("dragover", (e) => {
  e.preventDefault();
  over(true);
});
addEventListener("dragleave", (e) => e.relatedTarget || over(false));
addEventListener("drop", (e) => {
  e.preventDefault();
  over(false);
  fromDrop(e.dataTransfer!).then(open);
});

// The blueprints that the site has itself (public/blueprints). Their folders are the groups: Category/Subcategory/NAME.sbp.
const links = new Map<string, HTMLElement>();
/** The two files of a blueprint on this site. */
async function filesOf(path: string): Promise<[main: ArrayBuffer, config?: ArrayBuffer]> {
  const get = async (end: string) => {
    const r = await fetch(`./blueprints/${path.split("/").map(encodeURIComponent).join("/")}.${end}`);
    if (!r.ok) throw new Error(String(r.status));
    return r.arrayBuffer();
  };
  return Promise.all([get("sbp"), blueprints.find((b) => b.name === path)?.config ? get("sbpcfg") : undefined]);
}
async function fromSite(path: string) {
  const turn = ++latest;
  if (!blueprints.some((b) => b.name === path)) return fail(`This site has no blueprint with the name ${path}.`);
  try {
    const files = await filesOf(path);
    // The person can open a file of their own before this one is here.
    if (turn !== latest || !load(path.split("/").at(-1)!, ...files)) return;
    const link = links.get(path);
    if (link) mark(link);
  } catch {
    if (turn === latest) fail(`${path} did not load.`);
  }
}
/** The page starts with this, so that a person sees at once what the engine does. */
async function startExample() {
  const turn = ++latest;
  try {
    const [end, feed] = await Promise.all([END, FEED].map(async (name) => Factory.readBlueprint(name, ...(await filesOf(name)))));
    if (turn !== latest) return;
    $("steps")
      .querySelector(".row")!
      .append(
        ...STEPS.map(({ name }, i) => {
          const button = el("button", `${i + 1}. ${name}`);
          button.onclick = () => showStep(i, end, feed);
          return button;
        }),
      );
    showStep(0, end, feed);
  } catch {
    if (turn === latest) fail("The example did not load.");
  }
}
const listed = blueprints.filter((b) => b.name !== END && b.name !== FEED);
if (listed.length) {
  const list: Parameters<typeof groups<{ name: string; path: string }>>[0] = [];
  for (const { name: path } of listed) {
    const parts = path.split("/"),
      name = parts.pop()!,
      [category = "Other", ...rest] = parts,
      sub = rest.join(" / ");
    let c = list.find((c) => c.name === category);
    if (!c) list.push((c = { name: category, none: !parts.length, subcategories: [] }));
    let s = c.subcategories.find((s) => s.name === sub);
    if (!s) c.subcategories.push((s = { name: sub, blueprints: [] }));
    s.blueprints.push({ name, path });
  }
  list.sort((a, b) => Number(a.none) - Number(b.none));
  $("served").hidden = false;
  $("site-names").append(
    ...groups(list, ({ name, path }) => {
      const a = el("a", name, { href: "?blueprint=" + encodeURIComponent(path) });
      links.set(path, a);
      return a;
    }),
  );
}
const wanted = new URLSearchParams(location.search).get("blueprint");
if (wanted) fromSite(wanted);
else startExample();
