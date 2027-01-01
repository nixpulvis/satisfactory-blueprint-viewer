// The API page: examples of what the library does, each with its code, and a list of all that it exports.
import "../../src/model/viewer.css";
import * as THREE from "three";
import { Factory } from "../../src/factory/index.js";
import { Viewer, type Model } from "../../src/model/index.js";
import api from "virtual:api";
import { highlight, written } from "./code.js";
import { MODULES, TOPICS, type Control, type Example, type FileName, type Files } from "./examples.js";
import type { Entry } from "./reference.js";
import ingots from "../public/blueprints/Iron Ingots.sbp?url";
import plates from "../public/blueprints/Reinforced Iron Plates.sbp?url";
import frames from "./blueprints/Modular Frames.sbp?url";
import plastic from "./blueprints/Plastic.sbp?url";
import rods from "./blueprints/Iron Rods.sbp?url";
import save from "../../test/fixtures/SaveGames/1234/My Factory.sav?url";

const ADDRESSES: Record<FileName, string> = {
  "Iron Ingots": ingots,
  "Reinforced Iron Plates": plates,
  "Iron Rods": rods,
  "Modular Frames": frames,
  Plastic: plastic,
  "My Factory": save,
};
/** The code of each example, as it is in its file. */
const SOURCES = import.meta.glob<string>("./examples/*.ts", { query: "?raw", import: "default", eager: true });
const sourceOf = ({ id }: Example) =>
  SOURCES[`./examples/${id}.ts`]
    .replace(/^ *\/\/ prettier-ignore\n/gm, "")
    // A long list of imports is on one line, so that the rest is in sight.
    .replace(/^import \{\n([^}]*?),?\n\}/gm, (_, names: string) => `import { ${names.trim().replace(/\s+/g, " ")} }`)
    .trim();

const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, content: string | (string | Node)[] = [], attributes: Record<string, string> = {}) {
  const e = document.createElement(tag);
  e.append(...(typeof content === "string" ? [content] : content));
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  return e;
}

// Two entry points can have the same name for different things, so the place of a name in the list has both.
const place = ({ module, name }: Pick<Entry, "module" | "name">) => `${module}.${name}`;
const byName = new Map(api.map((entry) => [entry.name, entry]));
const linkOf = (name: string) => {
  const entry = byName.get(name);
  return entry && `#${place(entry)}`;
};
/** A text with its names of code, which are between backticks. */
const prose = (text: string, link = linkOf) =>
  text.split("`").map((part, i) => {
    if (i % 2 === 0) return part;
    const href = link(part.split(".")[0]);
    return el("code", href ? [el("a", part, { href })] : part);
  });
/** What an example imports from the library. */
const importsOf = (code: string) =>
  [...code.matchAll(/import (?:type )?\{([^}]*)\} from "satisfactory-engine\/(\w+)"/g)].flatMap(([, names, module]) =>
    names
      .split(",")
      .map((name) => name.trim().replace(/^type /, ""))
      .filter(Boolean)
      .map((name) => `${module}.${name}`),
  );

