# Design

## Context

- The figures come from trials that are not the code of this unit, on 2026-12-24, on one busy Mac with Apple silicon, with Node.js 26.15.1, jsdom 31.3.0, html5ever 0.40.1 and scraper 0.29.0. They are CPU time, and compare two ways on one machine.
- The facts on html5ever, WebAssembly, napi-rs and jsdom were read in their code and documents on that day.
- The levels of design that the unit touches are the code and the architecture. It has no screen.

## Goals / Non-Goals

Goals:

- A test that reads the HTML of a server gets the same answers as with jsdom, for less time and memory.
- A test never passes because lumeki lacks something.
- One package that works on each machine without a build.

Non-Goals:

- Forms, a change of the document, events, scripts, styles.
- Being a stand-in for jsdom under its name and its interface.
- The build for npm and the release.

## The parts

```text
html ──▶ parser.wasm (Rust) ──▶ one Uint32Array ──▶ Page (TypeScript) ──▶ Document, Element, Text …
         html5ever + scraper     nodes, attributes,    reads the numbers     made when a test
         build the tree          places of texts,                            first touches the node
                                 the texts as bytes
```

| Part | What it does |
| --- | --- |
| `parser/src/lib.rs` | The one function that WebAssembly gives: a text in, numbers out |
| `parser/src/page.rs` | Walks the tree of scraper and writes a row for each node |
| `parser/src/texts.rs` | Writes each text once at its place, and equal names and values one time |
| `parser/bindings/` | A program that writes the code at the border of WebAssembly, with the library of `wasm-bindgen` at the version that the parser uses. `scripts/build-parser.ts` runs it after the build |
| `src/parser.ts` | Loads the file, hands the text over, and replaces an instance that failed or grew |
| `src/page.ts` | The rows of one page: the relations, the texts and the attributes, by the number of a node |
| `src/selectors/` | Turns a selector into a function that says whether it matches a node |
| `src/nodes/` | The classes that a test holds, which ask `page.ts`. `classes.ts` gives each of them its members of a browser: those that are held, and for each other one a getter that throws |
| `src/serialize.ts` | Writes the HTML of a node |
| `src/members-of-the-dom.json` | The members that a browser gives to each kind of node, written by a script from `lib.dom.d.ts` |

A row holds the kind of the node, its name, its parent, the node before it, the node after it, the end of what is inside it, the place of its text or its attributes, and the count of its attributes. The kind of an element tells HTML, SVG and MathML apart. A doctype holds its two identifiers in the last two places, and the fragment of a template the number of the template. The rows stand in the order of the document, and the contents of the templates after it. So what is inside a node is the rows from the next one to its end, a selector is tried by one pass over them, and the smaller number stands first in the document.

## Decisions

### The parser is html5ever, reached through scraper

- html5ever calls a tree that its user writes. scraper brings one, and our code reads that tree and writes the rows.
- Reason: html5ever passed 3,513 of the 3,515 cases of `html5lib-tests` that it names, and was the faster parser in the trial: 8 ms for 11,010 nodes, against 14 ms for parse5 in JavaScript with the same rows.
- Reason for scraper: a tree for html5ever is changed through a shared reference, which the lint of the repository refuses with `RefCell` and `Cell`. scraper holds that in its own code. The trial over it was as fast as the one with a tree of our own.
- Rejected: a tree of our own, with an exception in the lint. It saves nothing that was measured.
- Rejected: parse5, which needs no build. It costs 1.7 times the parsing and 3 times the loading, and drops the elements inside `<select>` that the Standard now keeps.
- Cost: scraper does not take HTML inside `annotation-xml` of MathML as HTML, and leaves `selectedcontent` empty. These are the 6 of the 1,575 cases of whole documents in `html5lib-tests` that differ. A tree around that of scraper would mend them, and the lint refuses it, since its interface asks for a lifetime with a name. scraper also brings `selectors` and `cssparser`, which are under MPL-2.0 and whose source the package has to name.
- Cost: scraper does not tell which form a field belongs to when the parser alone knows it, as for a form that stands right inside a `table`. The unit on forms goes by the elements around the field and the attribute `form`, as jsdom does.

