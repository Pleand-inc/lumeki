# Design

## Context

The repository runs its TypeScript files as they are: Node.js 26 takes the types out of a file when it loads it, and the `exports` of `package.json` send `lumeki` to `src/lumeki.ts` and `lumeki/src/*` to `src/*.ts`, which is how the modules import each other. Node.js does this for no file under `node_modules`, so an installed package needs JavaScript files.

The parser is `parser/out/`, which `pnpm run build:parser` writes: `parser.js`, `parser.d.ts`, `parser_bg.wasm` and `parser_bg.wasm.d.ts`. `src/parser.ts` imports `lumeki/parser` and reads the file that `lumeki/parser.wasm` resolves to.

Run on 2026-12-25, with the files of the commit `fce5aec`, pnpm 12.26.0, npm 11.21.3 and Node.js 26.15.1:

- The compiler of the repository (`tsrs`) wrote a `.js` and a `.d.ts` file for each module of `src/`, and copied the JSON file that a module imports, with `noEmit` off, `declaration` on and `allowImportingTsExtensions` off.
- A folder with those files, `parser/out/` and a `package.json` whose `exports` send `lumeki` and `lumeki/src/*` to the built files was packed to 241 KB (1.2 MB unpacked) and installed with npm into a folder outside the repository. A file there parsed a page, set the value of a field and printed the entries of the form. TypeScript checked that file without `skipLibCheck` and reported nothing with the library `dom`, with the library `webworker`, and with `esnext` and the types of Node.js. With `esnext` alone and no package of types it reported three errors, since the types of the package name the `FormData` of the runtime.
- `pnpm pack` wrote the `exports` of `publishConfig` in place of those of the package, packed only what `files` names and kept `private`. It took out the script `prepare` and kept the other scripts, `devDependencies` and `devEngines` of the repository.
- `pnpm pack` failed on the dependency `code-checks` as `workspace:*`, since the `package.json` of `code-checks` holds no version, and packed with it as `link:./code-checks`.
- `npm publish --dry-run` did not refuse a package that is `private`.
- `cargo metadata` for the target `wasm32-unknown-unknown` gives 51 crates that the parser depends on, with those of build scripts and of tests and lumeki's own left out. Their licences are MIT, Apache-2.0, ISC, Unicode-3.0, Unlicense and, for `cssparser`, `cssparser-macros`, `dtoa-short` and `selectors`, MPL-2.0. Each names a repository, and each carries a licence file in its source but `selectors` 0.41.0.

Read on that day: the documentation of npm says of `private` "If you set `"private": true` in your package.json, then npm will refuse to publish it."

## Goals / Non-Goals

Goals:

- One command builds the package, and a test uses it as a project would.
- The package holds the notices that the licences of the parser ask for.

Non-Goals:

- A release: the workflow that publishes, the settings of npm, the version and the tag.
- A bundle, a minified file or a build for another runtime than Node.js.

## The parts

| Part | What it does |
| --- | --- |
| `tsconfig.build.json` | Extends `tsconfig.json`: `src` alone, `noEmit` off, `declaration` on, `outDir` `dist` |
| `package.json` | `build` runs `build:parser`, empties `dist/` and runs the compiler. `files` names `dist` and `parser/out`. `publishConfig.exports` holds the `exports` of the package. `engines.node` is `>=26` |
| `scripts/notices.ts` | Reads `cargo metadata` of the parser, validated with a schema, and the licence files in the source of each crate, and gives the text of the notices |
| `scripts/write-notices.ts`, `scripts/check-notices.ts` | Write that text into `THIRD-PARTY-NOTICES.md`, and compare it with the file block by block |
| `parser/licences/` | The text of a licence for a crate that carries no file: `MPL-2.0.txt` |
| `test/package.test.ts`, `test/notices.test.ts` | The first builds, packs, installs into a folder of the system for temporary files and runs the scenarios of the package there. The second runs the scenarios of the notices over crates that the test writes |

## Decisions

### The compiler writes the package, and no bundler does

- `dist/` is what the compiler of the repository writes from `src/`: one JavaScript file and one file of types a module.
- Reason: it needs no new dependency and no code of the repository. The files of the package are the modules that the tests of the repository run, with the types taken out.
- Rejected: a bundler that writes one file. The files of types would need a second tool, and the tools that bundle them read declarations that each export writes out, which the rule of the repository on written return types forbids. A bundle would hide the modules, which the next decision takes as a cost.

### The modules stay importable, and only `lumeki` is promised

