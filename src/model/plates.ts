import type * as THREE from "three";
import type { Label } from "./model.js";

export type LineLayer = SVGSVGElement;

export interface Placing {
  labels: Label[];
  /** The layer for the lines from the plates to the model. */
  lines: LineLayer;
  camera: THREE.PerspectiveCamera;
  /** The size of the view. */
  W: number;
  H: number;
  /** The space between the two floors. */
  gap: number;
  /** The left to right order of the plates in the last frame. */
  order: Label[];
  /** Move the plates at once and do not let them glide. */
  still: boolean;
  /** If the settings of the view hide this plate. */
  hidden(l: Label): boolean;
}

/** When a model is drawn again with a change, its plates go on from where the same plates of the old model are. Gives the order of the new plates. */
export function takeOver(from: Label[], to: Label[], order: Label[]): Label[] {
  // More than one plate can have the same name. They come in the same order each time.
  const waiting = new Map<string, Label[]>(),
    next = new Map<Label, Label>();
  for (const l of from) waiting.set(l.text, [...(waiting.get(l.text) ?? []), l]);
  for (const l of to) {
    const old = waiting.get(l.text)?.shift();
    if (!old) continue;
    const { X, Y, was, lead, spot } = old;
    Object.assign(l, { X, Y, was, lead, spot });
    next.set(old, l);
  }
  return order.flatMap((l) => next.get(l) ?? []);
}

/**
 * Put the plates on the screen. Machine plates go in straight rows above the machines. Lane plates go beside the end of their lane.
 * moving is true if the plates are not at their places yet, thus the next frame must call this again.
 */