### The parser is one file of WebAssembly, and no addon for each system

| 11,010 nodes | Addon (`.node`) | WebAssembly |
| --- | --- | --- |
| Parsing | 5.4 to 6.2 ms | 7.8 to 9.0 ms |
| Loading, once a test file | 3 to 5 ms | 10 to 17 ms |
| Files to build and publish | one for each system, 8 or more | one |
| A failure inside the parser | ends the process, unless it is caught in Rust | an error that a test can catch |

- Reason: against jsdom, which takes about 450 ms to load, the two are alike. One file takes away a build for each system, a package for each of them, and the faults of npm with optional packages in lock files.
- Rejected: an addon. It would save about 15 ms of CPU time for a test file.
- `wasm-bindgen` writes the code at the border, since the lint refuses `unsafe`. Its trial was as fast as one with pointers of our own.

### One call hands over one list of numbers

- The function returns a `Vec<u32>`: the counts, the rows, the attributes, the places of the texts, and the bytes of the texts, four in a number.
- Reason: a class that WebAssembly exports brings `Rc`, which the lint refuses, and each more call copies once more.
- The places of the texts count units of UTF-16, because JavaScript cuts the one decoded text by them.

### One instance serves the pages of a process, until it fails or grows past 4 MB

- Reason: a page of 20 nodes took 0.09 ms with an instance that is kept, and 0.22 ms with a new one for each page. The memory of an instance never shrinks, and `process.memoryUsage()` of Node.js counts it in `rss` alone, not in the heap, in `external` or in `arrayBuffers` (run): a page of 1.6 MB left 43 MB.
- 4 MB, because a page of up to about 4,500 nodes stays below it, and above it a new instance costs little beside the parsing: 4.4 ms against 4.2 ms for 6,000 nodes, and 11.8 ms against 9.0 ms for 12,000. What a process keeps for the parser is then less than two pages of 12,000 nodes take.
- An instance that failed is dropped, since nothing tells what its memory then holds.

### The entry is `parse`, and not a class named `JSDOM`

- Reason: a class with that name promises windows, options and events that are not here. A test changes one line: `new JSDOM(html).window.document` becomes `parse(html)`.
- Cost: each test file that moves is changed, and its types for elements come from `lumeki`.

### The selectors are read and matched by code of our own

- Reason: `css-select` 7.0.0 was tried over the same rows with 116 selectors, each from the document and from one element, against jsdom. 156 of the 232 answers were the same. It takes `:contains(a)`, `p >` and `[a!=b]`, which every browser refuses, finds `<p> </p>` for `:empty`, and misses the fields inside a disabled `fieldset`.
- Rejected: `selectors` of Servo inside the parser. The tree would have to stay in WebAssembly, each question would cross the border, and the state of a field, which the next unit adds, lives in TypeScript.
- Cost: this is the largest part of the unit. Its answers are compared with those of jsdom, over pages and selectors that are written down and over ones put together at random.

### A member that is missing throws, by a list from the types of TypeScript

- A script writes `src/members-of-the-dom.json` from `lib.dom.d.ts`: for each tag its members, and for each other kind of node. A test fails when the file is not what the script writes.
- Reason: jsdom answers `undefined` for `innerText`, so `expect(element.innerText).toBeUndefined()` or a comparison of two such values passes without a check.
- Rejected: throwing for each unknown name. Test libraries ask an object for names such as `then`, `toJSON` and `asymmetricMatch`, and a browser gives `undefined`.
- Cost: code that asks whether a member exists, such as `if (element.checkVisibility)`, throws here.
- `String(element)` of a link throws too, since a browser gives the address of the link there.

### Classes and ids go without case where a browser reads a page in quirks mode

