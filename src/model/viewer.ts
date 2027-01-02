import * as THREE from "three";
import { Model, type Label } from "./model.js";
import { Outlines, type Outline } from "./outline.js";
import { place, takeOver, type LineLayer } from "./plates.js";
import { paint, startRenderer } from "./renderer.js";
import type { Vec3 } from "./shapes.js";
// Only the types: the model does not need the code of the factory.
import type { Building } from "../factory/building.js";
import type { Drawn } from "../factory/draw.js";

/** Where the camera is: its two angles, its distance, and the point that it looks at. */
export interface Camera {
  /** The direction around the model, in radians. At 0, the camera is at the side where z is positive. */
  azimuth: number;
  /** The angle above the ground, in radians. */
  elevation: number;
  /** The distance to the target, in meters. */
  distance: number;
  /** The point that it looks at. If both floors show, the viewer adds half of the space between them to its height. */
  target: Vec3;
}

/** How to show the two floors of a model: moved apart, as they are, or only one of them. */
export type Floors = "split" | "built" | "lower" | "upper";

/** What a `Viewer` can show: a `Factory`, a `Stack`, a building, or any object of your own with a name and a `draw` method. */
export interface Drawable {
  name: string;
  /**
   * Draw it in an empty model. The viewer uses what `factory.draw` returns: the size that the camera must fit, and the functions that find and mark a
   * building. Your own method can return some of these, or nothing. Without a size, the viewer measures the model.
   */
  draw(model: Model): Partial<Pick<Drawn, "size" | "pick" | "mark">> | THREE.Object3D | void;
}

/** How `viewer.show` shows a model. Everything in it is optional. */
export interface ShowOptions {
  /** The camera to start with. The viewer works out what you leave out, so that the whole model fits. */
  camera?: Partial<Camera>;
  /** The same key is the same model with a different setting: the camera then stays where the person put it. Without it, this is the name. */
  key?: string;
  /** What the model shows, for a screen reader. Without it, this is "3D model of" and the name. */
  label?: string;
  /** Only for a model with two floors, such as one from `factory.drawCopy`. */
  floors?: Floors;
  /** Hide the plates of the lower floor, because the upper one covers it. */
  hideLower?: boolean;
  /** How much wider than high the model is. A narrow view then moves the camera back. */
  wide?: number;
  /** How much farther the camera goes if a new size of the same model does not fit. */
  spare?: number;
  /** What stays in sight when a panel makes the view smaller (see `frame`), such as the part that the person chose. Without it, the middle of the view. */
  focus?(): THREE.Box3 | undefined;
  /** Where the light comes from. */
  sun?: [number, number, number];
}

/** What `new Viewer` takes: the buttons of the page, and what to call when a person does something. */
export interface ViewerOptions {
  /** An element with buttons that control the view. Each has data-a: top, reset, labels or heights. The button for the labels can have its two texts in data-show and data-hide. */
  controls?: HTMLElement;
  /** The parts that a person can see now, and how many of each. */
  onParts?(parts: Map<string, number>): void;
  /**
   * A press on the model, before the viewer uses it to turn the model. If this returns true, the page uses the press itself, such as to
   * move a part. The page then listens to the pointer until the person lets go. With Shift or Ctrl, a drag moves the model and only `onClick` is called.
   */
  onPress?(e: PointerEvent, ray: THREE.Ray): boolean;
  /**
   * What the mouse points at, each time that this can be different. There is no building when the mouse leaves the model, or turns it. A
   * finger points at nothing.
   */
  onHover?(at: PointerAt): void;
  /** A click or a tap on the model, but not the end of a drag. The event says if Shift or Ctrl was down, such as to choose more than one. */
  onClick?(at: PointerAt, e: PointerEvent): void;
  /**
   * When the mouse wheel zooms. "always" is for a page where the model is the main thing. "pressed" is for a page that a person scrolls:
   * the wheel zooms after a press on the model, until the mouse leaves it. A pinch on a touchpad, or Ctrl and the wheel, always zooms.
   */
  wheel?: "always" | "pressed";
  /**
   * What gives the view its size, such as the size of the window. If this is still the same and the view gets a new size, for example because
   * a panel opens beside it, the picture keeps its zoom. It only slides, so that its middle, or the `focus` of the model, stays in sight.
   * It slides back when the view gets its old size again. Without this, the picture always follows the size of the view.
   */
  frame?(): string;
  /** The text for a browser that has no 3D graphics. */
  noGraphics?: string;
}

