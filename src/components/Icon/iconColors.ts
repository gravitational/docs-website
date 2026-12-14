/*
 * Classifies an SVG icon by the colors it paints, to decide how it can be 
 * themed for dark mode:
 * 
 * - "monochrome-dark": every painted color is a dark neutral (black or dark 
 *   gray). Safe to recolor to the themed text color by marking the <svg> root 
 *   with `data-icon-mono="true"` (see the dark mode rule in src/styles/global.css).
 * - "mixed-dark": dark neutrals plus other colors, e.g. a logo with a black 
 *   wordmark. Recoloring the whole icon would break it, so either mark the dark 
 *   elements with `data-icon-part="ink"` (they receive the text color in dark mode) 
 *   or keep the icon as drawn (list it in icon-dark-mode.json).
 * - "colored": no dark neutrals, works on dark surfaces without recoloring.
 */

export type IconColorClass = "monochrome-dark" | "mixed-dark" | "colored";

type RGB = [number, number, number];

export const MONO_ICON_ATTRIBUTE = "data-icon-mono";
export const INK_PART_ATTRIBUTE = "data-icon-part";

const NAMED_COLORS: Record<string, RGB> = {
  black: [0, 0, 0],
  white: [255, 255, 255],
};

export function parseColor(value: string): RGB | null {
  const color = value.trim().toLowerCase();
  if (color in NAMED_COLORS) return NAMED_COLORS[color];

  const short = color.match(/^#([0-9a-f]{3})$/);
  if (short) {
    return short[1].split("").map((d) => parseInt(d + d, 16)) as RGB;
  }

  const long = color.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/);
  if (long) {
    return [0, 2, 4].map((i) => parseInt(long[1].slice(i, i + 2), 16)) as RGB;
  }

  const rgb = color.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];

  // none, transparent currentColor, url(#gradient), etc. paint nothing fixed.
  return null;
}

// WCAG relative luminance: 0 = black, 1 = white.
// Reference: https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
export function relativeLuminance([r, g, b]: RGB): number {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

// Dark and neutral: near-black or dark gray. Saturated dark colors are excluded.
export function isDarkNeutral(color: RGB): boolean {
  const [r, g, b] = color.map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const saturation =
    max === min ? 0 : (max - min) / (1 - Math.abs(2 * lightness - 1));
  return (
    relativeLuminance(color) < 0.05 && (saturation < 0.25 || lightness < 0.12)
  );
}

// All fixed colors painted by fill, stroke or gradient stops. Colors 
// inside <clipPath> and <mask> are skipped since they are not visible.
export function paintedColors(svg: string): RGB[] {
  const visible = svg.replace(/<(clipPath|mask)\b[\s\S]*?<\/\1>/g, "");
  const values = [
    ...visible.matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*"?([^";>]+)/g),
  ].map((m) => m[1]);
  return values.map(parseColor).filter((c): c is RGB => c !== null);
}

export function classifyIcon(svg: string): IconColorClass {
  const colors = paintedColors(svg);
  const dark = colors.filter(isDarkNeutral);
  if (dark.length === 0) return "colored";
  return dark.length === colors.length ? "monochrome-dark" : "mixed-dark";
}

export function hasMonoMarker(svg: string): boolean {
  const root = svg.match(/<svg\b[^>]*>/);
  return !!root && root[0].includes(`${MONO_ICON_ATTRIBUTE}=`);
}

export function hasInkParts(svg: string): boolean {
  return svg.includes(`${INK_PART_ATTRIBUTE}="ink"`);
}
