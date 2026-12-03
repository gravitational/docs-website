import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";
import type { Definition, Link } from "mdast";
import type { MdxAnyElement } from "./types-unist";
import type { Node } from "unist";

import { isExternalLink, isHash } from "../utils/url";
import { isCanonicalPage } from "./canonical-pages";

const mdxNodeTypes = new Set(["mdxJsxFlowElement", "mdxJsxTextElement"]);

const isMdxComponentWithHref = (node: Node): node is MdxAnyElement => {
  return (
    mdxNodeTypes.has(node.type) &&
    (node as MdxAnyElement).attributes.some(({ name }) => name === "href")
  );
};

const isAbsoluteDocsUrl = (href: string): boolean =>
  href.startsWith("https://goteleport.com/docs");

// isSiteAbsolutePath return true if href is an absolute path on the docs site,
// e.g. /installation/. Protocol-relative urls (//example.com) are external.
const isSiteAbsolutePath = (href: string): boolean =>
  href.startsWith("/") && !href.startsWith("//");

// isRelativeLink returns true if href is resolved to the current page,
// e.g. ../installation.mdx.
const isRelativeLink = (href: string): boolean =>
  href !== "" &&
  !isExternalLink(href) &&
  !isHash(href) &&
  !isSiteAbsolutePath(href);

// getLinkError returns a lint message for href, or undefined if href is allowed.
const getLinkError = (href: string, canonical: boolean): string | undefined => {
  // The href is not a string value, and is likely an AST node object, such as
  // a JS identifier: skip the check.
  if (typeof href !== "string") {
    return;
  }

  if (canonical) {
    // Note that partials included in a canonical page via (!include!) syntax
    // are expanded before this rule runs, so their links are subject to the
    // same requirement.
    if (isRelativeLink(href) || isAbsoluteDocsUrl(href)) {
      return `${href} must be an absolute docs path (e.g., /installation/) because this page is copied to every docs version (see canonical-pages.json in gravitational/docs-website)`;
    }
    return;
  }

  if (isSiteAbsolutePath(href) || isAbsoluteDocsUrl(href)) {
    return `${href} must be a relative link to an *.mdx page`;
  }
};

export const remarkLintTeleportDocsLinks = lintRule(
  "remark-lint:absolute-docs-links",
  (root: Node, vfile) => {
    const canonical = isCanonicalPage(vfile.path);

    visit(root, undefined, (node: Node) => {
      if (node.type == "link") {
        const error = getLinkError((node as Link).url, canonical);
        if (error) {
          vfile.message(`Link reference ${error}`, node.position);
        }
        return;
      }

      // Reference-style links ([text][id], text[], and [text]) are
      // linkReference nodes without an URL. The URL is in the matching
      // definition node, e.g. [id]: ./page.mdx, so check that instead.
      if (node.type == "definition") {
        const error = getLinkError((node as Definition).url, canonical);
        if (error) {
          vfile.message(`Link definition ${error}`, node.position);
        }
        return;
      }

      if (isMdxComponentWithHref(node)) {
        const hrefAttribute = node.attributes.find(
          ({ name }) => name === "href",
        );
        const error = getLinkError(hrefAttribute?.value as string, canonical);
        if (error) {
          vfile.message(`Component href ${error}`, node.position);
        }
      }
    });
  },
);
