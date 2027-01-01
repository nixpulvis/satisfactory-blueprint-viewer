// Where the power lines join the buildings.
import * as THREE from "three";
import { MATERIALS, type Vec3 } from "../model/index.js";
import { kindOf, type Kind } from "./catalog.js";
import type { BuildingData } from "./building-data.js";

/**
 * The places where a wire can join each type of building, as the building sees them, in meters.
 * tools/joints.mjs measured them from the wires in blueprints that the game saved.
 */
const JOINTS: Record<string, Vec3[]> = {
  AssemblerMk1: [[4.85, 6.75, 0.75]],
  Blender: [[-8.8, 10.95, -6.9]],
  CeilingLight: [[0, -0.6, -6]],
  ConstructorMk1: [[2.1, 6.85, -4.7]],
  Converter: [[5.25, 5.1, -7.65]],
  DroneStation: [[9.75, 13.8, -8.5]],
  ElevatorFloorStop: [[4.2, 3.22, -1.85]],
  FloodlightPole: [[-1.4, 7.8, 0]],
  FloodlightWall: [[0.3, -0.9, 0]],
  FoundryMk1: [[4.2, 5.55, -3.6]],
  GeneratorCoal: [[-2.65, 9.4, -13.1]],
  GeneratorFuel: [[0, 9.2, 5.4]],
  GeneratorNuclear: [[-6.6, 8.9, -19]],
  HadronCollider: [[18.35, 6.15, -8.75]],
  LightsControlPanel: [
    [-0.85, 2.35, 0],
    [0.8, 2.7, 0],
  ],
  ManufacturerMk1: [[8.4, 10.15, 4.95]],
  OilRefinery: [[0, 18.7, -9.7]],
  Packager: [[2.2, 10.75, -0.5]],
  PipeHyperStart: [[-1.8, 2.5, 0]],
  PipelinePump: [[1.8, 1.1, 0.45]],
  PipelinePumpMk2: [[1.15, 0.5, -1.4]],
  PowerPoleMk1: [[0, 7, 0]],
  PowerPoleMk2: [[0, 7.6, 0]],
  PowerPoleMk3: [[0, 8.85, 0]],
  PowerPoleWall: [[0.8, 0, 0]],
  PowerPoleWallDouble: [
    [0.7, 0, 0],
    [-0.7, 0, 0],
  ],
  PowerStorageMk1: [[0, 11.5, -3.2]],
  PowerSwitch: [
    [0.85, 2.95, 0],
    [-0.85, 2.95, 0],
  ],
  PriorityPowerSwitch: [
    [0.85, 2.95, 0],
    [-0.85, 2.95, 0],
  ],
  QuantumEncoder: [[8.6, 4.8, -20.3]],
  ResourceSink: [[-3.6, 9, -3.2]],
  SmelterMk1: [[2.2, 4.8, -3.1]],
  StreetLight: [[0, 9.49, -1.73]],
  TrainStation: [[-0.25, 18.8, -16.65]],
  TruckStation: [[-2.5, 10.7, -9.95]],
  WaterPump: [[-5.95, 10.45, 3.2]],
};

/** The places on a building where a wire can join it. It is empty if nobody measured this type. */
export const jointsOf = (type: string): Vec3[] => JOINTS[type] ?? JOINTS[type.replace(/_Mk\d$/, "")] ?? [];

/** Where a wire probably joins a building that is not in the list. */
function guessOf({ shape: s }: Kind): Vec3 {
  const h = s.is === "pole" || s.is === "blocks" ? s.h : s.is === "machine" ? s.h * 0.65 : s.is === "box" ? (s.mid ? 0 : s.h) : s.is === "part" ? 8 : 1;
  return [0, h, 0];
}

/** How far the end of a wire can be from a place in the list and still belong to it. */
const NEAR = 1.5;

export interface Wiring {
  /** The places on each building where a wire can join it, by the id of the building. */
  joints: Map<string, THREE.Vector3[]>;
  /** The two ends of each wire. An end on a building is the same object as its place in `joints`, so both move together. */
  ends: Map<BuildingData, [THREE.Vector3, THREE.Vector3]>;
}

export const matrixOf = ({ position, rotation, scale }: BuildingData) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion(...rotation), new THREE.Vector3(...scale));