const loaded = new Map<FileName, Promise<ArrayBuffer>>();
async function filesFor(names: FileName[]): Promise<Files> {
  const bytes = new Map(
    await Promise.all(
      names.map(async (name): Promise<[FileName, ArrayBuffer]> => {
        if (!loaded.has(name))
          loaded.set(
            name,
            fetch(ADDRESSES[name]).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${name} did not load.`)))),
          );
        return [name, await loaded.get(name)!];
      }),
    ),
  );
  return { bytes: (name) => bytes.get(name)!, factory: (name) => Factory.readBlueprint(name, bytes.get(name)!) };
}

/** The input for a value, and what reads it. */
function controlOf(control: Control, changed: () => void): { row: HTMLElement; read(): number | string | boolean } {
  if (control.is === "choice") {
    const select = el("select", Object.entries(control.options).map(([value, text]) => el("option", text, { value }))); // prettier-ignore
    select.value = control.value;
    select.onchange = changed;
    return { row: el("label", [control.label, select]), read: () => select.value };
  }
  const input = el("input", "", { type: control.is === "range" ? "range" : "checkbox" });
  if (control.is === "check") {
    input.checked = control.value;
    input.onchange = changed;
    return { row: el("label", [input, control.label]), read: () => input.checked };
  }
  const { min, max, step = 1, text = String } = control,
    output = el("output", text(control.value));
  Object.assign(input, { min, max, step });
  input.valueAsNumber = control.value;
  input.oninput = () => {
    output.textContent = text(input.valueAsNumber);
    changed();
  };
  return { row: el("label", [control.label, input, output]), read: () => input.valueAsNumber };
}

/** How far the camera must be from the middle of a box to see all of it, with some space around it for the labels. */
function distanceTo(size: THREE.Box3, { az, el, aspect }: { az: number; el: number; aspect: number }) {
  const back = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)),
    right = new THREE.Vector3(0, 1, 0).cross(back).normalize(),
    up = back.clone().cross(right),
    half = size.getSize(new THREE.Vector3()).divideScalar(2),
    // The viewer has a lens of 35 degrees. In a narrow view, it moves the camera back by itself.
    lens = Math.tan((35 * Math.PI) / 360),
    ends = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new THREE.Vector3(x, y, z).multiply(half)))),
    far = Math.max(...ends.map((p) => p.dot(back) + Math.max(Math.abs(p.dot(right)) / (lens * aspect), Math.abs(p.dot(up)) / lens)));
  return (far * 1.1) / Math.max(1, 1.15 / aspect);
}

/** The parts of the page for one example. start draws it. */
function cardOf(example: Example) {
  const code = sourceOf(example),
    result = el("pre", "", { class: "result", tabindex: "0", "aria-label": "Result" }),
    resultPart = el("div", [el("h4", "Result"), result], { class: "result-part" }),
    view = el("div", "", { class: "view" }),
    reset = el("button", "Reset view", { "data-a": "reset" });
  let update = () => {};
  const inputs = Object.entries(example.controls).map(([key, control]) => ({ key, ...controlOf(control, () => update()) })),
    values = () => Object.fromEntries(inputs.map(({ key, read }) => [key, read()])) as never,
    tools = el("div", [...inputs.map(({ row }) => row), ...("draw" in example ? [reset] : [])], { class: "tools" }),
    tell = (value: unknown) => {
      resultPart.hidden = value === undefined;
      result.textContent = value === undefined ? "" : written(value);
    },
    fail = (error: unknown) => {
      console.error(error);
      resultPart.hidden = false;
      result.textContent = `This example did not work. ${error instanceof Error ? error.message : ""}`;
    };
  resultPart.hidden = true;
  const visual = "give" in example ? [] : [el("div", [view, ...(tools.childElementCount ? [tools] : [])], { class: "visual" })],
    card = el(
      "article",
      [
        el("h3", [el("a", example.title, { href: "#" + example.id })]),
        el("p", prose(example.text)),
        el(
          "div",
          [...visual, el("div", [el("pre", [el("code", highlight(code, linkOf))], { class: "code", tabindex: "0", "aria-label": "Code" }), resultPart], { class: "text" })],
          {
            class: visual.length ? "example" : "example flat",
          },
        ),
      ],
      { id: example.id, class: "card" },
    );

  async function start() {
    const files = await filesFor(example.files ?? []);
    if ("give" in example) return tell(await example.give(files));
    if ("mount" in example) {
      const show = example.mount(view, files, tell);
      view.classList.remove("bare");
      if (!show) return;
      update = () => tell(show(values()));
      return update();
    }
    const viewer = new Viewer(view, { controls: tools });
    view.classList.remove("bare");
    const draw = () => {
      let size = new THREE.Box3();
      viewer.show({
        key: example.id,
        label: `3D model: ${example.title}`,
        build(model: Model) {
          tell(example.draw(model, values(), files));
          size = new THREE.Box3().setFromObject(model.root);
        },
        camera() {
          const { min, max } = size,
            az = example.az ?? -2.45,
            el = 0.5;
          return { az, el, dist: distanceTo(size, { az, el, aspect: view.clientWidth / view.clientHeight }), cx: (min.x + max.x) / 2, cz: (min.z + max.z) / 2 };
        },
        height: () => (size.min.y + size.max.y) / 2,
      });
    };
    // A slider can change more than once before the next picture.
    let waits = false;
    update = () => {
      if (waits) return;
      waits = true;
      requestAnimationFrame(() => {
        waits = false;
        try {
          draw();
        } catch (error) {
          fail(error);
        }
      });
    };
    draw();
  }
  return { card, uses: importsOf(code), start: () => start().catch(fail) };
}

// The examples. Each one starts when it comes near the view, because all together take a while.
/** The first examples that use each name. */
const usedIn = new Map<string, Example[]>();
const starts = new Map<Element, () => void>();
const near = new IntersectionObserver(
  (seen) => {
    for (const { isIntersecting, target } of seen) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      starts.get(target)!();
    }
  },
  { rootMargin: "500px" },
);
for (const { id, name, text, examples } of TOPICS) {
  const cards = examples.map((example) => {
    const { card, uses, start } = cardOf(example);
    for (const use of uses) usedIn.set(use, [...(usedIn.get(use) ?? []), example]);
    starts.set(card, start);
    return card;
  });
  $("examples").append(el("section", [el("h2", name), el("p", prose(text)), ...cards], { id }));
  $("toc").append(el("a", name, { href: "#" + id, class: "top" }), ...examples.map(({ id, title }) => el("a", title, { href: "#" + id })));
}
$("toc").append(el("a", "All names", { href: "#reference", class: "top" }));

// The list of all names.
const rows = api.map((entry) => {
  const { name, kind, text, code } = entry,
    examples = usedIn.get(place(entry)) ?? [],
    [first] = text.split(/(?<=[.])\s/),
    row = el(
      "details",
      [
        el("summary", [
          el("code", name),
          el("span", kind, { class: "kind" }),
          el(
            "span",
            prose(first, () => undefined),
            { class: "first" },
          ),
        ]),
      ],
      { id: place(entry), class: "name" },
    );
  // Most people open only a few.
  row.ontoggle = () => {
    if (row.childElementCount > 1) return;
    row.append(
      ...(text ? [el("p", prose(text))] : []),
      el(
        "pre",
        [
          el(
            "code",
            highlight(code, (n) => (n === name ? undefined : linkOf(n))),
          ),
        ],
        { class: "code", tabindex: "0", "aria-label": "Types" },
      ),
      ...(examples.length ? [el("p", ["Examples: ", ...examples.flatMap(({ id, title }, i) => [i ? ", " : "", el("a", title, { href: "#" + id })])])] : []),
    );
  };
  return { entry, row };
});
const groups = Object.entries(MODULES).map(([name, text]) => {
  const own = rows.filter(({ entry }) => entry.module === name).map(({ row }) => row);
  return el("div", [el("h3", [el("code", `satisfactory-engine/${name}`)]), el("p", prose(text)), ...own]);
});
$("names").append(...groups);
$<HTMLInputElement>("search").oninput = (e) => {
  const wanted = (e.target as HTMLInputElement).value.trim().toLowerCase();
  // The code has what is on a class.
  for (const { entry, row } of rows) row.hidden = !`${entry.name} ${entry.text} ${entry.code}`.toLowerCase().includes(wanted);
  for (const group of groups) group.hidden = !group.querySelector("details:not([hidden])");
  $("nothing").hidden = groups.some((group) => !group.hidden);
};

/** Open the name that the address has, and go there. The page has no content before this script. */
function go() {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!target) return;
  if (target instanceof HTMLDetailsElement) target.open = target.hidden ? target.open : true;
  target.scrollIntoView();
}
addEventListener("hashchange", go);
// On a small screen, the contents are above the page, and closed.
const small = matchMedia("(max-width: 1100px)");
const fold = () => ($<HTMLDetailsElement>("contents").open = !small.matches);
small.addEventListener("change", fold);
fold();
// A listener, because onclick would stop the link if it returned false.
$("toc").addEventListener("click", () => small.matches && fold());
go();
for (const card of starts.keys()) near.observe(card);
