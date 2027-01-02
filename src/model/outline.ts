import * as THREE from "three";

/** What `viewer.outline` draws: one line around all of these parts together, in one color. */
export interface Outline {
  /** Belts, lifts, splitters, buildings or anything else in the model. If a part is only lines, such as the box around a factory, they get this color and are thicker. */
  parts: readonly THREE.Object3D[];
  color: number;
}

/** The width of a line in pixels. Between it and the part there is a dark gap of the same width, so that a part with the color of its line is still easy to see. */
const WIDTH = 1.5,
  GAP = 0x14151a;

/** The places on circles around a point, in pixels. Each one is at [x, y]. */
const around = (radius: number, count: number) =>
  Array.from({ length: count }, (_, k) => {
    const a = (k / count) * 2 * Math.PI;
    return [Math.cos(a) * radius, Math.sin(a) * radius].map((v) => v.toFixed(4)).join();
  });
/** One look at the picture of the parts, `silhouettes`, for each of these places. */
const looks = (places: string[], look: (sample: string) => string) => places.map((at) => look(`texture2D(silhouettes, spot + vec2(${at}) * pixel)`)).join("\n");

/**
 * Makes the lines from a picture that has only the parts, each in the flat color of its line. A point is on a line if it is near a part, and in the
 * gap if it is even nearer. Thus this takes the same time for one belt and for hundreds. Alpha is from 0.5 to 1, and the color with more is on top.
 */
const EDGES = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: `varying vec2 spot;
void main() {
  spot = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,
  fragmentShader: `uniform sampler2D silhouettes;
uniform vec2 pixel;
uniform vec3 gap;
varying vec2 spot;
float covered(float a) { return min(1.0, a * 2.0); }
void main() {
  float part = covered(texture2D(silhouettes, spot).a);
  vec4 line = vec4(0.0), c;
  float near = 0.0;
${looks([...around(2 * WIDTH, 16), ...around(1.5 * WIDTH, 8)], (sample) => `  c = ${sample}; if (c.a > line.a) line = c;`)}
${looks(around(WIDTH, 12), (sample) => `  near = max(near, ${sample}.a);`)}
  near = covered(near);
  float there = max(covered(line.a), near);
  vec3 color = mix(line.a > 0.0 ? line.rgb / line.a : gap, gap, near);
  gl_FragColor = vec4(color, 1.0) * there * (1.0 - part);
}`,
};

/** The lines of a part that is only lines: each one four more times, a little to each side. The size on the screen stays the same at any zoom. */
function thickLines(color: number, rest: { value: THREE.Vector2 }) {
  return ["0.5,0.0", "-0.5,0.0", "0.0,0.5", "0.0,-0.5"].map((by) => {
    const m = new THREE.LineBasicMaterial({ color });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.rest = rest;
      shader.vertexShader =
        "uniform vec2 rest;\n" + shader.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>\ngl_Position.xy += vec2(${by}) * rest * gl_Position.w;`);
    };
    m.customProgramCacheKey = () => by;
    return m;
  });
}

/** The outlines in a viewer. */
export class Outlines {
  /** The thick lines, which are a part of the model. */
  readonly root = new THREE.Group();
  private list: readonly Outline[] = [];
  /** The parts alone, in the flat colors of their lines. */
  readonly silhouettes = new THREE.Scene();
  private target: THREE.WebGLRenderTarget | undefined;
  /** One pixel in the picture, and how much wider than one pixel of the screen a thick line is, each as a part of the view. */
  private readonly pixel = { value: new THREE.Vector2() };
  private readonly rest = { value: new THREE.Vector2() };
  private readonly edges = new THREE.ShaderMaterial({ ...EDGES, uniforms: { silhouettes: { value: null }, pixel: this.pixel, gap: { value: new THREE.Color(GAP) } } });
  private readonly screen = new THREE.Scene().add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.edges));
  private readonly flat = new Map<string, THREE.Material>();
  private readonly thick = new Map<number, THREE.Material[]>();

  constructor() {
    this.silhouettes.matrixWorldAutoUpdate = false;
    (this.screen.children[0] as THREE.Mesh).frustumCulled = false;
  }

  show(list: readonly Outline[]) {
    this.list = list;
    this.update();
  }
  /** Look again at where the parts are. */
  update() {
    // The shapes belong to the model.
    this.silhouettes.clear();
    this.root.clear();
    this.list.forEach(({ parts, color }, i) => {
      const flat = this.flatOf(color, 0.5 + (0.5 * (i + 1)) / this.list.length),
        add = (o: THREE.Object3D, source: THREE.Object3D, order: number) => {
          o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false;
          o.matrixWorld.copy(source.matrixWorld);
          o.renderOrder = order;
          return o;
        };
      for (const part of parts) {
        part.updateWorldMatrix(true, true);
        if (part instanceof THREE.Line) {
          const Lines = part.constructor as typeof THREE.Line;
          for (const m of this.thickOf(color)) this.root.add(add(new Lines(part.geometry, m), part, 19));
        } else
          part.traverseVisible((o) => {
            // The items on a belt move, and are not a part of it.
            if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh)) this.silhouettes.add(add(new THREE.Mesh(o.geometry, flat), o, i));
          });
      }
    });
  }
  /** Before the model: draw the parts alone, in a picture of their own. The size is in pixels of the page, and `ratio` is how many the screen has for each one. */
  prepare(renderer: THREE.WebGLRenderer, camera: THREE.Camera, width: number, height: number, ratio: number) {
    this.rest.value.set(2 / width, 2 / height).multiplyScalar(Math.max(0, WIDTH - 1 / ratio));
    if (!this.silhouettes.children.length) return;
    const size = [width * ratio, height * ratio].map(Math.floor) as [number, number];
    this.target ??= new THREE.WebGLRenderTarget(...size, { samples: 4, depthBuffer: false });
    this.target.setSize(...size);
    this.pixel.value.set(1 / width, 1 / height);
    this.edges.uniforms.silhouettes.value = this.target.texture;
    renderer.setRenderTarget(this.target);
    renderer.render(this.silhouettes, camera);
    renderer.setRenderTarget(null);
  }
  /** After the model: draw the lines over it. */
  finish(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
    if (!this.silhouettes.children.length) return;
    renderer.autoClear = false;
    renderer.render(this.screen, camera);
    renderer.autoClear = true;
  }
  /** The flat color of a part, with its alpha in it. */
  private flatOf(color: number, alpha: number) {
    const key = `${color} ${alpha}`;
    if (!this.flat.has(key))
      this.flat.set(
        key,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(alpha),
          opacity: alpha,
          transparent: true,
          blending: THREE.NoBlending,
          depthTest: false,
          depthWrite: false,
          side: THREE.DoubleSide,
          forceSinglePass: true,
        }),
      );
    return this.flat.get(key)!;
  }
  private thickOf(color: number) {
    if (!this.thick.has(color)) this.thick.set(color, thickLines(color, this.rest));
    return this.thick.get(color)!;
  }
}
