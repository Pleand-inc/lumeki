# package

## Purpose

A project gets lumeki as a package of npm and uses it with nothing else installed.

## Requirements

### Requirement: The build writes the package anew

`pnpm run build` SHALL write into `dist/` a JavaScript file and a file of types for each module of `src/`, and the JSON file that a module imports, and SHALL leave in `dist/` no file of a build before it.

#### Scenario: A file of an earlier build

- **WHEN** `dist/` holds a JavaScript file and a file of types of a module that `src/` does not hold, and `pnpm run build` is run
- **THEN** the two files are gone, and each module of `src/` has its two files in `dist/`

### Requirement: The package works where it is installed

The file that `pnpm pack` writes after `pnpm run build`, installed into a folder outside the repository that holds no other package, SHALL give what `lumeki` exports to a JavaScript file that Node.js 26 runs there.

#### Scenario: A project that reads a page and fills its form

- **WHEN** the packed file is installed into an empty folder outside the repository, and Node.js runs there a JavaScript file that parses a page with a heading and a form, sets the value of a field and makes the `FormData` of the form
- **THEN** the file prints the text of the heading and the name and the value of the field, and ends with 0

### Requirement: The package gives its types

TypeScript SHALL read the types of `lumeki` from the installed package with no other package, also when it checks the files of types of the package themselves, in a project that names the library `dom` or the library `webworker`, and SHALL report a use that the types of the repository report. The types name the `FormData` of the runtime, so a project that names neither library needs the types of Node.js.

#### Scenario: A project in TypeScript

- **WHEN** a folder with the installed package and no other package holds a TypeScript file that parses a page, narrows what it finds with `HTMLInputElement` and sets `value` to a text, and TypeScript checks it without `skipLibCheck`, once with the library `dom` and once with the library `webworker`
- **THEN** TypeScript reports nothing either time

#### Scenario: A use that the types refuse

- **WHEN** that file also sets `value` of the field to the number 5, and TypeScript checks it with the library `dom`
- **THEN** TypeScript reports that line, and no other

#### Scenario: A project without a library that names FormData

- **WHEN** TypeScript checks the first file with the library `esnext` alone and no package of types
- **THEN** it reports one error, in the file of types of the package that names the `FormData` of the runtime

### Requirement: The package holds what a project needs and nothing else

The packed file SHALL hold the JavaScript files and the files of types that the build writes from `src/`, the JSON file that they import, the files of `parser/out/`, `README.md`, `LICENSE`, `THIRD-PARTY-NOTICES.md` and `package.json`. It SHALL hold nothing else: no TypeScript source, and nothing of the tests, the scripts, the specs and the units of the repository, built or not.

#### Scenario: The files of the package

- **WHEN** the files of the packed file are listed
- **THEN** `README.md`, `LICENSE`, `THIRD-PARTY-NOTICES.md`, `package.json`, the four files of `parser/out/` and `dist/src/members-of-the-dom.json` are there, each module of `src/` has a `.js` and a `.d.ts` file under `dist/src/`, and the list holds no other file

### Requirement: The package asks a project for Node.js alone

The `package.json` of the packed file SHALL name no package that a project installs with it and no script that an install of the package runs, SHALL name Node.js 26 or later as its engine, and no other engine, no operating system and no processor, and SHALL give `lumeki` from `dist/`.

#### Scenario: The package.json of the package

- **WHEN** the `package.json` of the packed file is read
- **THEN** it has no `dependencies`, no `peerDependencies`, no `optionalDependencies` and none of the scripts `preinstall`, `install` and `postinstall`, `engines` holds `node` as `>=26` and nothing else, it has no `os` and no `cpu`, and `exports` gives `lumeki` from `dist/`

### Requirement: The notices name what the parser is built from

`THIRD-PARTY-NOTICES.md` SHALL hold, for each crate that the parser depends on for WebAssembly, lumeki's own crate and the crates of build scripts and of tests left out, the name of the crate, its version, its licence as the crate states it, the address of its source, and each licence file that the crate carries, as it stands there. A licence file is a file at the top of the crate whose name starts with `LICENSE`, `LICENCE`, `COPYING`, `NOTICE`, `UNLICENSE` or `COPYRIGHT`, in capital or small letters. A crate that carries no licence file SHALL have the text of its licence from `parser/licences/`. A crate that the parser reaches only by a feature that another crate of the workspace turns on is not one of them. The notices SHALL also hold the standard library of Rust at the version of the toolchain that builds the parser, with its licence, the address of its source and the licence files of `parser/licences/standard-library/`, as one block that names no crate that the standard library is itself built from.

