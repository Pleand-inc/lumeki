# lumeki

A DOM for tests that read the HTML of a server, written in Rust and TypeScript. It takes the place of jsdom in tests that need no browser: it runs no script, loads nothing, draws nothing and computes no style.

It is not released yet. It reads pages today. Filling in and sending their forms comes next.

```ts
import { parse } from "lumeki";

const document = parse(await response.text());

document.querySelector("main h1")?.textContent;
document.querySelectorAll('nav a[href^="/items"]').length;
document.querySelector("img")?.getAttribute("alt");
```

- The document is the one that a browser with scripting turned off builds.
- A part of the DOM that lumeki does not hold throws an error that names it, so no test passes because something is missing.
- A document does not change. Setting a text or an attribute throws.

The specs are in `specs/`, one folder a part, and a change to them is a unit in `units/`, kept with `spec-units`.

## Working on it

It needs Node.js 26, pnpm and `rustup`, which installs the Rust that `parser/rust-toolchain.toml` names. The Rust of Homebrew cannot build WebAssembly.

```sh
git submodule update --init
pnpm install
pnpm run build:parser
pnpm run test
```

The checks of a pull request are in `.github/workflows/check.yml`.

`src/members-of-the-dom.json` holds the members that a browser gives to each kind of node. `pnpm run members:write` writes it again after a new version of TypeScript.

## Licence

Apache-2.0, in `LICENSE`.
