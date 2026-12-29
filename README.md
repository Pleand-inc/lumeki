# lumeki

A DOM for tests that read the HTML of a server, written in Rust and TypeScript. It takes the place of jsdom in tests that need no browser: it runs no script, loads nothing, draws nothing and computes no style.

It reads pages, changes their tree, and fills in their forms.

```sh
pnpm add -D lumeki
```

```ts
import { FormData, HTMLFormElement, HTMLInputElement, parse } from "lumeki";

const document = parse(await response.text());

document.querySelector("main h1")?.textContent;
document.querySelectorAll('nav a[href^="/items"]').length;
document.querySelector("img")?.getAttribute("alt");

const form = document.querySelector("form");
const mail = document.querySelector('input[name="mail"]');
if (form instanceof HTMLFormElement && mail instanceof HTMLInputElement) {
  mail.value = "a@b.example";
  form.checkValidity();
  await fetch("https://shop.example/join", {
    method: "POST",
    body: new FormData(form),
  });
}
```

- The document is the one that a browser with scripting turned off builds.
- A part of the DOM that lumeki does not hold throws an error that names it, so no test passes because something is missing.
- A test makes nodes with `createElement`, `createElementNS` and `createTextNode`, puts them in and takes them out with `append`, `appendChild`, `insertBefore`, `removeChild` and `remove`, and sets `innerHTML`, `textContent`, `nodeValue` and attributes. Another change, such as setting `outerHTML` or `className`, throws an error that names it.
- The value of a field of text, a checked box and a selected option are set beside the document. The validity of a field and the `FormData` of a form answer from them, and no event is fired.
- A member of a field, of an option or of a form that gives an attribute writes that attribute when a test sets it: `name`, `type`, `method`, `enctype`, `disabled`, `required`, `readOnly`, `multiple`, `noValidate`, `defaultChecked`, `defaultSelected`, `rows` of a `textarea`, `size` of a `select`, `defaultValue` of an `input`, and `value` of a button, of an option, of a box and of a hidden field. `defaultValue` of a `textarea` and `text` of an option set the text inside.
- `reset()` of a form gives its fields the state that the page gives them.
- A member of a field takes the kind of value that its type names. Another one, such as a number for `value`, throws a `TypeError`, where a browser turns it into a text.
- What a field holds goes through a change of the page as in a browser. A radio button that is not checked stays so when the checked one of its group is taken out, and a checked one that is put in unchecks the others.

The package runs in Node.js 26 or later and needs no other package. Its types name the `FormData` of the runtime, so a TypeScript project names the library `dom` or `webworker`, or has the types of Node.js. Only what `lumeki` exports is promised: an import of a module under `lumeki/src/` may stop working in any version.

The specs are in `specs/`, one folder a part, and a change to them is a unit in `units/`, kept with `spec-units`.

## Working on it

It needs Node.js 26, pnpm and `rustup`, which installs the Rust that `parser/rust-toolchain.toml` names. The Rust of Homebrew cannot build WebAssembly.

```sh
git submodule update --init
pnpm install
pnpm run build:parser
pnpm run test
```

lumeki keeps a page as the table of the parser until a test changes it, and as linked nodes after that. `pnpm run test` runs every test, and then the tests that read a page or fill its forms once more on linked nodes. `pnpm run test:linked-nodes` runs that second part alone.

`pnpm run build` writes the package: the parser, and `dist/` from `src/`. `pnpm pack` then writes the file that npm takes, and `test/package.test.ts` installs that file into a folder outside the repository and uses it there.

The checks of a pull request are in `.github/workflows/check.yml`.

A version goes to npm when its tag is pushed: `v` and the version of `package.json`, on a commit of `main`. `.github/workflows/publish.yml` builds, tests and publishes it, with trusted publishing of npm and no token.

`src/members-of-the-dom.json` holds the members that a browser gives to each kind of node. `pnpm run members:write` writes it again after a new version of TypeScript.

`test/answers-of-chromium.jsonl` holds what a Chromium answered for the fields of a page after each of the changes that `test/random-steps.ts` makes, and names the version of that Chromium. `test/answers-of-chromium-to-members-that-write.jsonl` holds the same for sequences that also set the members that write an attribute or the text inside, and call `reset()`. `test/changing-fields.test.ts` and `test/writing-fields.test.ts` hold lumeki to these answers and start no browser. `pnpm run chromium:ask <path of a chrome-headless-shell>` asks the browser at that path and writes both files again. Where lumeki answers otherwise, a file holds the answer of lumeki too, with its reason. The command names each sequence that has no reason yet, and the test fails until one is written into the file.

`THIRD-PARTY-NOTICES.md` holds the licence of each crate that the parser is built from, and of the standard library of Rust. `pnpm run notices:write` writes it again after `parser/Cargo.lock` or the toolchain changed, and `pnpm run notices:check` fails while it differs.

## Licence

Apache-2.0, in `LICENSE`. The licences of the crates in the parser are in `THIRD-PARTY-NOTICES.md`.
