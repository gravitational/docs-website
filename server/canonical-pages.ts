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
 */

// Paths of canonical pages, relative to a version's docs/pages directory.
export const canonicalPages: Array<string> = ["upcoming-releases.mdx"];

// isCanonicalPage returns true if filePath points to a canonical page in any
// docs version, e.g., content/18.x/docs/pages/upcoming-releases.mdx.
export const isCanonicalPage = (filePath: string | undefined): boolean => {
  if (!filePath) {
    return false;
  }
  const normalizedPath = filePath.replace(/\\/g, "/");
  return canonicalPages.some((page) =>
    normalizedPath.endsWith(`docs/pages/${page}`),
  );
};