/** Find where each wire joins its two buildings. */
export function wiring(buildings: BuildingData[]): Wiring {
  const placed = new Map(buildings.map((b) => [b.id, matrixOf(b)])),
    joints: Wiring["joints"] = new Map(),
    ends: Wiring["ends"] = new Map(),
    typeOf = new Map(buildings.map((b) => [b.id, b.type])),
    wires = buildings.filter((b) => b.wire),
    // Older files have only the second end of a wire. That gives the place on each type of building, and thus the first end too.
    learned = new Map<string, THREE.Vector3>();
  for (const { id, type } of buildings) {
    const list = jointsOf(type);
    if (list.length)
      joints.set(
        id,
        list.map((p) => new THREE.Vector3(...p).applyMatrix4(placed.get(id)!)),
      );
  }
  for (const { wire, position } of wires) {
    const [, id] = wire!,
      at = placed.get(id);
    if (at) learned.set(typeOf.get(id)!, new THREE.Vector3(...position).applyMatrix4(at.clone().invert()));
  }
  /** The place on a building for the end of a wire. exact says that the file has this end, and not only a place near it. */
  const join = (id: string, end: THREE.Vector3, exact: boolean) => {
    if (!placed.has(id)) return end;
    const list = joints.get(id) ?? [],
      nearest = [...list].sort((a, b) => a.distanceTo(end) - b.distanceTo(end))[0];
    if (nearest && (nearest.distanceTo(end) < NEAR || (!exact && jointsOf(typeOf.get(id)!).length))) return nearest;
    joints.set(id, [...list, end]);
    return end;
  };
  for (const b of wires) {
    const [from, to] = b.wire!,
      [first, last] = b.line ?? [undefined, b.position],
      at = placed.get(from),
      second = join(to, new THREE.Vector3(...last), !!b.line);
    if (first) ends.set(b, [join(from, new THREE.Vector3(...first), true), second]);
    else if (at) {
      const type = typeOf.get(from)!,
        // Of two places in the list, the wire uses the one on its side.
        start = jointsOf(type).length ? second.clone() : (learned.get(type)?.clone() ?? new THREE.Vector3(...guessOf(kindOf(type)))).applyMatrix4(at);
      ends.set(b, [join(from, start, false), second]);
    }
  }
  return { joints, ends };
}

const RADIUS = 0.4,
  SMALLEST = 0.25,
  UP = new THREE.Vector3(0, 1, 0),
  disc = new THREE.CylinderGeometry(RADIUS, RADIUS, 0.2, 16);

/** A flat triangle of a building, and the direction out of it. */
interface Face {
  mesh: THREE.Mesh;
  corners: [THREE.Vector3, THREE.Vector3, THREE.Vector3];
  normal: THREE.Vector3;
}

function facesOf(group: THREE.Object3D): Face[] {
  const faces: Face[] = [],
    toGroup = group.matrixWorld.clone().invert();
  group.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const { index, attributes } = mesh.geometry as THREE.BufferGeometry,
      place = attributes.position,
      m = toGroup.clone().multiply(mesh.matrixWorld);
    for (let i = 0, n = index?.count ?? place.count; i < n; i += 3) {
      const corners = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(place, index ? index.getX(i + k) : i + k).applyMatrix4(m)) as Face["corners"],
        triangle = new THREE.Triangle(...corners);
      if (triangle.getArea() > 1e-9) faces.push({ mesh, corners, normal: triangle.getNormal(new THREE.Vector3()) });
    }
  });
  return faces;
}

/** Move a point of a face away from the edges of its flat side, so that a disc fits there. It returns the radius of the disc, which is smaller on a narrow side. */
function inset(point: THREE.Vector3, face: Face, faces: Face[]) {
  const { corners, normal, mesh } = face,
    side = faces.filter((f) => f.mesh === mesh && f.normal.dot(normal) > 0.999 && Math.abs(f.corners[0].clone().sub(corners[0]).dot(normal)) < 1e-3).flatMap((f) => f.corners),
    // The shortest edge of a triangle in a box goes along the box.
    [along] = corners.map((c, i) => corners[(i + 1) % 3].clone().sub(c)).sort((a, b) => a.length() - b.length());
  along.normalize();
  let radius = RADIUS;
  for (const axis of [along, normal.clone().cross(along)]) {
    const all = side.map((c) => c.dot(axis)),
      [low, high] = [Math.min(...all), Math.max(...all)],
      now = point.dot(axis),
      room = Math.min(RADIUS, (high - low) / 2),
      best = THREE.MathUtils.clamp(now, low + room, high - room);
    point.addScaledVector(axis, best - now);
    radius = Math.min(radius, room);
  }
  return Math.max(radius, SMALLEST);
}

/** How far a joint can be from the building and still be on its surface. */
const ON_SURFACE = 0.3,
  /** The longest bracket, from the building to the joint. A longer one says that the shape of the building is wrong. */
  LONGEST = 7,
  /** The width of a bracket, and the height of the insulator on it. */
  BRACKET = 0.5,
  INSULATOR = 0.6,
  insulator = new THREE.CylinderGeometry(0.32, 0.32, INSULATOR, 16),
  SIDES = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
  ].map((v) => new THREE.Vector3(...v));