export function place({ labels, lines, camera, W, H, gap, order, still, hidden }: Placing): { moving: boolean; order: Label[] } {
  const G = 4,
    shown: Label[] = [];
  // Measure all the plates first, because the browser is slow if this alternates with changes. The same words have the same size.
  const sizes: Record<string, [number, number]> = {};
  labels.forEach((l) => {
    if (!l.w) [l.w, l.h] = sizes[l.e.className + l.e.textContent] ||= [l.e.offsetWidth, l.e.offsetHeight];
  });
  const near: Label[] = [];
  labels.forEach((l) => {
    l.v.set(l.p[0], l.p[1] + (l.floor ? gap : 0), l.p[2]);
    l.v.project(camera);
    l.x = ((l.v.x + 1) / 2) * W;
    l.y = ((1 - l.v.y) / 2) * H;
    // A plate only shows if the place that it points to is in the view.
    const away = l.v.z > 1 || l.x < 0 || l.x > W || l.y < 0 || l.y > H;
    const hid = away || hidden(l);
    l.on = !hid && !l.stamp;
    if (!hid) (l.stamp ? near : shown).push(l);
  });
  // Keep the left to right order from the last frame until two plates are clearly the other way round. This stops them from flickering.
  const o = order.filter((l) => shown.includes(l) && !l.lane);
  shown.forEach((l) => {
    if (!l.lane && !o.includes(l)) o.push(l);
  });
  for (let k = 0; k < o.length; k++) for (let i = 1; i < o.length; i++) if (o[i - 1].x > o[i].x + (o[i].X === undefined ? 0 : 10)) [o[i - 1], o[i]] = [o[i], o[i - 1]];

  // Start a new row for each floor, for machines much nearer to the front, and when a row is full.
  type Row = { y: number; w: number; h: number; t: number; l: Label[] };
  const rows: Row[] = [];
  [0, 1].forEach((d) => {
    let q: Row | null = null;
    o.filter((l) => l.floor === d || (l.floor > 1 && d))
      .sort((a, b) => a.y - b.y)
      .forEach((l) => {
        if (!q || l.y - q.y > H * 0.24 || q.w + l.w + G > W - 4) rows.push((q = { y: l.y, w: -G, h: 0, t: 0, l: [] }));
        q.l.push(l);
        q.w += l.w + G;
        q.h = Math.max(q.h, l.h);
      });
  });
  rows.sort((a, b) => b.y - a.y);
  let lim = H - 2;
  rows.forEach((q) => {
    q.t = Math.min(q.y - 16, lim) - q.h;
    lim = q.t - G;
  });
  lim = 2;
  [...rows].reverse().forEach((q) => {
    q.t = Math.max(q.t, lim);
    lim = q.t + q.h + G;
  });
  // In a row, move the plates sideways as little as possible so that they do not overlap.
  rows.forEach((q) => {
    const l = o.filter((x) => q.l.includes(x)),
      bs: { v: number; n: number }[] = [];
    let sum = 0;
    l.forEach((x) => {
      x.off = sum;
      let b = { v: x.x - x.w / 2 - sum, n: 1 };
      sum += x.w + G;
      while (bs.length && bs.at(-1)!.v > b.v) {
        const a = bs.pop()!;
        b = { v: (a.v * a.n + b.v * b.n) / (a.n + b.n), n: a.n + b.n };
      }
      bs.push(b);
    });
    let k = 0;
    bs.forEach((b) => {
      for (let i = 0; i < b.n; i++) {
        const x = l[k++];
        x.tx = Math.max(2, Math.min(W - 2 - (sum - G), b.v)) + x.off;
        x.ty = q.t + q.h - x.h;
      }
    });
  });
  // Move each lane plate up or down until it is clear of the others.
  const used = o.map((l) => [l.tx, l.ty, l.tx + l.w, l.ty + l.h]),
    mid = W / 2;
  shown
    .filter((l) => l.lane)
    .sort((a, b) => b.y - a.y)
    .forEach((l) => {
      const dx = l.x - mid,
        { out } = l,
        X = Math.max(2, Math.min(W - 2 - l.w, l.x - l.w / 2 + Math.max(-1, Math.min(1, dx / 90)) * (l.w / 2 + 12)));
      const go = (dir: number) => {
        let y = dir > 0 ? l.y + 10 : l.y - l.h - 10;
        for (let n = 0; n <= used.length; n++) {
          const u = used.filter((u) => X < u[2] + G && X + l.w > u[0] - G && y < u[3] + G && y + l.h > u[1] - G);
          if (!u.length) return y >= 2 && y + l.h <= H - 2 ? y : null;
          y = dir > 0 ? Math.max(...u.map((u) => u[3])) + G : Math.min(...u.map((u) => u[1])) - G - l.h;
        }
        return null;
      };
      const a = go(1),
        b = go(-1),
        far = (y: number | null) => (y === null ? 1e9 : Math.abs(y + l.h / 2 - l.y) + (out === y > l.y ? (out ? 90 : 24) : 0));
      l.tx = X;
      l.ty = a === null && b === null ? Math.max(2, Math.min(H - 2 - l.h, l.y + 10)) : far(a) <= far(b) ? a! : b!;
      used.push([X, l.ty, X + l.w, l.ty + l.h]);
    });
  // The plates of the blueprints go directly above them. Each name shows one time first, and the names that are rare in the design go before the others.
  // Then each other blueprint gets its plate too, if it is large enough on the screen and no other plate is there. Thus more of them come when a person zooms in.
  {
    const lead: Record<string, Label> = {},
      eye = camera.position,
      m = Math.tan((camera.fov * Math.PI) / 360),
      // The view can show only a part of the picture.
      high = camera.view?.enabled ? camera.view.fullHeight : H,
      wide = (l: Label) => (l.stamp!.size * high) / (2 * m * Math.hypot(l.p[0] - eye.x, l.p[1] - eye.y, l.p[2] - eye.z)),
      off = (l: Label) => Math.hypot(l.x - W / 2, l.y - H / 2) - (l.lead ? 80 : 0);
    const rank = (l: Label) => l.stamp!.rank ?? 0;
    near.forEach((l) => {
      const other = lead[l.text];
      if (!other || (rank(l) - rank(other) || off(l) - off(other)) < 0) lead[l.text] = l;
    });
    const first = Object.values(lead).sort((a, b) => a.stamp!.n - b.stamp!.n),
      rest = near.filter((l) => lead[l.text] !== l && wide(l) > l.w * (l.was ? 0.7 : 0.8)).sort((a, b) => wide(b) * (b.was ? 1.2 : 1) - wide(a) * (a.was ? 1.2 : 1)),
      most = Math.max(8, (W * H) / 22000);
    near.forEach((l) => (l.lead = lead[l.text] === l));
    let n = 0;
    // more is extra space around the plate.
    const free = ([x, y]: [number, number], l: Label, more = 0) => {
      const g = G + more;
      return y >= 2 + more && y + l.h <= H - 2 - more && !used.some((u) => x < u[2] + g && x + l.w > u[0] - g && y < u[3] + g && y + l.h > u[1] - g);
    };
    // The sort keeps the order of the plates with the same rank.
    const byRank = [...first, ...rest].sort((a, b) => rank(a) - rank(b));
    byRank.forEach((l) => {
      if (n >= most) return;
      // The first plate of a name can also go a little higher, lower or to the side.
      const at = (k: number, s: number): [number, number] => [
          Math.max(2, Math.min(W - 2 - l.w, l.x - l.w / 2 + s * (l.w / 2 + 8))),
          k < 0 ? l.y + 8 + (-k - 1) * (l.h + G) : l.y - 8 - l.h - k * (l.h + G),
        ],
        spots = l.lead ? [0, 1, -1, 2, -2].flatMap((k) => [0, 1, -1].map((s) => at(k, s))) : [at(0, 0)];
      // A plate keeps its spot until a better one is clearly free, and a hidden plate comes back only then. If not, plates flicker while a person turns the model.
      const clearly = l.spot === undefined ? 0 : 12;
      let spot = spots.findIndex((s, i) => free(s, l, i === l.spot ? 0 : clearly));
      if (spot < 0 && l.was) spot = spots.findIndex((s) => free(s, l));
      l.spot = spot;
      if (spot < 0) return;
      const [x, y] = spots[spot];
      n++;
      l.tx = x;
      l.ty = y;
      l.on = true;
      used.push([x, l.ty, x + l.w, l.ty + l.h]);
      shown.push(l);
    });
  }
  labels.forEach((l) => {
    const visibility = l.on ? "visible" : "hidden";
    if (l.e.style.visibility !== visibility) l.e.style.visibility = visibility;
    if (!l.on) l.X = undefined;
    if (!l.on && l.spot !== undefined) l.spot = -1;
    l.was = l.on;
  });
  // Glide to the new spot, and draw a line from each plate to the thing it names.
  let moving = false,
    p = "",
    dots = "";
  shown.forEach((l) => {
    if (l.X === undefined || still) {
      l.X = l.tx;
      l.Y = l.ty;
    } else {
      l.X += (l.tx - l.X) * 0.25;
      l.Y += (l.ty - l.Y) * 0.25;
      if (Math.abs(l.tx - l.X) + Math.abs(l.ty - l.Y) > 0.5) moving = true;
      else {
        l.X = l.tx;
        l.Y = l.ty;
      }
    }
    l.e.style.transform = `translate(${l.X.toFixed(1)}px,${l.Y.toFixed(1)}px)`;
    const x = Math.max(l.X + 8, Math.min(l.X + l.w - 8, l.x)),
      y = Math.max(l.Y, Math.min(l.Y + l.h, l.y));
    if (Math.hypot(x - l.x, y - l.y) > 5) {
      p += `M${x.toFixed(1)} ${y.toFixed(1)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}`;
      dots += `<circle class="dot" cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="2.5"/>`;
    }
  });
  lines.innerHTML = `<path class="un" d="${p}"/><path d="${p}"/>${dots}`;
  return { moving, order: o };
}
