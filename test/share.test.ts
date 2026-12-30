import { describe, expect, it } from "vitest";
import { hasPlan, linkTo, planIn } from "../src/plan/index.js";

describe("a link with a plan", () => {
  const plan = { name: "Größe 2 → 3", text: JSON.stringify({ planner: 1, places: Array.from({ length: 50 }, (_, i) => ({ id: `p${i}` })) }) };
  it("brings back the same plan", async () => {
    const link = new URL(await linkTo("https://example.com/composer/#old", plan));
    expect(link.href).toMatch(/^https:\/\/example\.com\/composer\/#plan1=[\w-]+$/);
    expect(hasPlan(link.hash)).toBe(true);
    expect(await planIn(link.hash)).toEqual(plan);
  });
  it("does not open a link that lost its end, or one of another version", async () => {
    const { hash } = new URL(await linkTo("https://example.com/", plan));
    await expect(planIn(hash.slice(0, -20))).rejects.toThrow();
    await expect(planIn("#plan2=abc")).rejects.toThrow("another version");
  });
});
