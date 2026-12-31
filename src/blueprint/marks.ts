import type { Blueprint, Building } from "./read.js";

/** The mark of a belt, a lift or a pipe, from its type. */
export const markOf = ({ type }: Pick<Building, "type">) => +(type.match(/Mk(\d)/i)?.[1] ?? 1);

/** The type of a belt, a lift or a pipe with another mark. Any other type stays as it is. */
export const withMark = (type: string, mark: number) =>
  type.replace(/^Pipeline(MK\d)?(?=$|_NoIndicator)/, mark > 1 ? "PipelineMK" + mark : "Pipeline").replace(/^(ConveyorBelt|ConveyorLift)Mk\d/, "$1Mk" + mark);

/**
 * The blueprint with faster belts, lifts and pipes: the least mark of each one, by its id. One that is faster in the file stays, unless they are exact.
 * @deprecated Use `withMarks` of a `Factory`.
 */
export function upgraded(blueprint: Blueprint, marks: ReadonlyMap<string, number>, { exact = false } = {}): Blueprint {
  return {
    ...blueprint,
    buildings: blueprint.buildings.map((b) => {
      const mark = marks.get(b.id) ?? 0;
      return mark > markOf(b) || (exact && mark) ? { ...b, type: withMark(b.type, mark) } : b;
    }),
  };
}
