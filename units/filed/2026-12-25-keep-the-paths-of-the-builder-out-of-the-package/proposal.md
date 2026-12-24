# Proposal

## Why

The parser of the package is compiled Rust, and the compiler writes into it the path of each source file whose code can stop the program. Those paths start with the folder in which cargo keeps the crates that it loads, which lies in the home folder of who ran the build: in a package that was built from `main` on 2026-12-25, `parser/out/parser_bg.wasm` held that home folder 18 times.

A version on npm is read by everybody and cannot be taken back. A folder of a person names that person, and the first version is built on the machine of a person.

## What Changes

- The build of the parser tells the compiler to write `cargo` where a path starts with the folder of cargo.
- A test reads each file of the package as it is installed, and fails when one holds the home folder of who built it, the folder of cargo or the checkout of the repository.

What this does not do:

- It does not take the rest of a path out: the name and the version of a crate, and the path of a file in it, may stay. The notices of the package name those crates already.
- It does not make two builds on two machines equal byte for byte.

## Capabilities

### Modified Capabilities

- `package`: a new requirement, "The package does not name the folders of who built it".

## Impact

- `scripts/build-parser.ts`: one more setting for the build of the parser.
- `scripts/folder-of-cargo.ts`, new: where cargo keeps its crates.
- `test/package.test.ts`: one more test.
