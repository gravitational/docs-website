import path from "path";

// Makes highlightjs-terraform importable in the bundle. Its exports are
// lost without this, see the loader for details.
export default function preserveHljsTerraformExports() {
  return {
    name: "hljs-terraform",
    configureWebpack() {
      return {
        module: {
          rules: [
            {
              test: /highlightjs-terraform[\\/]terraform\.js$/,
              loader: path.resolve(__dirname, "strip-hljs-terraform-shim.cjs"),
            },
          ],
        },
      };
    },
  };
}
