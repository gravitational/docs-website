/*
 * Canonical pages are docs pages that have a signle source of truth: the copy
 * in the default docs version. scripts/prepare-files.mts copies each canonical
 * page from the default version into every other supported version, replacing
 * that version's own copy.
 *
 * Because the page body is rendered inside every version, relative links to
 * *.mdx files would be resolved agains each version's file tree, and break
 * the site build if the target page does not exist in one of the versions.
 * Because of this, canonical pages must use site-absolute paths (e.g.
 * /installation/), which always resolve to the default version. This is
 * enforced by server/lint-teleport-docs-links.ts.
 *
 * The list of canonical pages lives in canonical-pages.json at the root of the
 * repository. Each entry is a path relative to a version's docs/pages
 * directory.
 */

import { resolve } from "path";
import { loadJson } from "./json";

export const CANONICAL_PAGES_FILENAME = "canonical-pages.json";

// Entries should be relative .mdx paths, e.g. "page.mdx" or installation/installation.mdx"
const SEGMENT = String.raw`\w[\w-]*(?:\.[\w-]+)*`;
const CANONICAL_PAGE_ENTRY = new RegExp(
  String.raw`^(?!docs/|pages/)(?:${SEGMENT}/)*${SEGMENT}\.mdx$`,
);

const isValidPageEntry = (value: unknown): value is string =>
  typeof value === "string" && CANONICAL_PAGE_ENTRY.test(value);

// parseCanonicalPages validates the contents of canonical-pages.json and returns
// the list of canonical page paths relative to the docs/pages directory of a version.
export const parseCanonicalPages = (pages: unknown): Array<string> => {
  if (!Array.isArray(pages) || !pages.every(isValidPageEntry)) {
    throw new Error(
      `${CANONICAL_PAGES_FILENAME} must contain an array of *.mdx paths relative to the docs/pages directory of a version, e.g. ["upcoming-releases.mdx"]`,
    );
  }
  return pages;
};

// getCanonicalPages returns the paths of canonical pages, relative to a
// version's docs/pages directory.
export const getCanonicalPages = (): Array<string> =>
  parseCanonicalPages(loadJson<unknown>(resolve(CANONICAL_PAGES_FILENAME)));

// isCanonicalPage returns true if filePath points to a canonical page in any
// docs version, e.g., content/18.x/docs/pages/upcoming-releases.mdx.
export const isCanonicalPage = (
  filePath: string | undefined,
  pages: Array<string> = getCanonicalPages(),
): boolean => {
  if (!filePath) {
    return false;
  }
  const normalizedPath = filePath.replace(/\\/g, "/");
  return pages.some((page) => normalizedPath.endsWith(`docs/pages/${page}`));
};
