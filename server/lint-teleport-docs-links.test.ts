import { describe, expect, test } from "@jest/globals";
import { remarkLintTeleportDocsLinks } from "./lint-teleport-docs-links";
import { VFile } from "vfile";
import { remark } from "remark";
import mdx from "remark-mdx";

const regularPagePath = "content/18.x/docs/pages/installation/installation.mdx";
const canonicalPagePath = "content/18.x/docs/pages/upcoming-releases.mdx";

const getReasons = (value: string, path: string) => {
  return remark()
    .use(mdx as any)
    .use(remarkLintTeleportDocsLinks as any)
    .processSync(new VFile({ value, path }) as any)
    .messages.map((m) => m.reason);
};

const canonicalReason = (prefix: string, href: string) =>
  `${prefix} ${href} must be an absolute docs path (e.g., /installation/) because this page is copied to every docs version (see canonical-pages.json in gravitational/docs-website)`;

describe("server/lint-absolute-docs-links", () => {
  interface testCase {
    description: string;
    input: string;
    path: string;
    expected: Array<string>;
  }

  const testCases: Array<testCase> = [
    {
      description: "absolute docs URL in a Markdown link href",
      input: "This is a [link](https://goteleport.com/docs/installation)",
      path: regularPagePath,
      expected: [
        "Link reference https://goteleport.com/docs/installation must be a relative link to an *.mdx page",
      ],
    },
    {
      description: "absolute docs URL in an a tag",
      input: "<a href='https://goteleport.com/docs/installation'>here</a>",
      path: regularPagePath,
      expected: [
        "Component href https://goteleport.com/docs/installation must be a relative link to an *.mdx page",
      ],
    },
    {
      description: "JavaScript identifier as href value",
      input:
        "You can <a href={BotLogo} download>download</a> our avatar to set as your Bot Icon.",
      path: regularPagePath,
      expected: [],
    },
    {
      description: "site-absolute path in a Markdown link href",
      input: "This is a [link](/installation/)",
      path: regularPagePath,
      expected: [
        "Link reference /installation/ must be a relative link to an *.mdx page",
      ],
    },
    {
      description: "site-absolute path with /docs prefix",
      input: "This is a [link](/docs/installation/)",
      path: regularPagePath,
      expected: [
        "Link reference /docs/installation/ must be a relative link to an *.mdx page",
      ],
    },
    {
      description: "site-absolute path in an a tag",
      input: "<a href='/installation/'>here</a>",
      path: regularPagePath,
      expected: [
        "Component href /installation/ must be a relative link to an *.mdx page",
      ],
    },
    {
      description: "reference link with a site-absolute definition",
      input: "See [Install][target]. \n\n[target]: /installation/",
      path: regularPagePath,
      expected: [
        "Link definition /installation/ must be a relative link to an *.mdx page",
      ],
    },
    {
      description: "reference link with a relative definition",
      input: "See [Install][target]\n\n[target]: ../installation.mdx",
      path: regularPagePath,
      expected: [],
    },
    {
      description: "allowed links on a regular page",
      input: `[a](./installation.mdx) [b](./example.mdx#section) [c](#anchor) [d](https://semver.org) [e](//example.com) [f](mailto:docs@example.com)`,
      path: regularPagePath,
      expected: [],
    },
    {
      description: "relative mdx link on a canonical page",
      input: "This is a [link](./installation.mdx)",
      path: canonicalPagePath,
      expected: [canonicalReason("Link reference", "./installation.mdx")],
    },
    {
      description: "relative href in a tag on a canonical page",
      input: "<a href='./installation.mdx'>here</a>",
      path: canonicalPagePath,
      expected: [canonicalReason("Component href", "./installation.mdx")],
    },
    {
      description: "absolute docs URL on a canonical page",
      input: "This is a [link](https://goteleport.com/docs/installation/)",
      path: canonicalPagePath,
      expected: [
        canonicalReason(
          "Link reference",
          "https://goteleport.com/docs/installation/",
        ),
      ],
    },
    {
      description: "allowed links on a canonical page",
      input: `[a](/installation/) [b](/installation/#section) [c](#anchor) [d](https://semver.org) <a href='/upcoming-releases'>here</a>`,
      path: canonicalPagePath,
      expected: [],
    },
    {
      description:
        "full reference link with a relative definition on a canonical page",
      input: "See  [Install][target]. \n\n[target]: ./installation.mdx",
      path: canonicalPagePath,
      expected: [canonicalReason("Link definition", "./installation.mdx")],
    },
    {
      description:
        "collapsed and shortcut reference links with relative definitions on a canonical page",
      input:
        "See [FAQ][] and [shortcut].\n\n[faq]: ../faq.mdx\n[shortcut]: ./shortcut.mdx",
      path: canonicalPagePath,
      expected: [
        canonicalReason("Link definition", "../faq.mdx"),
        canonicalReason("Link definition", "./shortcut.mdx"),
      ],
    },
    {
      description:
        "reference link with an absolute definition on a canonical page",
      input: "See [Install][target]. \n\n[target]: /installation/",
      path: canonicalPagePath,
      expected: [],
    },
    {
      description: "JavaScript identifier as href value on a canonical page",
      input: "<a href={BotLogo} download>download</a>",
      path: canonicalPagePath,
      expected: [],
    },
  ];

  test.each(testCases)("$description", (tc) => {
    expect(getReasons(tc.input, tc.path)).toEqual(tc.expected);
  });
});
