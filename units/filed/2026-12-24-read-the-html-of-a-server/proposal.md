# Proposal

## Why

Many tests of a web app ask the server for a page and check what its HTML holds. They need a parser, selectors, texts and attributes. They need no browser, and jsdom brings most of one.

- Measured on 2026-12-24 on eight test files of a web app, with 69 tests that parse the HTML of a server: 13.6 seconds of CPU time with jsdom 31.3.0, and 8.4 seconds with a trial whose parser is in Rust. In one run with jsdom, 3.6 seconds went into loading it, once a file, and 1.4 seconds into parsing. With the trial the two took 0.07 seconds.
- A page of 11,000 nodes took jsdom 73 ms to parse and walk, and 11.6 MB to hold. The trial took 6 ms and 2.1 MB. For a page of 20 nodes it was 7 ms and 1 MB against less than 0.5 ms and 3 KB.
- jsdom answers `undefined` for a part of the DOM that it does not have, such as `innerText`. A test that expects nothing there passes for the wrong reason.

What exists was tried on the same 69 tests. `domparser-rs` took as long as the trial and passed 67, and all of them after one constant was added. `linkedom` passed 60. Neither fills in and sends the forms of a page as a browser does, which the unit after this one adds here, and neither says which part of the DOM it lacks.

## What Changes

The repository gets `parse`, which turns HTML into a document that a test reads.

```ts
import { parse } from "lumeki";

const document = parse(await response.text());

document.querySelector("main h1")?.textContent;
document.querySelectorAll('nav a[href^="/items"]').length;
document.querySelector("img")?.getAttribute("alt");
```

- The document is the one that a browser with scripting turned off builds from the same text. The parser is that of Servo, `html5ever`.
- Selectors, texts, attributes, the relations of the nodes and `innerHTML` answer as in a browser.
- A part of the DOM that lumeki does not hold throws an error that names it. So does a selector that it does not hold, such as `:hover`, for which jsdom finds nothing.
- The types hold what is there and nothing else, so TypeScript refuses a part that is missing before the test runs.
- A page, small or large, costs less than half of the CPU time and of the memory that it costs with jsdom.
- A value that is no text, such as the promise of a forgotten `await`, throws. A parser that fails throws too, and the documents that a test already holds stay readable.
- Test libraries print what a test read and compare it. Two elements are equal when their tag, attributes and children are.

What this does not do:

- It holds no forms: no value of a field, no `:checked` and no `FormData`. The next unit adds them.
- It changes no document. A test that sets a text or an attribute gets an error.
- It runs no script, loads nothing, fires no event and computes no style.
- It is not published. The build for npm and the first release are units of their own, and the first release waits until the forms are there.
- It follows html5ever 0.40.1 where that differs from the HTML Standard: a processing instruction such as `<?xml?>` is a comment, `<search>` does not close an open `<p>`, `<selectedcontent>` stays empty, HTML inside `annotation-xml` of MathML lands behind the formula, and a `template` that declares a shadow root stays a `template`, as it does with jsdom.
- A page whose elements are nested thousands deep is slow: 5,000 nested elements took 0.8 seconds, and 20,000 took 20.

## Capabilities

### New Capabilities

- `parsing`: how HTML becomes a document, and what that costs.
- `finding`: which elements a selector finds.
- `reading`: the texts, the attributes, the relations and the HTML of a node.
- `missing-parts`: what happens at a part of the DOM that lumeki does not hold.

### Modified Capabilities

None.

## Impact

- The repository gets its first code: a crate in Rust, which is built to one WebAssembly file, and a package in TypeScript.
- Who works on the repository needs `rustup`, since the Rust of Homebrew cannot build WebAssembly. Who uses the package needs neither Rust nor a build.
- GitHub runs the checks of the repository on each pull request.
- The tests compare with jsdom and with the cases of `html5lib-tests`. Both are used by the tests alone.