#### Scenario: The notices as they stand

- **WHEN** `pnpm run notices:check` is run in the repository
- **THEN** it ends with 0

#### Scenario: The crates that the parser names

- **WHEN** the notices of the repository are read
- **THEN** they hold a block for each dependency that `parser/Cargo.toml` names, at the version that it names

#### Scenario: A crate of a build script

- **WHEN** the notices of the repository are read, while `cargo tree` names `phf_codegen` under the parser as the dependency of a build script alone
- **THEN** they hold no block for `phf_codegen` and none for `lumeki-parser`

#### Scenario: The licence files of a crate

- **WHEN** the notices are written for a crate that carries a file `LICENSE-MIT` with a copyright line of its own and a file `LICENSE-APACHE`
- **THEN** the block of that crate holds its name, its version, its licence, the address of its source and both files with each line as it stands

#### Scenario: A licence file of another name

- **WHEN** the notices are written for a crate that carries the files `LICENSE`, `licence.txt`, `COPYING`, `NOTICE`, `UNLICENSE`, `COPYRIGHT` and `README.md`
- **THEN** the block of that crate holds each of them but `README.md`

#### Scenario: A crate without a licence file

- **WHEN** the notices are written for a crate under MPL-2.0 that carries no licence file, and for a crate without one whose licence `parser/licences/` does not hold
- **THEN** the block of the first holds the text of `parser/licences/MPL-2.0.txt`, and the second fails with the name of the crate and of its licence

#### Scenario: A crate that only another crate of the workspace asks for

- **WHEN** the notices of the repository are read, while `cargo tree` names `serde` under the crate of the bindings and not under the parser
- **THEN** they hold no block for `serde`

#### Scenario: The standard library of Rust

- **WHEN** the notices are written for the standard library of Rust
- **THEN** its block names the version that `parser/rust-toolchain.toml` names, the licence `MIT OR Apache-2.0`, the address of its source and the files `LICENSE-APACHE` and `LICENSE-MIT` of `parser/licences/standard-library/`, and it is the last block of the notices of the repository

### Requirement: A check holds the notices to the parser

`pnpm run notices:check` SHALL write the notices anew, without changing the file, and SHALL end with 1 and name the crate when the block of a crate differs from that of the file, is missing there, or stands there for a crate that the parser does not depend on.

#### Scenario: A crate that the notices do not name

- **WHEN** the check reads notices from which the block of one crate was taken out, and notices in which the version of one crate is another
- **THEN** each time it ends with 1 and names that crate with the version that the parser depends on

#### Scenario: A crate that is not built in

- **WHEN** the check reads notices with a block for a crate that the parser does not depend on
- **THEN** it ends with 1 and names that crate

#### Scenario: A licence that is another

- **WHEN** the check reads notices in which the licence of one crate is another, and notices in which a line of a licence file of one crate is changed
- **THEN** each time it ends with 1 and names that crate

### Requirement: The check of a pull request tries the package

`.github/workflows/check.yml` SHALL run `pnpm run notices:check` and the tests of the repository, among which the test of the package builds the package, packs it, installs it and uses it.

#### Scenario: The steps of the check

- **WHEN** the steps of `.github/workflows/check.yml` are read
- **THEN** one runs `pnpm run notices:check` and one runs `pnpm run test`, both after the step that builds the parser, and the tests of the scenarios of this spec are files that `pnpm run test` runs

### Requirement: The package does not name the folders of who built it

No file of the package, the compiled parser among them, SHALL hold the path of the home folder of the user who ran the build, of the folder in which cargo keeps the crates that it loads, or of the checkout of the repository that was built.

#### Scenario: The folders of who built the package

- **WHEN** the package is built, packed and installed, and each of its files is read as bytes
- **THEN** none of them holds the path of the home folder of the user who ran the build, of the folder of cargo or of the checkout
