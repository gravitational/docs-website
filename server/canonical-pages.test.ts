import { describe, expect, test } from "@jest/globals";
import { isCanonicalPage, parseCanonicalPages } from "./canonical-pages";

describe("server/canonical-pages", () => {
  describe("parseCanonicalPages", () => {
    test("returns the pages array", () => {
      expect(parseCanonicalPages(["upcoming-releases.mdx", "a/b.mdx"])).toEqual(
        ["upcoming-releases.mdx", "a/b.mdx"],
      );
    });

    test.each([
      { description: "an object", config: { pages: ["a.mdx"] } },
      { description: "a string", config: "a.mdx" },
      { description: "a non-string entry", config: [1] },
      { description: "an entry that is not an mdx file", config: ["a.md"] },
      { description: "undefined", config: undefined },
      {
        description: "an entry with a leading dot",
        config: { pages: ["./a.mdx"] },
      },
      {
        description: "an entry with a leading slash",
        config: { pages: ["/a.mdx"] },
      },
      {
        description: "a typo within an entry",
        config: { pages: ["a..mdx"] },
      },
    ])("throws on $description", ({ config }) => {
      expect(() => parseCanonicalPages(config)).toThrow(
        "canonical-pages.json must contain",
      );
    });
  });

  describe("isCanonicalPage", () => {
    const pages = ["upcoming-releases.mdx"];

    test.each([
      { path: "content/18.x/docs/pages/upcoming-releases.mdx", expected: true },
      { path: "content/20.x/docs/pages/upcoming-releases.mdx", expected: true },
      { path: "content/18.x/docs/pages/faq.mdx", expected: false },
      {
        path: "content/18.x/docs/pages/admin-guides/upcoming-releases.mdx",
        expected: false,
      },
      { path: undefined, expected: false },
    ])("$path -> $expected", ({ path, expected }) => {
      expect(isCanonicalPage(path, pages)).toBe(expected);
    });
  });
});