- A page without a doctype is read in quirks mode, and a browser then finds `class="A"` with `.a`. The parser tells the mode, and a fifth count in front of the rows carries it.
- Reason: a test often parses a part of a page, without a doctype. The answer is that of a browser and of jsdom (run).

### Two elements are equal by the rule of `isEqualNode`

- Vitest asks an element for `isEqualNode`. `assert.deepEqual` of Node.js asks nothing, and compares the enumerable values that an object holds itself.
- So each node holds one such value beside those of the DOM, `asComparedByTests`, a getter that gives its HTML with the attributes in the order of their names. Tried with Node.js 26.15.1: without it `assert.deepEqual` took `<p>a</p>` and `<p>b</p>` for equal, and with the getter it told them apart. The message of a failure then holds the HTML too.
- Cost: `Object.keys(element)` gives a name that no browser has.
- Vitest copies a value before it prints it: a new object of the same prototype, with the properties that the value holds itself. So a node keeps where it stands in two such properties, its row and a function that gives the nodes of its page, which the copy takes along as it is, and no member of a node is private. The function is one for a page, so a node costs no closure of its own. The copy then answers as the node does, and Vitest prints it as an element.
- Rejected: telling `Object.prototype.toString` the name of the interface, such as `[object HTMLParagraphElement]`, which keeps Vitest from copying. `assert.deepEqual` of Node.js then asks each value for `href` to see whether it is a URL, and a link throws, since lumeki does not hold `href` (run).

### The lists that a node gives do not follow a change

- Reason: nothing changes a document in this unit. The unit that adds a change decides what the lists then do.

## The questions of the levels

| Question | Answer |
| --- | --- |
| What does each side own? | Rust owns how HTML becomes a tree. TypeScript owns what a test asks of it. The rows are the contract, and one test in TypeScript reads a page with each kind of row |
| What is taken from outside, and what happens on a value that fails? | One text. Every text gives a document. A value that is no text is refused by the types, and at run time with a `TypeError`, since a forgotten `await` would else give a page that holds `[object Promise]` |
| How far does a failure reach? | One call of `parse`. The next one works |
| What is compatible? | Nothing is released, so nothing has to stay |

## Risks / Trade-offs

- [html5ever 0.40.1 takes time that grows with the square of the depth: 5,000 nested elements took 0.8 s, 20,000 took 20 s] → Accepted for pages of one's own. A later version of html5ever holds a limit of 512.
- [scraper is behind html5ever by a release at times] → The versions are fixed in `Cargo.lock`, and both are raised together.
- [jsdom is the measure of most answers and can be wrong] → Where the HTML Standard says something else, the Standard holds, and the test names the case.
- [A test that compares the cost with jsdom depends on the machine] → It compares two medians on one machine, and asks for a half where the trial took a sixth.

## How it is tested

- `node:test` runs the tests. Each scenario is tied to its test by its name, and a test fails when a scenario has none.
- The scenarios on Vitest run Vitest in a process of its own over assertions that fail, and read what it prints.
- The types are checked over files that a test writes from what the nodes answer: one line for each member that is held, and one for each that is not.
- The cases of the parser come from `html5lib-tests`, a submodule at the commit f994590f, which is under MIT and in no package.
- jsdom, Vitest and `fast-check` are used by tests alone.
- The checks of `code-checks` run on the Rust and on the TypeScript, on each pull request on GitHub.

## Scenario review

21 requirements and 40 scenarios searched: 66 clauses, 28 not shown (8 without a scenario and 20 in part), 12 behaviors.

2 requirements searched again after the unit was built, since a sentence of the first and a scenario of the second changed: "The document is the one that a browser builds without scripts" and "A node gives its HTML". 7 clauses, 1 not shown in part, 1 behavior.

Ended: 2026-12-24T13:13:34Z

Ended: 2026-12-24T14:32:03Z

Cut:

- Written: every requirement and every scenario, since the four specs are new.
- Split before the search: what a browser refuses (`finding`) and what lumeki does not hold (`missing-parts`) are two requirements, because they throw two kinds of error.
- Split before the search: comparing names (`finding`) stands apart from which selectors are held.
- Reworded: a missing member goes by the tag of the element, so that `value` of a paragraph is `undefined` as in a browser.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| A page nested deep gives a document | | "Elements nested deep" |
| A value that is no text gives the page `[object Promise]` | "SHALL throw a `TypeError` for a value that is no text" | "A value that is no text" |
| No handler runs | | "A page that would run and load" sets a value in `onerror` |
| References in an attribute, and a carriage return alone | | "Characters of several lengths" and "Line ends" name them |
| A small page costs as much as with jsdom | "for a small page and for a large one" | "A page of 20 nodes and one of 11,000" |
| Dropped pages keep their memory | "A document that nothing refers to any more SHALL give its memory back" | "Pages that are dropped" |
| A failure takes the documents before it along | "SHALL leave each document that was given before as it was" | "A page after a failure" reads the first |
| The first of several, and the nearest of two | | "The first of several"; "The element, one around it and none" has two lists |
| Case of MathML, of an attribute of SVG, of an id and of each listed attribute | | "Case in names and values", "Names of MathML", "Each attribute whose value has no case" |
| `.a` misses `class="A"` on a page in quirks mode | "in any case on a page that a browser reads in quirks mode" | "A page without a doctype" of `finding` |
| Tags by name, in another case, all of them, and their order | "in any case for an element of HTML, and each element for `*`" | "A tag in another case, and each tag"; "Several classes" gives two |
| `:where()` passes over what is unknown | | "An unknown part inside a list that forgives" |
| The text of a text, of a doctype and of a fragment | "of an element and of a fragment" | "Texts, a comment and a template" |
| A value that is not empty, `hasAttribute`, `attributes`, `id` and `className` | | "Attributes that are there, empty and missing" |
| `ownerDocument` | "and `null` for the document itself" | "The document of a node" |
| `nodeType`, `nodeName`, `namespaceURI`, the constants and the names of the classes | | "Names of HTML and of SVG" and "Each kind of node" |
| `documentElement`, `head`, `body`, `doctype`, and the first of two titles | | "The parts of a page", "A page without a doctype" and "Several titles" of `reading` |
| The HTML of a `noscript` | | "What is escaped and what is not" |
| Two elements that differ in a text or a child are equal | "Two elements SHALL be equal when their tag, their attributes, whatever the order of these, and their children are equal" | "Two elements that are alike" |
| `assert` prints and compares an element | | "Two elements that are alike" and "An assertion of Node.js that fails" |
| A failure on a document, a text or a list is an error of lumeki | "a document, an element, a text or a list of elements" | "A failure on a document, a text and a list" |
| A missing member of a list is `undefined` | "or to a list of nodes, of classes or of attributes" | "Each member that the types name" reads the lists |
| `:where()` and `:has()` with a part that is not held | | "States, languages and pseudo-elements" |
| `dataset.state = "open"` is kept | "of its `dataset` or of a list" | "An assignment and a call" |
| The types leave out a member that is held | | "A test that uses each member that is held" |
| `querySelector<HTMLInputElement>` brings missing members in | "SHALL let no test name another type for what a selector finds" | "A test that names a type for what it finds" |
| A `template` that declares a shadow root stays a `template`, and the proposal did not name it among the differences | | "A template that declares a shadow root", and the proposal names it. The sentence of the requirement allows it, since the parser does it |
| `innerHTML` and `outerHTML`, each by its name | | "What is escaped and what is not" and "A page that is written and parsed again" name them |

Asked: none. The proposal says what lumeki does with a value that is no text, with a failure, with the memory and with two equal elements, and is put forward with these sentences.

Dropped: none

Not searched: the 16 scenarios and the sentences that this review added.