/**
 * The bracket of a joint that is away from the building, as the machines of the game have it: an arm out of the building, a post on its end,
 * and a black insulator on top. It is undefined if no short bracket reaches the building.
 */
function bracketAt(group: THREE.Object3D, joint: THREE.Vector3): THREE.Group | undefined {
  const caster = new THREE.Raycaster(),
    /** How far it is to the building in a direction, in the coordinates of the building. */
    reach = (from: THREE.Vector3, way: THREE.Vector3) => {
      const start = group.localToWorld(from.clone());
      caster.set(start, group.localToWorld(from.clone().add(way)).sub(start).normalize());
      const [hit] = caster.intersectObject(group, true).filter(({ object }) => object instanceof THREE.Mesh);
      return hit && { length: group.worldToLocal(hit.point.clone()).distanceTo(from), material: (hit.object as THREE.Mesh).material };
    },
    foot = joint.clone().setY(joint.y - INSULATOR / 2),
    below = reach(foot, new THREE.Vector3(0, -1, 0)),
    ways = below ? [{ down: below.length, way: SIDES[0], out: 0, material: below.material }] : [];
  // The post goes down by a step at a time, until an arm to the side is shortest.
  for (let down = BRACKET; down <= Math.min(LONGEST, below?.length ?? LONGEST); down += 0.25)
    for (const way of SIDES) {
      const side = reach(foot.clone().setY(foot.y - down + BRACKET / 2), way);
      if (side) ways.push({ down, way, out: side.length, material: side.material });
    }
  const [best] = ways.sort((a, b) => a.down + a.out - (b.down + b.out));
  if (!best || best.down + best.out > LONGEST) return;
  const g = new THREE.Group(),
    { down, way, out, material } = best,
    add = (geometry: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
      const o = new THREE.Mesh(geometry, m);
      o.position.set(x, y, z);
      g.add(o);
    };
  add(insulator, MATERIALS.dark, 0, 0, 0);
  add(new THREE.BoxGeometry(BRACKET, down, BRACKET), material, 0, -(INSULATOR + down) / 2, 0);
  if (out > BRACKET / 2) {
    // The arm starts at the side of the post, so that no two faces are at the same place.
    const length = out - BRACKET / 2,
      middle = way.clone().multiplyScalar(BRACKET / 2 + length / 2);
    add(new THREE.BoxGeometry(way.x ? length : BRACKET, BRACKET, way.z ? length : BRACKET), material, middle.x, -INSULATOR / 2 - down + BRACKET / 2, middle.z);
  }
  g.position.copy(joint);
  return g;
}

/**
 * Draw the connector on a building where a wire joins it: a black disc on its surface, or an insulator on a bracket if the joint is away from it.
 * The shapes here are simpler than the real buildings, thus the real place can be a little inside of them. Then this moves the joint to the
 * nearest point that a person can see on the building.
 */
export function socket(group: THREE.Object3D, joint: THREE.Vector3) {
  group.updateWorldMatrix(true, true);
  const o = socketAt(group, group.worldToLocal(joint.clone()));
  joint.copy(group.localToWorld(o.position.clone()));
  return o;
}

/** The connector for a joint in the coordinates of the building. Its position is the joint. The matrices of the group must be up to date. */
export function socketAt(group: THREE.Object3D, joint: THREE.Vector3): THREE.Object3D {
  const here = joint.clone(),
    faces = facesOf(group),
    meshes = [...new Set(faces.map((f) => f.mesh))].map((mesh) => faces.filter((f) => f.mesh === mesh)),
    /** Whether a part of the building covers this point. The parts are boxes and cylinders, thus a point behind all sides is inside. */
    covered = (p: THREE.Vector3, by?: THREE.Mesh) =>
      meshes.some(([first, ...rest]) => first.mesh !== by && [first, ...rest].every((f) => p.clone().sub(f.corners[0]).dot(f.normal) < 0)),
    best = faces
      .map((face) => {
        const point = new THREE.Triangle(...face.corners).closestPointToPoint(here, new THREE.Vector3());
        return { face, point, distance: point.distanceTo(here) };
      })
      .sort((a, b) => a.distance - b.distance)
      .find(({ face, point }) => !covered(point.clone().addScaledVector(face.normal, 0.05), face.mesh)),
    bracket = best && best.distance > ON_SURFACE && !covered(here) ? bracketAt(group, here) : undefined;
  if (bracket) return bracket;
  const o = new THREE.Mesh(disc, MATERIALS.dark);
  if (best) {
    here.copy(best.point);
    const size = inset(here, best.face, faces) / RADIUS;
    o.scale.set(size, 1, size);
    o.quaternion.setFromUnitVectors(UP, best.face.normal);
  }
  o.position.copy(here);
  return o;
}
