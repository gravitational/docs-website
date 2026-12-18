import { describe, expect, test } from "@jest/globals";
import { readdirSync, readFileSync } from "fs";
import { join, resolve } from "path";
import {
  classifyIcon,
  hasLightDarkColors,
  hasMonoMarker,
  isDarkNeutral,
  MONO_ICON_ATTRIBUTE,
} from "./iconColors";

const svg = (body: string) =>
  `<svg width="24" height="24" viewBox="0 0 24 24" fill="none">${body}</svg>`;

describe("isDarkNeutral", () => {
  test.each([
    ["black", [0, 0, 0], true],
    ["dark gray", [37, 37, 37], true],
    ["mid gray", [128, 128, 128], false],
    ["white", [255, 255, 255], false],
    ["brand purple", [81, 47, 201], false],
    ["saturated navy", [10, 30, 120], false],
  ] as const)("%s", (_, color, expected) => {
    expect(isDarkNeutral([...color])).toBe(expected);
  });
});

describe("classifyIcon", () => {
  test.each([
    [
      "black glyph",
      svg('<path fill="black" fill-opacity="0.72"/>'),
      "monochrome-dark",
    ],
    [
      "#000 stroke",
      svg('<path stroke="#000" stroke-width="2"/>'),
      "monochrome-dark",
    ],
    [
      "dark gray gradient",
      svg('<stop stop-color="#1C1E21"/>'),
      "monochrome-dark",
    ],
    [
      "logo with dark wordmark",
      svg('<path fill="#232323"/><path fill="#FF9900"/>'),
      "mixed-dark",
    ],
    [
      "black with white knockout",
      svg('<path fill="black"/><path fill="white"/>'),
      "mixed-dark",
    ],
    ["brand purple", svg('<path fill="#512FC9"/>'), "colored"],
    [
      "ignores the clip rect Figma exports",
      svg(
        '<path fill="black"/><defs><clipPath id="c"><rect fill="white"/></clipPath></defs>',
      ),
      "monochrome-dark",
    ],
    ["currentColor only", svg('<path fill="currentColor"/>'), "colored"],
  ])("%s", (_, input, expected) => {
    expect(classifyIcon(input)).toBe(expected);
  });
});

describe("hasMonoMarker", () => {
  test("reads the attribute on the root element only", () => {
    expect(
      hasMonoMarker(`<svg ${MONO_ICON_ATTRIBUTE}="true"><path/></svg>`),
    ).toBe(true);
    expect(hasMonoMarker(`<svg><g ${MONO_ICON_ATTRIBUTE}="true"/></svg>`)).toBe(
      false,
    );
  });
});

describe("hasLightDarkColors", () => {
  test("detects light-dark() styles", () => {
    expect(
      hasLightDarkColors(
        svg('<path style="fill: light-dark(#4E4E4E, #FFFFFF)"/>'),
      ),
    ).toBe(true);
    expect(hasLightDarkColors(svg('<path fill="#4E4E4E"/>'))).toBe(false);
  });
});

const ICON_DIR = "src/components/Icon";

const { keepAsDrawn } = JSON.parse(
  readFileSync(resolve(ICON_DIR, "icon-dark-mode.json"), "utf8"),
) as { keepAsDrawn: string[] };

describe("icon files", () => {
  const files = ["svg", "teleport-svg"].flatMap((dir) =>
    readdirSync(resolve(ICON_DIR, dir))
      .filter((name) => name.endsWith(".svg"))
      .map((name) => join(dir, name)),
  );

  const read = (file: string) => readFileSync(resolve(ICON_DIR, file), "utf8");

  test("mark exactly the monochrome dark icons", () => {
    const wrong = files.filter((file) => {
      const content = read(file);
      return (
        (classifyIcon(content) === "monochrome-dark") !== hasMonoMarker(content)
      );
    });
    expect(wrong).toEqual([]);
  });

  // A mixed icon either sets its dark colors in the file with light-dark() or
  // is listed in the keepAsDrawn array of icon-dark-mode.json, so new logos
  // get a decision.
  test("decide how each mized icon's dark parts look in dark mode", () => {
    const undecided = files.filter((file) => {
      const content = read(file);
      return (
        classifyIcon(content) === "mixed-dark" &&
        hasLightDarkColors(content) === keepAsDrawn.includes(file)
      );
    });
    // On failure, for each listed file: add style="fill: light-dark(<light>, <dark>)"
    // to its dark elements, or add it to the keepAsDrawn array in icon-dark-mode.json.
    expect(undecided).toEqual([]);
  });

  test("keepAsDrawn lists only existing mized icons", () => {
    const stale = keepAsDrawn.filter(
      (file) =>
        !files.includes(file) || classifyIcon(read(file)) !== "mixed-dark",
    );
    expect(stale).toEqual([]);
  });
});