- The `exports` of the package send `lumeki/src/*` to `dist/src/*.js`, `lumeki/parser` to `parser/out/parser.js` and `lumeki/parser.wasm` to the WebAssembly file.
- Reason: the modules import each other by those names, in the repository and in the package alike, and Node.js resolves a name of the package itself only through `exports`.
- Cost: a project can import a module of the package. The README says that only `lumeki` is promised.
- Rejected: rewriting the imports to relative paths after the build. It is a script of the repository that changes built code.
- Rejected: names that start with `#`, which Node.js keeps to the package. The lint of the repository asks for the name of the package.

### pnpm packs, since `publishConfig.exports` is pnpm's

- The repository keeps its own `exports`, which point to TypeScript files, and `publishConfig.exports` holds those of the package. `pnpm pack` writes the second in place of the first.
- Reason: the tests, the scripts and the lint of the repository go on with the sources, without a build before each run.
- The `package.json` of the package keeps the scripts and the `devDependencies` of the repository, which an install of the package neither runs nor installs. `code-checks` is a dependency by `link:./code-checks`, which `pnpm pack` writes as it is.
- Rejected: a `package.json` of the package that a script of the build writes, without those. It is one more script and one more folder to pack for a file that reads the same to a project.
- Limit: npm does not do this. Its `publishConfig` holds settings of a publish alone, as its documentation says. A release packs with pnpm.
- Rejected: `exports` with a condition of its own for the repository. Each command of the repository would need the flag of that condition.

### The package stays private in this unit

- `private` stays `true` and the version `0.0.0`.
- Reason: nothing can be published before a team member is asked, and a version that was published cannot be used again.
- Not run: that `npm publish` refuses the packed file. A dry run does not refuse it, and a publish was not tried.

### Node.js 26 is the engine

- `engines.node` is `>=26`.
- Reason: the checks run Node.js 26 and nothing older. The engine can be widened later, and narrowing it after a release would break a project. A version after 26 is taken and not tried.

### The types need a library that names FormData

- The types of the package name `FormData` of the runtime, which the libraries `dom` and `webworker` of TypeScript and the types of Node.js declare. The README says so.
- Reason: `FormData` of lumeki is a class over the one of the runtime, so that `fetch` takes it. A project that tests pages has one of the three.
- Rejected: declaring `FormData` in the package. Two declarations would meet in a project that has one of the three.

### The notices hold the licence files of each crate, and a check writes them anew

- `THIRD-PARTY-NOTICES.md` is kept in git. A script writes it from `cargo metadata` of the parser and from the licence files in the source of each crate, which cargo has on disk after a build. `pnpm run notices:check` makes the same text and compares it with the file.
- Reason: MIT and ISC ask that the copyright notice and the permission notice go with a copy, and each crate has a copyright line of its own, so one text for each licence would leave those lines out. MPL-2.0 asks a binary to say where the source is, which the address of each crate does. A check that writes the whole text holds the licences and the texts too, and fails when a crate is added or raised.
- A crate that carries no licence file gets the text from `parser/licences/`, by the name of its licence, and a crate whose licence has no text there fails the script. Today that is `selectors` alone.
- Rejected: `cargo-about`, which writes such a file. It is not installed here or on the runner, and installing it compiles it in each check, since a workflow of the repository saves no cache in a pull request.
- Rejected: one text for each licence and a list of the crates. It drops the copyright lines.
- Limit: which files of a crate are licence files goes by their names (`LICENSE`, `LICENCE`, `COPYING`, `NOTICE`, `UNLICENSE`, `COPYRIGHT` at the start, in any case). A notice inside a source file of a crate is not gathered.

## The questions of the levels

| Question | Answer |
| --- | --- |
| What does each side own? | The repository owns the sources and the build. The package owns built files alone. The project that installs it owns its Node.js and its TypeScript |
| What is taken from outside, and what happens on a value that fails? | Nothing at run time. The build takes the files of `src/` and `parser/out/`, and fails when the compiler reports an error |
| How far does a failure reach? | A build that fails writes no package, and the check of the pull request fails |
| What is compatible? | Nothing is released. From the first release on, what `lumeki` exports is the promise, and `lumeki/src/*` is none |

## Risks / Trade-offs

- [A project imports `lumeki/src/…` and breaks at a later version] → The README names the promise. A bundle can hide the modules later without changing what `lumeki` exports.
- [The test of the package installs with npm] → The package has no dependency, so the install asks the registry for nothing. The test runs it with the cache and the registry of an empty folder.
- [The build of the parser is needed before the test of the package] → The check of a pull request builds the parser already, and the test fails with the name of the missing file.

## How it is tested

- Each scenario has a test of its name. Those of the package share one build, one packed file and one installed folder.
- The test of the build runs `build:dist`, the part of `pnpm run build` that writes `dist/`, and reads that `build` is `build:parser` and then `build:dist`. It does not build the parser again, since the other tests, which run beside it, read the files of the parser.
- The notices are tested over crates that a test writes into a folder: a `Cargo.toml`, licence files and the metadata that names them.