/** A place in the picture. */
export interface PointerAt {
  /** The building that is there. */
  building?: Building;
  /** The line from the camera through this place, to find something else that is there. */
  ray: THREE.Ray;
  /** The place in the box of the viewer, in pixels. */
  x: number;
  y: number;
}

/** Shows a model in an element of your page. A person turns the model with the mouse or one finger, and moves and zooms it with two fingers. */
export class Viewer {
  private readonly view: ReturnType<typeof startView>;

  constructor(element: HTMLElement, options: ViewerOptions = {}) {
    this.view = startView(element, options);
  }
  /** Draw a factory, or a model of your own, and show it. It replaces the one before it. */
  show(what: Drawable, options: ShowOptions = {}): void {
    this.view.show(what, options);
  }
  /** Mark the building that a person points at, or the one that they chose. Without a building, the mark goes away. */
  mark(how: "hover" | "chosen", building?: Building): void {
    this.view.mark(how, building);
  }
  /**
   * Draw a line around parts of the model, such as the belts of one connection. It follows their shape, has the same width at each zoom, and shows
   * through what is in front of it. Where two outlines meet, the later one is on top. These replace the ones before, and `show` removes them.
   */
  outline(outlines: readonly Outline[]): void {
    this.view.outline(outlines);
  }
  /** Look at the parts again after a group in the model moved, or was hidden or shown. */
  refresh(): void {
    this.view.refresh();
  }
  /** The line from the camera through a point of the window, to find what is there. */
  ray(x: number, y: number): THREE.Ray {
    return this.view.ray(x, y);
  }
}

/**
 * Calculate how far along its free space something is in a view, from 0 at the start to 1 at the end. `at` is where it starts, `size` is its length, and
 * `room` is the length of the view. If you keep this value when the view gets smaller, the thing stays in sight.
 */
export const along = (at: number, size: number, room: number) => (room > size ? Math.max(0, Math.min(1, at / (room - size))) : 0.5);

const corners = ({ min, max }: THREE.Box3) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));

/** The angle that the camera sees from the top to the bottom of the view, in degrees. */
const LENS = 35;
/** In a view that is narrower than this, the camera goes back, if `wide` does not say something else. */
const WIDE = 1.15;

/** How far the camera must be from the middle of a box to see all of it, with some space around it for the plates. */
function distanceTo(size: THREE.Box3, { azimuth, elevation }: Pick<Camera, "azimuth" | "elevation">, aspect: number) {
  const back = new THREE.Vector3(Math.cos(elevation) * Math.sin(azimuth), Math.sin(elevation), Math.cos(elevation) * Math.cos(azimuth)),
    right = new THREE.Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth)),
    up = back.clone().cross(right),
    middle = size.getCenter(new THREE.Vector3()),
    lens = Math.tan((LENS * Math.PI) / 360),
    ends = corners(size).map((p) => p.sub(middle));
  return 1.1 * Math.max(...ends.map((p) => p.dot(back) + Math.max(Math.abs(p.dot(right)) / (lens * aspect), Math.abs(p.dot(up)) / lens)));
}

