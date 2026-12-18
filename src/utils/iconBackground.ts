const TOKEN_FOR_COLOR: Record<string, string> = {
  "#f1f2f4": "var(--color-background-depth-3)",
  "#eeeafa": "var(--color-tonal-primary-0)",
};

export interface IconBackground {
  // the css background color value.
  color: string;
  // True when the color is a css variable, meaning it follows the theme.
  themed: boolean;
}

export function resolveIconBackground(
  iconColor: string | undefined,
): IconBackground | undefined {
  const value = iconColor?.trim();
  if (!value) return undefined;
  const color = TOKEN_FOR_COLOR[value.toLowerCase()] ?? value;
  return { color, themed: color.startsWith("var(") };
}
