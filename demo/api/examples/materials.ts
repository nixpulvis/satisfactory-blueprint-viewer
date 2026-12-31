import {
  MACHINE_COLORS,
  MATERIALS,
  beltMaterial,
  box,
  cssColor,
  machineMaterial,
  modColor,
  modMaterial,
  pipeMaterial,
  type MachineKind,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const row = (
    z: number,
    list: [name: string, material: Parameters<typeof box>[1]["material"]][],
  ) =>
    list.forEach(([name, material], i) => {
      box(model.root, { size: [6, 2, 5], at: [i * 7, 1, z], material, edges: true });
      model.label(name, [i * 7, 2, z]);
    });
  const machines = Object.keys(MACHINE_COLORS) as MachineKind[];
  row(
    0,
    machines.map((kind) => [kind, machineMaterial[kind]]),
  );
  row(
    9,
    [1, 2, 3, 4, 5, 6].map((mark) => [`Belt Mk.${mark}`, beltMaterial(mark)]),
  );
  row(18, [
    ...[1, 2].map((mark): [string, ReturnType<typeof pipeMaterial>] => [
      `Pipe Mk.${mark}`,
      pipeMaterial(mark),
    ]),
    ["MATERIALS.primary", MATERIALS.primary],
    ["MATERIALS.secondary", MATERIALS.secondary],
    ["MATERIALS.concrete", MATERIALS.concrete],
    ["MATERIALS.glass", MATERIALS.glass],
    ["FicsitWiremod", modMaterial("FicsitWiremod")], // each mod has a color of its own
  ]);
  return {
    smelter: cssColor(MACHINE_COLORS.smelter),
    FicsitWiremod: cssColor(modColor("FicsitWiremod")),
  };
}