/** What a Viewer does. All of its state is in here. */
function startView(
  box: HTMLElement,
  { controls, onParts, onHover, onClick, onPress, wheel = "pressed", frame, noGraphics }: ViewerOptions,
): Pick<Viewer, "mark" | "outline" | "refresh" | "ray"> & { show(what: Drawable, options: ShowOptions): void } {
  try {
    startRenderer();
  } catch {
    box.textContent = noGraphics ?? "This browser has no 3D graphics.";
    box.style.cssText = "height:auto;padding:16px;color:#fff";
    return { show() {}, mark() {}, outline() {}, refresh() {}, ray: () => new THREE.Ray() };
  }
  const S = new THREE.Scene(),
    C = new THREE.PerspectiveCamera(LENS, 1, 1, 1600),
    c = document.createElement("canvas");
  box.classList.add("v");
  box.appendChild(c);
  c.setAttribute("role", "img");
  const lines: LineLayer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  lines.setAttribute("aria-hidden", "true");
  box.appendChild(lines);
  // The old three.js multiplied the light by pi. The colors of the materials were made for that.
  S.add(new THREE.HemisphereLight(0xffffff, 0x5a5a62, 0.85 * Math.PI));
  const sun = new THREE.DirectionalLight(0xffffff, 0.5 * Math.PI);
  S.add(sun);
  const outlines = new Outlines();
  S.add(outlines.root);

  let model: Model | null = null,
    scene: ShowOptions = {},
    key: string | undefined,
    drawn: Partial<Pick<Drawn, "size" | "pick" | "mark">> | undefined,
    // The space that the model takes, before the viewer moves its floors apart.
    size = new THREE.Box3(),
    gap = 16,
    goal = 16,
    azimuth = 0,
    elevation = 0,
    distance = 0,
    cx = 0,
    cy = 0,
    cz = 0,
    // The distance of the first camera. If the camera is nearer, the person zoomed in.
    far = 0,
    // The person can move the model. lift is how far the camera then looks above the middle, and moved is true until the view starts again.
    lift = 0,
    moved = false,
    // The box around the model. The middle of the view is always a point in it, thus the model cannot get lost.
    room: THREE.Box3 | null = null,
    time = 0,
    W = 0,
    H = 0,
    // The size that the picture was made for, and what gave the view that size. The view can now be smaller or larger than it, and starts at x and y in it.
    whole: { w: number; h: number; x: number; y: number; frame?: string } | undefined,
    dirty = true,
    fresh = true;
  // The belts and the riders always move, but not if the reader asks for less motion.
  const still = document.documentElement.hasAttribute("data-reduce-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The names are hidden until a person asks for them, because they cover a part of the model.
  box.classList.add("bare");
  // The plates that show how high the beams are. They are there in place of the other plates when a person asks for them.
  let heights = false,
    hadLabels = false;
  const button = (a: string) => controls?.querySelector<HTMLButtonElement>(`[data-a=${a}]`);
  const showHeights = () => {
    const can = model!.labels.some((l) => l.tall),
      b = button("heights");
    if (b) {
      b.hidden = !can;
      b.textContent = heights ? "Hide heights" : "Show heights";
    }
    return can && heights;
  };

  /** Take the size of the picture into the camera, and the part of it that the view shows. */
  const lens = () => whole && C.setViewOffset(whole.w, whole.h, whole.x, whole.y, W, H);
  /** The space between the floors, if both of them show. */
  const between = (gap: number) => (model!.upperFloors.length && (scene.floors === "split" || scene.floors === "built") ? gap : 0);
  /** The camera to start with. */
  const first = (): Camera => {
    const all = size.isEmpty() ? new THREE.Box3(new THREE.Vector3(-10, 0, -10), new THREE.Vector3(10, 0, 10)) : size.clone(),
      { x, y, z } = all.getCenter(new THREE.Vector3()),
      { azimuth = -2.45, elevation = 0.5, target = [x, y, z], distance } = scene.camera ?? {},
      aspect = box.clientWidth / box.clientHeight || C.aspect;
    all.max.y += between(goal);
    // In a narrow view, the camera goes back by itself.
    return { azimuth, elevation, target, distance: distance ?? distanceTo(all, { azimuth, elevation }, aspect) / Math.max(1, (scene.wide ?? WIDE) / aspect) };
  };
  const reset = () => {
      whole = undefined;
      lift = 0;
      moved = false;
      sun.position.set(...(scene.sun ?? [-30, 60, -40]));
      ({
        azimuth,
        elevation,
        distance,
        target: [cx, cy, cz],
      } = first());
      far = distance;
      dirty = true;
    },
    // The distance from the camera to the point that it looks at. A narrow view needs more.
    reach = () => distance * Math.max(1, (scene.wide ?? WIDE) / C.aspect),
    aim = () => {
      const k = reach(),
        y = cy + between(gap) / 2 + lift;
      C.position.set(cx + k * Math.cos(elevation) * Math.sin(azimuth), y + k * Math.sin(elevation), cz + k * Math.cos(elevation) * Math.cos(azimuth));
      C.lookAt(cx, y, cz);
      // A long model needs a camera that sees farther than the usual 1600 m.
      const horizon = Math.max(1600, k * 2.5);
      if (C.far !== horizon) {
        C.far = horizon;
        C.updateProjectionMatrix();
      }
      C.updateMatrixWorld();
    },
    // How much of the picture the model takes. 1 is up to the edge.
    fill = () => {
      const b = new THREE.Box3().setFromObject(model!.root);
      C.clearViewOffset();
      aim();
      const most = Math.max(...corners(b).flatMap((p) => (p.project(C), [Math.abs(p.x), Math.abs(p.y)])));
      lens();
      return most;
    },
    // The same model in a new size keeps its angle. It also keeps its place and its zoom, so that the change is easy to see.
    // If the new size does not fit, or is very small, the camera moves back or forward. If the person zoomed in, the camera does not move.
    keep = (newFloors: boolean) => {
      const start = first();
      cy = start.target[1];
      dirty = true;
      if (distance < far * 0.99 || moved) return;
      const f = fill();
      if (!newFloors && f <= 1 && f > 0.35) return;
      const was = [distance, cx, cz].join();
      ({
        distance,
        target: [cx, , cz],
      } = start);
      // Some free space, so that the next steps fit too.
      distance *= scene.spare ?? 1;
      far = distance;
      // The camera moves, thus the model can also go to the middle of what the view shows now.
      if ([distance, cx, cz].join() !== was) whole = undefined;
    };

  // Show only the parts that a person can see now. A floor that is hidden does not count.
  const countParts = () => {
    const n = new Map<string, number>();
    for (const [name, group] of model!.parts) {
      let o: THREE.Object3D | null = group;
      while (o && o.visible) o = o.parent;
      if (!o) n.set(name, (n.get(name) || 0) + 1);
    }
    onParts?.(n);
  };

  let order: Label[] = [],
    old: Label[] = [];
  const clearOld = () => {
    old.forEach((l) => l.e.remove());
    old = [];
  };
  const show = (what: Drawable, options: ShowOptions) => {
    const { floors } = options,
      same = key === (options.key ?? what.name),
      newFloors = floors !== scene.floors;
    key = options.key ?? what.name;
    scene = options;
    fresh = true;
    room = null;
    if (model) {
      S.remove(model.root);
      // The old plates stay until the next picture, because the page would show no plates for a moment.
      clearOld();
      old = model.labels.splice(0);
      model.dispose();
    }
    outlines.show([]);
    model = new Model(box);
    S.add(model.root);
    const made = what.draw(model),
      { distance, target } = options.camera ?? {};
    // A building returns its group, which says nothing to the viewer.
    drawn = made instanceof THREE.Object3D ? undefined : (made ?? undefined);
    // Only a camera that leaves something out needs the size, and to measure a large model takes a while.
    size = drawn?.size ?? (distance === undefined || !target ? new THREE.Box3().setFromObject(model.root) : new THREE.Box3());
    model.finish();
    order = same ? takeOver(old, model.labels, order) : [];
    goal = floors === "split" ? 16 : 0;
    if (still || !floors) gap = goal;
    model.lowerFloors.forEach((g) => (g.visible = floors !== "upper"));
    model.upperFloors.forEach((g) => (g.visible = floors !== "lower"));
    model.lifts.forEach((l) => (l.group.visible = floors !== "lower" && floors !== "upper"));
    model.frames.forEach((f) => (f.visible = !floors || floors === "built"));
    countParts();
    c.setAttribute("aria-label", options.label ?? `3D model of ${what.name}`);
    same ? keep(newFloors) : reset();
  };

  /** How far along the view its focus is, across and down. */
  const focusAt = () => {
    const b = scene.focus?.();
    if (!b || b.isEmpty()) return [0.5, 0.5];
    aim();
    const ends = corners(b);
    // Something behind the camera has no place in the picture.
    if (ends.some((p) => p.clone().applyMatrix4(C.matrixWorldInverse).z > -C.near)) return [0.5, 0.5];
    const at = ends.map((p) => p.project(C)),
      share = (all: number[], room: number) => along(Math.min(...all), Math.max(...all) - Math.min(...all), room),
      across = at.map((p) => ((p.x + 1) / 2) * W),
      down = at.map((p) => ((1 - p.y) / 2) * H);
    return [share(across, W), share(down, H)];
  };
  const draw = () => {
    clearOld();
    const w = box.clientWidth,
      h = box.clientHeight;
    if (w && (!whole || w !== W || h !== H)) {
      if (w !== W || h !== H) model!.labels.forEach((l) => (l.w = 0));
      const now = frame?.();
      if (!whole || now === undefined || now !== whole.frame) whole = { w, h, x: 0, y: 0, frame: now };
      else if (w === whole.w && h === whole.h) whole.x = whole.y = 0;
      else {
        // On full pixels, the picture looks the same after it slides.
        const [x, y] = focusAt();
        whole.x += Math.round(x * (W - w));
        whole.y += Math.round(y * (H - h));
      }
      W = w;
      H = h;
      c.style.cssText = `width:${w}px;height:${h}px`;
      lens();
    }
    aim();
    // The test reads this.
    c.dataset.cam = [azimuth, elevation, distance, cx, cz, lift].map((n) => n.toFixed(2)).join();
    paint(S, C, c, w, h, outlines);
    const { floors, hideLower } = scene,
      tall = showHeights();
    const hidden = (l: Label) => l.tall !== tall || (floors === "lower" && !!l.floor) || (floors === "upper" && !l.floor) || (!!hideLower && !l.floor && !l.lane);
    const r = place({ labels: model!.labels, lines, camera: C, W, H, gap, order, still, hidden });
    order = r.order;
    return r.moving;
  };
  document.fonts?.ready.then(() => {
    model?.labels.forEach((l) => (l.w = 0));
    dirty = true;
  });

  type Point = [x: number, y: number];
  let last = 0,
    floorsMove = false;
  const loop = (t: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    const b = box.getBoundingClientRect();
    // A panel that is not on the page now has no size.
    if (!model || !box.clientWidth) return;
    const off = b.bottom < 0 || b.top > innerHeight;
    if (off && !fresh && box.clientWidth === W) return;
    if (!still) {
      time += dt;
      dirty = true;
    }
    if (Math.abs(goal - gap) > 0.01) {
      gap += (goal - gap) * Math.min(1, dt * 7);
      dirty = floorsMove = true;
    } else gap = goal;
    if (dirty || box.clientWidth !== W || box.clientHeight !== H) {
      model.pose(time, gap);
      if (floorsMove) outlines.update();
      floorsMove = false;
      dirty = draw();
      // A model that turns or zooms brings something else below the mouse.
      point();
      fresh = false;
    }
  };

  // Where the mouse is while no button is down, and the view and the place that the page already knows.
  let mouse: Point | undefined,
    told = "",
    at: PointerAt;
  const point = () => {
    const now = mouse ? mouse.join() + c.dataset.cam + gap : "";
    if (now === told) return;
    told = now;
    if (!onHover) return;
    at = mouse ? placeAt(mouse) : { ...at, building: undefined };
    onHover(at);
  };

  const zoom = (f: number) => {
      // A small model can start nearer than 35 m.
      distance = Math.max(Math.min(35, far / 2), Math.min(Math.max(480, far * 1.3), distance * f));
      dirty = true;
    },
    on: Record<string, () => void> = {
      top() {
        elevation = 1.55;
        azimuth = Math.PI;
        dirty = true;
      },
      reset,
      // The plates stay in the page and only become clear, because their place is still calculated.
      labels() {
        const off = box.classList.toggle("bare"),
          b = button("labels");
        if (b) b.textContent = (off ? b.dataset.show : b.dataset.hide) ?? (off ? "Show labels" : "Hide labels");
      },
      heights() {
        heights = !heights;
        // The heights are plates too. If the names were hidden before, hide them again after it.
        if (heights) hadLabels = !box.classList.contains("bare");
        if (heights ? !hadLabels : !hadLabels && !box.classList.contains("bare")) on.labels();
        dirty = true;
      },
    };
  controls?.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button[data-a]");
    if (b && model) on[b.dataset.a!]?.();
  });

  /** A point of the window as a point of the model, on the line from the camera through it. */
  const unproject = ([x, y]: Point) => {
    const q = c.getBoundingClientRect();
    return new THREE.Vector3(((x - q.left) / q.width) * 2 - 1, 1 - ((y - q.top) / q.height) * 2, 0.5).unproject(C);
  };
  const rayAt = ([x, y]: Point) => {
    aim();
    const p = unproject([x, y]);
    return new THREE.Ray(C.position.clone(), p.sub(C.position).normalize());
  };
  const placeAt = (p: Point): PointerAt => {
    const q = c.getBoundingClientRect(),
      ray = rayAt(p);
    return { building: drawn?.pick?.(ray), ray, x: p[0] - q.left, y: p[1] - q.top };
  };
  /** The point on the ground in the middle of what the view shows. Near the horizon there is none, and it is the point that the camera looks at. */
  const middleOfView = () => {
    aim();
    const eye = C.position,
      ray = new THREE.Vector3(0, 0, 0.5).unproject(C).sub(eye).normalize();
    if (ray.y >= -0.2) return { x: cx, z: cz };
    const far = (reach() * Math.sin(elevation)) / -ray.y;
    return { x: eye.x + ray.x * far, z: eye.z + ray.z * far };
  };
  // Move the model so that the point below the pointer stays below it. The pointer goes from one place in the window to a different one.
  // It moves along the ground, the same as a map. If the pointer is near the horizon, the ground is too far away, and the model moves across the view.
  const pan = (from: Point, to: Point) => {
    const before = middleOfView(),
      q = c.getBoundingClientRect(),
      eye = C.position,
      middle = eye.y - reach() * Math.sin(elevation),
      ray = (at: Point) => unproject(at).sub(eye).normalize(),
      [a, b] = [ray(from), ray(to)];
    if (a.y < -0.2 && b.y < -0.2) {
      const [m, n] = [a, b].map((r) => r.multiplyScalar((middle - eye.y) / r.y));
      m.sub(n);
      cx += m.x;
      cz += m.z;
    } else {
      // The size of one pixel, in meters, at the point that the camera looks at.
      const u = (2 * reach() * Math.tan((C.fov * Math.PI) / 360)) / (whole?.h ?? q.height),
        dx = (to[0] - from[0]) * u;
      cx -= dx * Math.cos(azimuth);
      cz += dx * Math.sin(azimuth);
      lift = Math.max(-40, Math.min(80, lift + ((to[1] - from[1]) * u) / Math.cos(elevation)));
    }
    room ||= new THREE.Box3().setFromObject(model!.root);
    // The model stays in the middle of what the view shows, also when a panel takes a part of the view.
    const after = middleOfView(),
      into = (v: number, k: "x" | "z") => Math.max(Math.min(room!.min[k], before[k]), Math.min(Math.max(room!.max[k], before[k]), v)) - v;
    cx += into(after.x, "x");
    cz += into(after.z, "z");
    moved = dirty = true;
  };
  let pressed = false;
  c.addEventListener("pointerdown", (e) => (pressed = e.pointerType === "mouse"));
  c.addEventListener("pointerleave", () => {
    pressed = false;
    mouse = undefined;
    point();
  });
  c.addEventListener(
    "wheel",
    (e) => {
      if (!model || !(wheel === "always" || pressed || e.ctrlKey)) return;
      e.preventDefault();
      // A wheel can count in pixels, lines or pages. One step of a mouse is about 100 pixels, and a pinch gives small numbers.
      const steps = (e.deltaY * [1, 33, 400][e.deltaMode]) / 100,
        at: Point = [e.clientX, e.clientY],
        q = c.getBoundingClientRect();
      aim();
      const eye = C.position,
        ray = unproject(at).sub(eye).normalize(),
        // The point below the mouse, at the height that the camera looks at. Near the horizon there is none.
        point = ray.y < -0.2 ? ray.multiplyScalar((-reach() * Math.sin(elevation)) / ray.y).add(eye) : null;
      zoom(Math.exp(Math.max(-1, Math.min(1, steps * (e.ctrlKey && Math.abs(steps) < 0.5 ? 1 : 0.16)))));
      if (!point) return;
      // That point stays below the mouse.
      aim();
      point.project(C);
      pan([q.left + ((point.x + 1) / 2) * q.width, q.top + ((1 - point.y) / 2) * q.height], at);
    },
    { passive: false },
  );
  // One finger or the mouse turns the model. Two fingers move and zoom it, and the right mouse button or Shift moves it. A drag on the model does not scroll the page.
  const points = new Map<number, Point>(),
    span = () => {
      const [p, q] = [...points.values()];
      return Math.hypot(p[0] - q[0], p[1] - q[1]);
    },
    center = () => [0, 1].map((i) => [...points.values()].reduce((a, p) => a + p[i], 0) / points.size) as Point;
  let push = false,
    // The press that can still become a click: where it began.
    press: Point | undefined;
  // The menu of the browser would open at the end of a drag with the right button. On a Mac, Control and a click is the same button.
  c.oncontextmenu = (e) => e.preventDefault();
  c.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  c.onpointerdown = (e) => {
    if (!model) return;
    if (!points.size && e.button === 0 && !e.shiftKey && !e.ctrlKey && onPress?.(e, rayAt([e.clientX, e.clientY]))) return;
    push = e.pointerType !== "touch" && (e.button === 2 || e.button === 1 || e.shiftKey || e.ctrlKey);
    // The middle button would start the scroll mode of the browser.
    if (e.button === 1) e.preventDefault();
    c.classList.toggle("push", push);
    points.set(e.pointerId, [e.clientX, e.clientY]);
    c.setPointerCapture(e.pointerId);
    press = e.button === 0 && points.size === 1 ? [e.clientX, e.clientY] : undefined;
    mouse = undefined;
    point();
  };
  c.onpointermove = (e) => {
    const p = points.get(e.pointerId);
    // A hand moves a little during a click, and a finger more than a mouse.
    if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > (e.pointerType === "mouse" ? 4 : 10)) press = undefined;
    if (!p) {
      if (e.pointerType !== "mouse" || !model) return;
      mouse = [e.clientX, e.clientY];
      dirty = true;
      return;
    }
    const two = points.size === 2,
      was = two ? span() : 0,
      from = center();
    points.set(e.pointerId, [e.clientX, e.clientY]);
    const to = center();
    if (two || push) pan(from, to);
    if (two) {
      const now = span();
      if (was && now) zoom(was / now);
      return;
    }
    if (push) return;
    if (points.size === 1) {
      azimuth -= (e.clientX - p[0]) * 0.008;
      elevation = Math.max(0.05, Math.min(1.55, elevation + (e.clientY - p[1]) * 0.008));
      dirty = true;
    }
  };
  c.onpointerup =
    c.onpointercancel =
    c.onlostpointercapture =
      (e) => {
        const at = press;
        press = undefined;
        if (e.type === "pointerup" && at && points.has(e.pointerId)) onClick?.(placeAt(at), e);
        points.delete(e.pointerId);
        if (!points.size) c.classList.remove("push");
      };
  requestAnimationFrame(loop);
  return {
    show,
    mark(how, building) {
      drawn?.mark?.(how, building);
      dirty = true;
    },
    outline(list) {
      outlines.show(list);
      dirty = true;
    },
    refresh() {
      if (!model) return;
      countParts();
      outlines.update();
      dirty = true;
    },
    ray: (x, y) => rayAt([x, y]),
  };
}
