import icons from "./data/icons.json" with { type: "json" };

/** The number of the icon of an item or a building, by its class, such as Desc_IronPlate or Build_StreetLight. */
export const iconOf = (type: string): number | undefined => (icons as Record<string, number>)[type];
