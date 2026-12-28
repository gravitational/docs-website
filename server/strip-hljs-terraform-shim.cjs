// Bundler loader for highlightjs-terraform. The package starts with a browser
// shim, `var module = module ? module : {};`, which declares its own `module`
// variable. The bundler then doesn't treat the file as CommonJS and the
// package's exports are lost, so this removes the shim line.

// Expects that the version stays pinned for the highlightjs-terraform dependency
// in package.json. If the package version gets unpinned, the need for this function
// should be re-evaluated.
module.exports = function stripHljsTerraformShim(source) {
  return source.replace(/^var module = module \? module : \{\};.*$/m, "");
};
