// Shows TypeScript with colors, and with a link from each name of the library to its place in the list.

const TOKENS = /(?<comment>\/\*[\s\S]*?\*\/|\/\/.*)|(?<string>"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(?<word>[A-Za-z_$][\w$]*)|(?<number>\b\d[\d.]*)/g;
const KEYWORDS = new Set(
  "abstract as async await boolean break class const continue declare default else export extends false for from function get if import in interface keyof let new null number object of private readonly return string true type typeof undefined unknown void while".split(
    " ",
  ),
);

/** The code as elements. linkOf gives the address of a name, if it has one. */
export function highlight(code: string, linkOf: (name: string) => string | undefined): (string | Node)[] {
  const out: (string | Node)[] = [];
  let last = 0;
  const add = (tag: string, text: string, attributes: Record<string, string>) => {
    const e = document.createElement(tag);
    e.textContent = text;
    for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
    out.push(e);
  };
  for (const { 0: text, index, groups } of code.matchAll(TOKENS)) {
    out.push(code.slice(last, index));
    last = index + text.length;
    const { comment, string, word } = groups!,
      // The name of a field or of a method can be the same as one of the library.
      href = word && code[index - 1] !== "." && !/^\??:/.test(code.slice(last)) ? linkOf(word) : undefined;
    if (comment) add("span", text, { class: "t-comment" });
    else if (string) add("span", text, { class: "t-string" });
    else if (href) add("a", text, { href });
    else if (word && KEYWORDS.has(word)) add("span", text, { class: "t-keyword" });
    else out.push(text);
  }
  out.push(code.slice(last));
  return out;
}

/** A value as a person would write it in code. Long numbers are shorter here. */
export function written(value: unknown, space = ""): string {
  if (typeof value === "number") return String(+value.toFixed(2));
  if (typeof value === "string") return JSON.stringify(value);
  if (value instanceof Map) return `Map ${written(Object.fromEntries(value), space)}`;
  if (typeof value !== "object" || value === null) return String(value);
  const list = Array.isArray(value),
    parts = list
      ? value.map((v) => written(v, space + "  "))
      : Object.entries(value)
          .filter(([, v]) => v !== undefined)
          .map(([k, v]) => `${/^[\w$]+$/.test(k) ? k : JSON.stringify(k)}: ${written(v, space + "  ")}`),
    [open, close] = list ? "[]" : "{}";
  if (!parts.length) return open + close;
  const line = parts.join(", ");
  if (space.length + line.length < 70 && !line.includes("\n")) return list ? `[${line}]` : `{ ${line} }`;
  return `${open}\n${parts.map((p) => `${space}  ${p},\n`).join("")}${space}${close}`;
}
