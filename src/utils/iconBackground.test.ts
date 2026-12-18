import { describe, expect, test } from "@jest/globals";
import { resolveIconBackground } from "./iconBackground";

describe("resolveIconBackground", () => {
  test.each([
    ["#F1F2F4", "var(--color-background-depth-3)", true],
    ["#eeeafa", "var(--color-tonal-primary-0)", true],
    ["var(--color-surface)", "var(--color-surface)", true],
    ["#FF99001A", "#FF99001A", false],
    ["#ffffff", "#ffffff", false],
  ])("%s", (input, color, themed) => {
    expect(resolveIconBackground(input)).toEqual({ color, themed });
  });

  test("no color", () => {
    expect(resolveIconBackground(undefined)).toBeUndefined();
    expect(resolveIconBackground(" ")).toBeUndefined();
  });
});
