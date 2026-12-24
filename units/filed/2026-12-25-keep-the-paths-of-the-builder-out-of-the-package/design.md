# Design

## Context

`scripts/build-parser.ts` runs `cargo build --release` for the target `wasm32-unknown-unknown`, and the packed file holds its result as `parser/out/parser_bg.wasm`.

Facts that were run on 2026-12-25, with cargo and rustc 1.100.1:

- The file built from `main` held the home folder of the user 18 times, each time at the start of the path of a source file of a crate under `.cargo/registry/src/`. It also held paths that start with `/rustc/` and `/cargo/registry/`, which come with the standard library and name no folder of the builder. It held no path of the checkout: the compiler gets the files of the parser itself by paths relative to its crate.
- The profile setting `trim-paths = "all"` of `parser/Cargo.toml` was refused: "feature `trim-paths` is required", "not stabilized in this version of Cargo".
- With `--config 'build.rustflags=["--remap-path-prefix=<folder of cargo>=cargo"]'` on the command of the build, the file held the home folder 0 times, and the same paths start with `cargo/registry/src/`.
- With `CARGO_HOME` set to a folder outside the home folder, the same build held neither that folder nor the home folder.
- The test of this unit failed on the build without the setting, and passed on both builds with it.

## Goals / Non-Goals

Goals:

- No file of the package names a folder of who built it.

Non-Goals:

- Builds that are equal byte for byte on two machines.
- Taking the names of the crates out of the parser.

## The parts

| Part | What it does |
| --- | --- |
| `scripts/folder-of-cargo.ts` | Gives the folder in which cargo keeps its crates: `CARGO_HOME` of the environment, or `.cargo` of the home folder |
| `scripts/build-parser.ts` | Gives the build of the parser the flag `--remap-path-prefix`, from that folder to `cargo`, as `build.rustflags` on the command line |
| `test/package.test.ts` | Reads each file of the installed package as bytes and fails when one holds the home folder of the user, the folder of cargo or the checkout |

## Decisions

### The compiler writes `cargo` for the folder of cargo

- The flag is `--remap-path-prefix=<folder of cargo>=cargo`, and the script reads the folder at each build as cargo does: from `CARGO_HOME`, or `.cargo` of the home folder.
- Reason: each path of the builder that was found starts with that folder, and the folder may lie outside the home folder.
- Rejected: the profile setting `trim-paths`, which cargo 1.100.1 refuses as not stable. A flag for the home folder, which leaves the path whole when `CARGO_HOME` points elsewhere. A flag for the checkout, whose paths the compiler does not write. Cutting the paths out of the built file with a tool, which is one more tool and changes a file after its build.

### The flag is given on the command line of the build

- The script passes `--config build.rustflags=[…]` to `cargo build`.
- Reason: the folder differs for each builder, so a file of the repository cannot hold it.
- What it costs: an environment variable `RUSTFLAGS` of the builder takes the place of `build.rustflags`, and the flag is then not given. The test fails on such a build.

### The test reads the installed package

- The test reads the files under `node_modules/lumeki` of the project that the other tests of the package install into, and looks for three folders: the home folder, the folder of cargo and the checkout.
- Reason: that is what a project gets. A later file or a later change of the build that brings one of those folders is found without a change of the test.

## The questions of the levels

| Question | Answer |
| --- | --- |
| What is taken from outside, and what happens on a value that fails? | `CARGO_HOME` of the environment and the home folder of the user, from the system. A build whose flag does not take effect gives a package that the test refuses |
| How far does a failure reach? | The test fails in the check of a pull request and in the workflow that publishes, before anything is published |

## Risks / Trade-offs

- [A crate comes from a folder that is none of the three, such as a path dependency on another disk] → `parser/Cargo.toml` names crates of the registry alone. The test does not look for such a path.
- [The first build after this change compiles every crate again] → Once for each machine, since the flags of the compiler changed.

## How it is tested

- The scenario has a test of its name.
- The test compares bytes: it reads each file as Latin-1 text and looks for each folder as the system and the environment give it.
- A build with `CARGO_HOME` elsewhere loads every crate anew over the network, so no test makes one. It was run once by hand.

## Scenario review

One run searched the one requirement and its one scenario, and returned 1 clause, shown, and 2 behaviors.

Ended: 2026-12-24T23:51:22Z

Cut:

- Written: the requirement "The package does not name the home folder of who built it" with the scenario "The home folder of who built the package", since it is new.
- Nothing was split, taken out or reworded before the search.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| The crates that cargo compiles lie outside the home folder, in a folder whose path names the person, and the parser holds that path whole | The requirement names the folder of cargo and the checkout beside the home folder, and has the name "The package does not name the folders of who built it". The proposal gives the harm as a folder that names a person | The scenario "The folders of who built the package" looks for the three folders. The flag of the build is for the folder of cargo |

Asked:

- none

Dropped:

- Each path loses more than the folder of the builder, so that the name of the crate is gone. The proposal allows it: "It does not take the rest of a path out: the name and the version of a crate, and the path of a file in it, may stay." That sentence read "It leaves the rest of each path as it is" when the run read it, and was reworded, since it states a limit of the change and no promise.

Not searched: the folder of cargo and the checkout in the requirement and in its scenario.
