// The buildings and the parts of the game that are not machines: generators, stations, tubes, signs, rails, lamps and more.
// Each function adds one part to a group. The sizes are in meters, y is up, and turns are quarter turns.
import * as THREE from "three";
import { LINE, MAT, signMaterial as sign, type MaterialName } from "./materials.js";
import { beam, box, chain, drum, ramp, turned, type Vec3 } from "./shapes.js";

type Group = THREE.Object3D;

export const PARTS = {
  // A pipe that goes straight up, from the height y0 to y1.
  standpipe: (g: Group, x: number, z: number, y0: number, y1: number) => box(g, 1.5, y1 - y0, 1.5, x, (y0 + y1) / 2, z, MAT.pipe),
  split4: (g: Group, x: number, y: number, z: number) => box(g, 4, 2, 4, x, y + 1, z, MAT.splitter, 1),
  merge4: (g: Group, x: number, y: number, z: number) => box(g, 4, 2, 4, x, y + 1, z, MAT.splitter, 1),
  // A coal generator, 10 x 26 m. The two ports are on the front, 11 m from the center.
  coal: (g: Group, x: number, y: number, z: number, turns?: number) => {
    const h = turned(g, x, y, z, turns);
    box(h, 10, 1, 26, 0, 0.5, 0.5, MAT.dark);
    box(h, 9.8, 8, 14.5, 0, 5, -5.2, MAT.gen, 1);
    box(h, 8, 3.8, 11, 0, 2.9, 7.6, MAT.gen, 1);
    drum(h, 1.3, 9, 31.4, 2.8, -8.75, MAT.gen);
    drum(h, 1.45, 31.4, 32, 2.8, -8.75, MAT.dark);
    [-2, 2].forEach((k) => box(h, 2.4, 2.4, 0.4, k, 1.6, -12.5, MAT.dark));
  },
  // A fuel generator, 20 x 20 m with cut corners. The one port is on the front.
  fuel: (g: Group, x: number, y: number, z: number, turns?: number) => {
    const h = turned(g, x, y, z, turns);
    drum(h, 10.6, 0, 1, 0, 0, MAT.dark, 8);
    drum(h, 10.4, 1, 5.5, 0, 0, MAT.gen, 8);
    drum(h, 7, 5.5, 11, 0, 0, MAT.gen, 8);
    drum(h, 1.2, 11, 26, 0, 0, MAT.gen);
    drum(h, 3.2, 14.6, 16.6, 0, 0, MAT.gen);
    drum(h, 1.35, 26, 26.6, 0, 0, MAT.dark);
    box(h, 2.4, 2.4, 0.6, 0, 1.75, -9.8, MAT.dark);
  },
  // A miner, 6 x 14 m. x and z are those of its node, and the belt comes out toward +z. The tower is at the back. m is the mark, which changes the heights a little.
  miner: (g: Group, x: number, y: number, z: number, m: number) => {
    const low = m === 3 ? 6 : 4,
      top = [16.3, 17.5, 17.5][m - 1],
      s = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: THREE.Material) =>
        box(g, x1 - x0, y1 - y0, z1 - z0, x + (x0 + x1) / 2, y + (y0 + y1) / 2, z + (z0 + z1) / 2, c, 1);
    s(-3, 0, -5, 3, 0.8, 9, MAT.dark);
    s(-2.8, 0.8, 4.4, 2.8, low, 8.8, MAT.steel);
    s(-3, 0.8, -5, 3, low, 4.4, MAT.steel);
    s(-2.6, low, -4.6, 2.6, top - 2, 3.6, MAT.steel);
    s(-2.75, low + 3.5, -4.75, 2.75, low + 4.7, 3.75, MAT.or);
    s(-1.9, top - 2, -3.8, 1.9, top, 2.6, MAT.steel);
    s(0.8, top, -0.3, 1.8, 18.2, 0.7, MAT.dark);
    s(-1.2, 0.8, 8.5, 1.2, 3, 9, MAT.dark);
  },
  // A Large Fan, 4 x 4 x 2 m, that looks toward +z. x, y and z are those of its middle.
  fan: (g: Group, x: number, y: number, z: number) => {
    box(g, 4, 4, 1.4, x, y, z - 0.3, MAT.slate, 1);
    const o = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 24), MAT.dark),
      r = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 8, 28), MAT.or);
    o.rotation.x = Math.PI / 2;
    o.position.set(x, y, z + 0.25);
    r.position.set(x, y, z + 0.5);
    g.add(o, r);
    [0, 1, 2].forEach((k) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.55, 0.12), MAT.post);
      b.position.set(x, y, z + 0.55);
      b.rotation.z = (k * Math.PI) / 3 + 0.3;
      g.add(b);
    });
  },
  // A water extractor, 20 x 18 m. The port is on the front.
  ext: (g: Group, x: number, y: number, z: number, turns?: number) => {
    const h = turned(g, x, y, z, turns);
    box(h, 20, 1.4, 18, 0, 0.3, 4, MAT.dark);
    box(h, 19, 2, 17, 0, 2, 4, MAT.ext, 1);
    box(h, 9.5, 8, 11, -0.25, 7, 0.6, MAT.ext, 1);
    [-6, 6].forEach((k) => drum(h, 2.6, 3, 7, k, 9, MAT.ext));
  },
  b: (g: Group, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: MaterialName) =>
    box(g, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, MAT[m], m !== "light" && y1 - y0 > 0.15),
  path: (g: Group, p: Vec3[]) => {
    const c = chain(p),
      L = c.getLength();
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, Math.ceil(L * 1.5), 1, 14), MAT.tube));
    const n = Math.max(2, Math.round(L / 3));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(0.999, Math.max(0.001, i / n)),
        o = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.09, 6, 20), MAT.dark),
        a = c.getPointAt(u);
      o.position.copy(a);
      o.lookAt(a.clone().add(c.getTangentAt(u)));
      g.add(o);
    }
  },
  // A Hypertube Regulator. ax is the axis of the tube.
  reg: (g: Group, x: number, y: number, z: number, ax: string) => {
    const h = new THREE.Group(),
      c = (r: number, a: number, b: number, m: THREE.Material) => {
        const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, b - a, 24), m);
        q.position.y = (a + b) / 2;
        h.add(q);
      };
    c(1.32, -1.2, 1.2, MAT.dark);
    c(1.45, -1.35, -0.95, MAT.or);
    c(1.45, 0.95, 1.35, MAT.or);
    c(1.38, -0.12, 0.12, MAT.light);
    h.position.set(x, y, z);
    if (ax === "x") h.rotation.z = Math.PI / 2;
    g.add(h);
  },
  // A branch or a junction: one short, thick tube for each opening.
  split: (g: Group, x: number, y: number, z: number, ds: Vec3[]) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(1.2, 18, 12), MAT.or);
    o.position.set(x, y, z);
    g.add(o);
    ds.forEach((d) => {
      const v = new THREE.Vector3(...d),
        h = new THREE.Group(),
        add = (r: number, a: number, b: number, m: THREE.Material) => {
          const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, b - a, 20), m);
          q.rotation.x = Math.PI / 2;
          q.position.z = (a + b) / 2;
          h.add(q);
        };
      add(1.2, 0, 2.1, MAT.or);
      add(1.38, 2.1, 2.5, MAT.slate);
      const w = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1.9), MAT.dark);
      w.position.set(0, 1.2, 1.05);
      h.add(w);
      h.position.set(x, y, z);
      h.lookAt(new THREE.Vector3(x, y, z).add(v));
      g.add(h);
    });
  },
  // way is 0 for a tube along x, 1 for a tube along z, and 2 for a tube that goes up.
  ring: (g: Group, x: number, y: number, z: number, m: MaterialName, way = 0) => {
    const o = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.28, 8, 24), MAT[m]);
    if (way === 2) o.rotation.x = Math.PI / 2;
    else o.rotation.y = way ? 0 : Math.PI / 2;
    o.position.set(x, y, z);
    g.add(o);
  },
  // A Straight Arrow, a pattern in the middle of one foundation. y is the top of the foundation, and d is the direction: 0 = +x, 1 = +z, 2 = -x, 3 = -z.
  arrow: (g: Group, x: number, y: number, z: number, d: number) => {
    const h = turned(g, x, y + 0.03, z, -d);
    box(h, 3.4, 0.04, 0.8, -0.6, 0, 0, MAT.or);
    [-1, 1].forEach((k) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.8), MAT.or);
      o.position.set(0.95, 0, k * 0.72);
      o.rotation.y = (k * Math.PI) / 4;
      h.add(o);
    });
  },
  sign: (g: Group, x: number, y: number, z: number, w: number, h: number, t: string) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sign(t));
    o.rotation.y = Math.PI / 2;
    o.position.set(x + 0.13, y, z);
    g.add(o);
    box(g, 0.24, h + 0.2, w + 0.2, x, y, z, MAT.dark);
  },
  rail: (g: Group, x0: number, z0: number, x1: number, z1: number, y: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(1, Math.round(L / 4)),
      X = x1 !== x0;
    for (let i = 0; i <= n; i++) box(g, 0.14, 1.1, 0.14, x0 + ((x1 - x0) * i) / n, y + 0.55, z0 + ((z1 - z0) * i) / n, MAT.post);
    box(g, X ? L : 0.16, 0.1, X ? 0.16 : L, (x0 + x1) / 2, y + 1.12, (z0 + z1) / 2, MAT.or);
    box(g, X ? L : 0.05, 0.8, X ? 0.05 : L, (x0 + x1) / 2, y + 0.6, (z0 + z1) / 2, MAT.glass);
  },
  // A sign that faces the back.
  signz: (g: Group, x: number, y: number, z: number, w: number, h: number, t: string) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sign(t));
    o.position.set(x, y, z + 0.13);
    g.add(o);
    box(g, w + 0.2, h + 0.2, 0.24, x, y, z, MAT.dark);
  },
  // A railway along a list of points: two rails on ties.
  rails: (g: Group, p: Vec3[]) => {
    const c = chain(p),
      L = c.getLength(),
      n = Math.round(L / 1.6),
      ties = new THREE.InstancedMesh(new THREE.BoxGeometry(4.6, 0.25, 0.7), MAT.dark, n),
      o = new THREE.Object3D(),
      side: Vec3[][] = [[], []];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        a = c.getPointAt(u);
      o.position.set(a.x, a.y + 0.13, a.z);
      o.lookAt(o.position.clone().add(c.getTangentAt(u)));
      o.updateMatrix();
      ties.setMatrixAt(i, o.matrix);
    }
    g.add(ties);
    const k = p.length > 2 ? 24 : 1;
    for (let i = 0; i <= k; i++) {
      const u = Math.min(0.9999, Math.max(0.0001, i / k)),
        a = c.getPointAt(u),
        t = c.getTangentAt(u);
      side.forEach((s, j) => s.push([a.x + (j ? 1 : -1) * 1.5 * t.z, a.y + 0.4, a.z - (j ? 1 : -1) * 1.5 * t.x]));
    }
    side.forEach((s) => g.add(new THREE.Mesh(new THREE.TubeGeometry(chain(s), k * 2, 0.2, 6), MAT.steel)));
  },
  // A train station or a platform, 16 m along the track and 34 m across. The openings are on the back.
  plat: (g: Group, x: number, y: number, z: number, turns: number | undefined, kind: string) => {
    const h = turned(g, x, y, z, turns),
      st = kind === "station";
    PARTS.rails(h, [
      [-8, 0, 0],
      [8, 0, 0],
    ]);
    [-1, 1].forEach((k) => box(h, 15.8, 1, 13.4, 0, 0.5, k * 10.2, MAT.dark));
    if (st) {
      [-1, 1].forEach((k) => {
        box(h, 15.8, 3.4, 9, 0, 2.7, k * 12.2, MAT.plat, 1);
        [-6.5, 6.5].forEach((u) => box(h, 1.2, 13, 1.2, u, 10.9, k * 15.6, MAT.plat, 1));
      });
      box(h, 15.8, 1.4, 34, 0, 18, 0, MAT.roof, 1);
      box(h, 15.9, 0.7, 34.1, 0, 19, 0, MAT.or, 1);
      return;
    }
    if (kind === "fluid") [-3.7, 3.7].forEach((u) => drum(h, 3.4, 1, 10, u, 12.6, MAT.ext));
    else box(h, 13, 8, 8.4, 0, 5, 12.4, MAT.plat, 1);
    box(h, 15, 3.4, 5, 0, 2.7, -13.6, MAT.plat, 1);
    [-6.8, 6.8].forEach((u) => {
      [-10, 7].forEach((w) => box(h, 0.9, 12, 0.9, u, 7, w, MAT.slate, 1));
      box(h, 0.9, 0.9, 18, u, 13, -1.5, MAT.slate, 1);
    });
    box(h, 14.5, 0.9, 2.4, 0, 13, 0, MAT.or, 1);
    [-3, 3].forEach((u) => [1, 5].forEach((v) => box(h, 2, 1.6, 0.6, u, v, 16.8, MAT.dark)));
  },
  // An industrial storage container, 5 x 11 x 8 m, and an industrial fluid buffer, 14 x 14 x 12 m.
  cont: (g: Group, x: number, y: number, z: number) => {
    box(g, 5, 8, 10.6, x, y + 4, z, MAT.or, 1);
    [-3.4, 0, 3.4].forEach((k) => box(g, 5.15, 8.1, 0.5, x, y + 4.05, z + k, MAT.dark));
    [-1, 1].forEach((k) => [1, 5].forEach((v) => box(g, 2.2, 1.8, 0.5, x, y + v, z + k * 5.3, MAT.dark)));
  },
  // A Dimensional Depot Uploader, 5 x 9 m, with its opening at the end with the larger z. The game shows the glow behind a window.
  // An AWESOME Sink. x and z are those of its input and of its middle. The body is a simple shape with the real size.
  sink: (g: Group, x: number, y: number, z: number) => {
    const m = x - 2;
    box(g, 16, 1, 14, m, y + 0.5, z, MAT.dark, 1);
    box(g, 14, 8.5, 11.5, m, y + 5.2, z + 0.75, MAT.slate, 1);
    box(g, 14.3, 1.4, 11.8, m, y + 7.6, z + 0.75, MAT.or, 1);
    drum(g, 3.4, y + 9.4, y + 21, m, z + 0.75, MAT.slate);
    drum(g, 3.7, y + 21, y + 24, m, z + 0.75, MAT.or);
    box(g, 3, 2.6, 0.5, x, y + 1.6, z - 5, MAT.dark, 1);
  },
  // The HUB, 14 x 26 m. x and z are those of its origin, and the front is toward -x. The large parts are at the places of the solid boxes in the game file.
  // The cabin is in the middle, the platform is above the burners at -z, and the shuttle stands at +z between two arms. The shuttle is a simple shape.
  hq: (g: Group, x: number, y: number, z: number) => {
    const s = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) =>
      box(g, x1 - x0, y1 - y0, z1 - z0, x + (x0 + x1) / 2, y + (y0 + y1) / 2, z + (z0 + z1) / 2, m, 1);
    s(-7, 0, -12.8, 5.6, 0.6, 12.8, MAT.dark);
    s(-4.5, 1.2, -8.7, 5.1, 4.8, 0, MAT.steel);
    s(-4.6, 4.9, -8.9, 5.2, 5.5, 0.4, MAT.or);
    s(-4.7, 1.3, -5.9, -4.5, 3.9, -4, MAT.light);
    [-1.9, 1.9].forEach((k) => s(k - 1.4, 0.6, -12.3, k + 1.4, 3.4, -9.7, MAT.gen));
    s(-4.2, 8.1, -12.1, 4.2, 8.4, -7.3, MAT.slate);
    [-4.1, 4.1].forEach((k) => [-11.9, -7].forEach((q) => s(k - 0.25, 0.6, q - 0.25, k + 0.25, 8.1, q + 0.25, MAT.post)));
    s(-4.9, 0.9, -8.2, -4.3, 8.4, -7.6, MAT.or);
    s(-4.3, 0.6, 4.8, 4.3, 5, 9, MAT.slate);
    s(-4.3, 4.2, 0, 4.3, 4.8, 5.8, MAT.slate);
    [-3.4, 3.4].forEach((k) => (s(k - 0.4, 5, 5, k + 0.4, 9, 11, MAT.post), s(k - 0.3, 9, 7.4, k + 0.3, 15.5, 9.4, MAT.or)));
    drum(g, 2.2, y + 5.4, y + 8, x, z + 8.4, MAT.dark);
    drum(g, 2.7, y + 8, y + 23, x, z + 8.4, MAT.steel);
    drum(g, 2.75, y + 17, y + 18.4, x, z + 8.4, MAT.or);
    drum(g, 1.7, y + 23, y + 28, x, z + 8.4, MAT.steel);
  },
  depot: (g: Group, x: number, y: number, z: number) => {
    box(g, 5, 4.4, 9, x, y + 2.2, z, MAT.slate, 1);
    box(g, 5.1, 2.2, 4.6, x, y + 2.5, z, MAT.alien);
    box(g, 2.2, 1.8, 0.3, x, y + 1, z + 4.5, MAT.dark);
  },
  tank: (g: Group, x: number, y: number, z: number) => {
    drum(g, 6.9, y, y + 1, x, z, MAT.dark);
    drum(g, 6.7, y + 1, y + 11, x, z, MAT.ext);
    drum(g, 4, y + 11, y + 12, x, z, MAT.dark);
  },
  // An engine or a freight car, 16 m long with the gap.
  car: (g: Group, x: number, y: number, z: number, engine?: boolean | number) => {
    box(g, 15, 0.8, 4.4, x, y + 1.3, z, MAT.dark);
    [-5, 5].forEach((k) => box(g, 3, 0.9, 3.6, x + k, y + 0.8, z, MAT.dark));
    if (engine) {
      box(g, 13, 4.2, 4.6, x - 0.8, y + 3.8, z, MAT.or, 1);
      box(g, 2, 2.6, 4.4, x + 6.6, y + 3, z, MAT.or, 1);
      box(g, 0.3, 1.4, 3.8, x + 5.8, y + 5, z, MAT.glassf);
    } else box(g, 14, 4, 4.8, x, y + 3.8, z, MAT.steel, 1);
  },
  // A signal on a joint. dir is the direction of the train, in quarter turns from x to z. The signal stands on the right side of the track.
  // A block signal has one light, and a path signal has two.
  sig: (g: Group, x: number, y: number, z: number, path: boolean | number, dir: number) => {
    const X = x + [0, -3.4, 0, 3.4][dir],
      Z = z + [3.4, 0, -3.4, 0][dir];
    box(g, 0.35, 6, 0.35, X, y + 3, Z, MAT.post);
    box(g, 1.3, path ? 3 : 1.7, 1.3, X, y + 6.4, Z, MAT.dark);
    (path ? [0.7, -0.7] : [0]).forEach((k) => box(g, 1.4, 0.8, 1.4, X, y + 6.4 + k, Z, path ? MAT.light : MAT.or));
  },
  // A ramp that goes up along x: length l, height h and width w. If down is true, it goes down.
  ramp: (g: Group, x: number, y: number, z: number, l: number, h: number, w: number, down: boolean | number, m: MaterialName = "conc") => ramp(g, x, y, z, l, h, w, MAT[m], !!down),
  // A pillar support: a square block that is w0 wide at its base and w1 wide at its top.
  frus: (g: Group, x: number, y: number, z: number, h: number, w0: number, w1: number, m: MaterialName) => {
    const q = new THREE.CylinderGeometry(w1 * Math.SQRT1_2, w0 * Math.SQRT1_2, h, 4, 1).toNonIndexed();
    q.computeVertexNormals();
    const o = new THREE.Mesh(q, MAT[m]),
      e = new THREE.LineSegments(new THREE.EdgesGeometry(q), LINE.edge);
    [o, e].forEach((k) => (k.position.set(x, y + h / 2, z), (k.rotation.y = Math.PI / 4), g.add(k)));
  },
  // A ruler: a vertical line with a short bar at each height in ys.
  dim: (g: Group, x: number, z: number, ys: number[]) => {
    const y0 = ys[0],
      y1 = ys.at(-1)!;
    box(g, 0.22, y1 - y0, 0.22, x, (y0 + y1) / 2, z, MAT.steel);
    ys.forEach((y) => box(g, 2.4, 0.22, 0.22, x + 0.6, y, z, MAT.steel));
  },
  // A street light. The pole goes back near its top, and then a long arm goes forward in the direction d: 0 = +x, 1 = +z, 2 = -x, 3 = -z. The sizes are from the game file.
  lamp: (g: Group, x: number, y: number, z: number, d = 0) => {
    const [a, b] = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ][d],
      at = (k: number, up: number): Vec3 => [x + a * k, y + up, z + b * k];
    beam(g, at(0, 0), at(0, 7.9), 0.4, MAT.post);
    beam(g, at(0, 7.8), at(-1.6, 9.4), 0.4, MAT.post);
    beam(g, at(-1.6, 9.4), at(6, 10.3), 0.35, MAT.post);
    box(g, a ? 1.3 : 0.7, 0.35, a ? 0.7 : 1.3, ...at(6.4, 10.2), MAT.light);
  },
  // A wall mounted flood light that points straight down. z is the front of the wall, and the light goes forward to +z. The sizes are from the game file.
  flood: (g: Group, x: number, y: number, z: number) => {
    box(g, 1.6, 1.4, 0.4, x, y, z + 0.2, MAT.post);
    box(g, 0.5, 0.3, 1.4, x, y - 0.3, z + 1, MAT.post);
    box(g, 7.8, 0.6, 3.5, x, y - 0.3, z + 3.3, MAT.dark);
    box(g, 7.2, 0.12, 2.9, x, y - 0.66, z + 3.3, MAT.light);
  },
  pole: (g: Group, x: number, y: number, z: number, h: number) => {
    box(g, 0.4, h, 0.4, x, y + h / 2, z, MAT.power);
    box(g, 1.4, 0.35, 1.4, x, y + h, z, MAT.power);
  },
  beam: (g: Group, a: Vec3, b: Vec3, w: number, m: MaterialName) => beam(g, a, b, w, MAT[m]),
  // A wall outlet. d is the axis that it points along.
  outlet: (g: Group, x: number, y: number, z: number, d: string) => box(g, d === "x" ? 0.4 : 0.8, 0.8, d === "z" ? 0.4 : 0.8, x, y, z, MAT.power),
  wire: (g: Group, a: Vec3, b: Vec3) => {
    const m = a.map((v, i) => (v + b[i]) / 2);
    m[1] -= 1;
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...m), new THREE.Vector3(...b)), 12, 0.08, 5), MAT.path),
    );
  },
  quad: (g: Group, a: Vec3, b: Vec3, c: Vec3, e: Vec3, m: MaterialName) => {
    const q = new THREE.BufferGeometry();
    q.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...e], 3));
    q.computeVertexNormals();
    g.add(new THREE.Mesh(q, MAT[m]));
    const l = new THREE.BufferGeometry();
    l.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...b, ...c, ...c, ...e, ...e, ...a], 3));
    g.add(new THREE.LineSegments(l, LINE.frame));
  },
  man: (g: Group, x: number, y: number, z: number) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.3, 10), MAT.or),
      h = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), MAT.dark);
    o.position.set(x, y + 0.65, z);
    h.position.set(x, y + 1.55, z);
    g.add(o, h);
  },
};