## Scenario review

One run searched the 7 requirements and 11 scenarios of the delta spec, and returned 16 clauses, 4 clauses shown in part and 9 behaviors.

A second run searched the requirement "The package asks a project for Node.js alone" with its scenario, after a sentence of it changed while the unit was built, and returned 4 clauses, each shown, and 1 behavior.

Ended: 2026-12-24T21:12:36Z

Ended: 2026-12-24T21:25:14Z

Cut:

- Written: every requirement and every scenario of the spec `package`, since it is new.
- Split before the search: "The package holds what a project needs and nothing else" held the files of the package and what its `package.json` names. The second became "The package asks a project for Node.js alone", with the scenario "The package.json of the package".
- Split before the search: "The notices name what the parser is built from" held what the notices hold and the check that fails. The check became "A check holds the notices to the parser", with the scenarios "A crate that the notices do not name" and "A crate that is not built in".
- Written before the search: the scenario "The text of each licence", which was a clause of the THEN of "The source of a crate under MPL-2.0".
- Reworded before the search: "The package cannot be published by accident" reads `private` of the packed `package.json`, where it ran `npm publish --dry-run`, since a dry run of npm 11.21.3 does not refuse a private package.
- Reworded after the search, while the unit was built: "The package asks a project for Node.js alone" forbids a script that an install of the package runs, where it forbade every script, since `pnpm pack` keeps the scripts of the repository but `prepare`. Its scenario names `preinstall`, `install` and `postinstall`.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| Behavior: the check of a pull request neither builds nor installs the package | The proposal: "The check of a pull request builds the package, installs it and uses it." The requirement "The check of a pull request tries the package" | "The steps of the check" |
| Behavior: a pull request that adds a crate passes with the notices as they were | The same requirement | "The steps of the check" |
| Behavior: TypeScript reports an error inside the types of the package in a project with neither `dom` nor `webworker` nor the types of Node.js | The proposal said "TypeScript reads its types with no other package". A run showed the errors, so the proposal and the requirement now name the libraries: "in a project that names the library `dom` or the library `webworker`" | "A project in TypeScript" checks with each library, and "A project without a library that names FormData" shows the limit |
| The files that have to be in the package: the JSON file, the files of `parser/out/`, `README.md`, `LICENSE`, the notices and `package.json` | | "The files of the package" names each |
| A test or a script built into `dist/` | "nothing of the tests, the scripts, the specs and the units of the repository, built or not" | "The files of the package": the list holds no other file |
| Behavior: the package holds the files of a module that was removed after an earlier build | The proposal: "`pnpm run build` writes `dist/` from `src/`". The requirement "The build writes the package anew" | "A file of an earlier build" |
| `private` in the `package.json` of the repository | | "A package that npm refuses to publish" reads both |
| Behavior: the package is packed at another version than `0.0.0` | The proposal: "The package stays `private` at the version `0.0.0`". "and the version `0.0.0`" | "A package that npm refuses to publish" |
| The licence of each crate | | "The licence files of a crate", "A licence that is another" |
| Behavior: the notices hold one text of MIT without the copyright lines of the crates | The licence itself: MIT asks that its copyright notice goes with a copy. "each licence file that the crate carries, as it stands there", and the decision on the notices | "The licence files of a crate", "A crate without a licence file" |
| Behavior: the check ends with 0 for a crate with a wrong licence | "when the block of a crate differs from that of the file" | "A licence that is another" |
| Behavior: the `package.json` of the package names an operating system, a processor or a second engine, and a project outside it is refused or warned | The proposal: "A project that installs the packed file imports `lumeki` in Node.js 26 with no other package." "and no other engine, no operating system and no processor" | "The package.json of the package" |

Asked:

- none

Dropped:

- Behavior: Node.js refuses an import of `lumeki/src/…`. The proposal said that the modules "can be imported", which read as a promise. It now says that "nothing promises that it can", so the sentence allows the behavior.
- Behavior: the package is installed under Node.js 27 without a warning. The proposal said "It supports Node.js 26 alone" beside an engine of 26 or later. It now says that "a later version is taken and not tried", so the sentence allows the behavior.

Not searched: the requirements "The build writes the package anew" and "The check of a pull request tries the package" with their two scenarios, the scenarios "A project without a library that names FormData", "The licence files of a crate", "A crate without a licence file" and "A licence that is another", each sentence of the column in the middle, and the THEN of "A project without a library that names FormData", which names the one error that TypeScript reports where it said that `FormData` is not found.
