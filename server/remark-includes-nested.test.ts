import { VFile } from "vfile";
import { remark } from "remark";
import remarkMdx from "remark-mdx";
import remarkGFM from "remark-gfm";
import remarkIncludes from "../server/remark-includes";
import { updatePathsInIncludesTests } from "../server/asset-path-helpers";
import { describe, expect, test } from "@jest/globals";

function process(value: string) {
  const file = new VFile({
    value,
    path: "/content/4.0/docs/pages/filename.mdx",
  });
  return remark()
    .use(remarkMdx as any)
    .use(remarkGFM)
    .use(remarkIncludes as any, {
      rootDir: "server/fixtures/includes/",
      resolve: true,
      lint: true,
      updatePaths: updatePathsInIncludesTests,
    })
    .processSync(file as any);
}

function render(value: string): string {
  return process(value).toString();
}

describe("nested partials", () => {
  test("a partial that starts with a partial renders the inner body", () => {
    const result = render("(!nested-outer-starts.mdx!)\n");
    expect(result).toContain("The nested body is visible.");
    expect(result).toContain("Teleport uses the nested note.");
    expect(result).not.toContain("(!nested-inner.mdx!)");
  });

  test("a partial inside a TabItem renders the inner body", () => {
    const result = render("(!nested-outer-tab.mdx!)\n");
    expect(result).toContain("The nested body is visible.");
    expect(result).not.toContain("(!nested-inner.mdx!)");
  });

  test("a partial that includes itself does not recurse forever", () => {
    const result = render("(!nested-cycle.mdx!)\n");
    expect(result).toContain("(!nested-cycle.mdx!)");
  });

  test("a cycle through a later sibling stops at the circular include", () => {
    const file = process("(!nested-cycle-start.mdx!)\n");
    expect(file.toString().match(/The nested body is visible/g)).toHaveLength(
      1,
    );
    expect(file.messages.map(({ reason }) => reason)).toEqual([
      expect.stringContaining("Circular include nested-cycle-start.mdx"),
    ]);
  });

  test("rebases each partial's assets from its own directory", () => {
    const result = render("(!nested-assets.mdx!)\n");
    expect(result).toContain("/includes/outer.mdx");
    expect(result).toContain("/includes/nested-assets/inner-page.mdx");
    expect(result).toContain("/includes/nested-assets/image.png");
  });

  test("validates inline includes and resolves includes in fenced code", () => {
    const file = process("(!nested-placement.mdx!)\n");
    expect(file.toString()).toContain("Nested code content.");
    expect(file.toString()).not.toContain("The nested body is visible.");
    expect(file.messages.map(({ reason }) => reason)).toEqual([
      "Includes only works if they are the only content on the line",
      "Includes only work in paragraphs and code blocks",
    ]);
  });
});
