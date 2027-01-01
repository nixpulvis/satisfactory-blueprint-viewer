import * as THREE from "three";
import type { Vec3 } from "./shapes.js";

/** Lines that three.js draws at many places at once, as InstancedMesh does for a mesh. The renderer looks only at these fields. */
class InstancedLines extends THREE.LineSegments {
  readonly isInstancedMesh = true;
  readonly instanceColor = null;
  readonly morphTexture = null;
  constructor(
    geometry: THREE.BufferGeometry,
    material: THREE.Material | THREE.Material[],
    readonly instanceMatrix: THREE.InstancedBufferAttribute,
    override readonly count: number,
  ) {
    super(geometry, material);
  }
  override dispose() {
    (this as THREE.Object3D<THREE.Object3DEventMap & { dispose: object }>).dispatchEvent({ type: "dispose" });
  }
}

const matricesOf = (o: THREE.InstancedMesh) =>
  Array.from({ length: o.count }, (_, i) => {
    const m = new THREE.Matrix4();
    o.getMatrixAt(i, m);
    return m;
  });

/**
 * Draw a shape at many places without a copy for each place. Hundreds of factories then draw as fast as one.
 * The parts of the shape must not move. The new parts share the geometry of the shape.
 */
export function repeat(group: THREE.Object3D, shape: THREE.Object3D, places: Vec3[]) {
  if (!places.length) return;
  shape.updateMatrixWorld(true);
  const back = shape.matrixWorld.clone().invert(),
    spots = places.map((at) => new THREE.Matrix4().makeTranslation(...at));
  shape.traverseVisible((o) => {
    const lines = o instanceof THREE.LineSegments;
    if (!lines && !(o instanceof THREE.Mesh)) return;
    const own = back.clone().multiply(o.matrixWorld),
      inner = o instanceof THREE.InstancedMesh ? matricesOf(o).map((m) => m.premultiply(own)) : [own],
      all = spots.flatMap((s) => inner.map((m) => new THREE.Matrix4().multiplyMatrices(s, m)));
    const data = new THREE.InstancedBufferAttribute(new Float32Array(all.length * 16), 16);
    all.forEach((m, i) => m.toArray(data.array, i * 16));
    let part: InstancedLines | THREE.InstancedMesh;
    if (lines) part = new InstancedLines(o.geometry, o.material, data, all.length);
    else {
      part = new THREE.InstancedMesh(o.geometry, o.material, 0);
      part.instanceMatrix = data;
      part.count = all.length;
    }
    // The copies can be far from each other, thus the space of the first one says nothing.
    part.frustumCulled = false;
    part.renderOrder = o.renderOrder;
    group.add(part);
  });
}
