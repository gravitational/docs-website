import { writeFile } from "fs/promises";
import { join } from "path";
import { getRedirects } from "./redirects";

interface postBuildProps {
  outDir: string;
}

// pluginRedirectsJSON adds a file called redirects.json to the static
// directory. The file contains a list of all redirects configured for each
// version of the docs site. This allows clients such as HTTP edge servers to
// look up redirects in order to server 301s.
export default function pluginRedirectsJSON() {
  return {
    name: "plugin-redirects-json",
    async postBuild({ outDir }: postBuildProps) {
      const outPath = join(outDir, "redirects.json");
      const redirects = getRedirects();

      try {
        await writeFile(outPath, JSON.stringify(redirects), "utf-8");
        console.log(
          `Wrote combined list of redirects across all docs versions to ${outPath}, including ${redirects.length} redirects.`,
        );
      } catch (error: Error | unknown) {
        if (error instanceof Error) {
          throw new Error(`Cannot write ${outPath}: ${error.message}`);
        } else {
          throw new Error(`Cannot write ${outPath}: ${String(error)}`);
        }
      }
    },
  };
}
