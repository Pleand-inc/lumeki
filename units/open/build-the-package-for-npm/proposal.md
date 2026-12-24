# Proposal

## Why

lumeki runs only inside its own repository. Its files are TypeScript, and Node.js runs no TypeScript file of a package that stands in `node_modules`, so a project that installed lumeki as it is could not import it. The parser is a WebAssembly file that a build writes and git does not hold.

A project is to get lumeki with `pnpm add -D lumeki`. Before anything is published, the repository has to build the package that npm will take, and check in each pull request that the package works where it is installed.

## What Changes

`pnpm run build` writes the package, and a test installs it into a folder outside the repository and uses it there.

```sh
pnpm run build
pnpm pack
```

- `pnpm run build` writes `dist/` anew from `src/`: a JavaScript file and a file of types for each module. The parser is built before it, as today.
- The packed file holds `dist/`, the parser (`parser/out/`), `README.md`, `LICENSE`, `THIRD-PARTY-NOTICES.md` and `package.json`, and nothing else of the repository: no source in TypeScript, no test, no script, no spec and no unit.
- A project that installs the packed file imports `lumeki` in Node.js 26 with no other package. TypeScript reads its types with no other package in a project that names the library `dom` or `webworker`, and with the types of Node.js in a project that names neither, since the types name the `FormData` of the runtime.
- `THIRD-PARTY-NOTICES.md` holds, for each crate that the parser depends on for WebAssembly, its name, its version, its licence, the address of its source and the licence files that the crate carries, as they stand, and the same for the standard library of Rust. `pnpm run notices:write` writes it, and `pnpm run notices:check` fails and names the crate when the file differs from what would be written.
- The check of a pull request runs `pnpm run notices:check`, and its tests build the package, install it and use it.

What this does not do:

- It publishes nothing. The package stays `private` at the version `0.0.0`, which npm refuses to publish. That refusal is read from the documentation of npm and was not run: `npm publish --dry-run` of npm 11.21.3 does not refuse such a package. The release, with its workflow, the settings of npm and the first version, is the next unit, and a team member is asked before the first version goes out.
- It promises only what `import … from "lumeki"` gives. The files of the package import each other under `lumeki/src/…`, so a project may be able to import a module that way, and nothing promises that it can or that such an import goes on working.
- It tries Node.js 26 alone, which is what the checks run. The package names Node.js 26 or later as its engine, and a later version is taken and not tried. Deno, Bun, a browser and an older Node.js are not tried either.
- It bundles nothing and minifies nothing.

## Capabilities

### New Capabilities

- `package`: what the package for npm holds, and that it works where it is installed.

### Modified Capabilities

None.

## Impact

- `package.json`: the scripts `build`, `notices:write` and `notices:check`, `files`, `engines`, and `publishConfig` with the `exports` of the package. The `exports` that the repository itself uses stay. `code-checks` becomes a dependency by `link:./code-checks`, since `pnpm pack` refuses it as `workspace:*`.
- A new `tsconfig.build.json`, `THIRD-PARTY-NOTICES.md`, `parser/licences/MPL-2.0.txt` for the one crate that carries no licence file, `parser/licences/standard-library/` with the two licence files of Rust, a script that writes and checks the notices, and the tests of the package.
- `.github/workflows/check.yml` runs `pnpm run notices:check`.
- `zod`, with which the script of the notices reads the answer of cargo, becomes a dependency of the repository by its name. The lockfile holds it already, as a dependency of `code-checks`, and no other package is added.
