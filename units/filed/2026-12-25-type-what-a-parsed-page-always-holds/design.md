# Design

## Context

`Node` holds one getter `textContent` and one getter `ownerDocument` for every kind of node, so TypeScript reads both as possibly `null` on each of them. `Document` reads its `documentElement`, `head` and `body` from its children with a search that may find nothing, so the three are possibly `null` too.

Facts that were read or run on 2026-12-25:

- The types of a browser that TypeScript ships (`lib.dom.d.ts` of `tsrs` 7.1.0-rc.1) declare `textContent` as `string` on `Element`, `DocumentFragment` and `CharacterData`, and as `null` on `Document` and `DocumentType`. They declare `ownerDocument` as `Document` on those and on `DocumentType`, and as `null` on `Document`. They declare `documentElement` and `body` as `HTMLElement`, and `head` as `HTMLHeadElement`.
- The parser, html5ever, makes the `html` for every token of the mode "before html", the end of the text included, a `head` in the mode "before head", and a `body` or a `frameset` after the head. `test/parsing.test.ts` holds the page of the empty text. The 1,775 inputs of html5lib-tests and 40,000 random pages gave no page without one of the three.
- The DOM standard gives `null` for those parts to a document that a script made or changed. The package runs no script, changes no document, and gives a document only from `parse`.
- A page of frames has no `body`: `document.body` is its `frameset`, in a browser as in the package.
- In a repository whose tests read the pages of a server, the package in the place of jsdom gave 83 errors of the type check, 79 of them for these four members.

## Goals / Non-Goals

Goals:

- A test that was written against the types of a browser reads those members of a page without a check.
- The types stay true: no value at run time breaks what they say.

Non-Goals:

- A new member of the DOM.
- The types `HTMLElement`, `HTMLHeadElement` and `HTMLBodyElement`.
- A type for `parentNode` narrower than `Node`.

## The parts

| Part | What it does |
| --- | --- |
| `src/nodes/node.ts` | Declares `textContent` and `ownerDocument` as members that each class below it gives |
| `src/nodes/element.ts`, `document-fragment.ts` | `textContent` is the texts inside, `ownerDocument` is the document of the page |
| `src/nodes/character-data.ts` | `textContent` is the data, `ownerDocument` is the document of the page |
| `src/nodes/document-type.ts` | `textContent` is `null`, `ownerDocument` is the document of the page |
| `src/nodes/document.ts` | `textContent` and `ownerDocument` are `null`. `documentElement`, `head` and `body` give the element, and stop with an error on a page that lacks it |
| `src/lumeki.ts` | Exports the type `ParentNode` |

## Decisions

### Each class of a node gives its own `textContent` and `ownerDocument`

- `Node` declares the two members without a body, and `Element`, `DocumentFragment`, `CharacterData`, `DocumentType` and `Document` each hold a getter for both. `documentAround` of the tree, which chose between the document and `null` by the row, goes.
- Reason: TypeScript takes the type of a member from the class that holds it. One getter in `Node` has one type for every kind, and a getter in `Node` that the classes below narrow would be code that no node reaches.
- Rejected: a second declaration of the type beside the getter of `Node` (`declare readonly`, or an interface of the same name), which TypeScript refuses for a member that the class above holds as an accessor. A type assertion in one getter, which the lint refuses and nothing checks.

### The three parts of a document stop with an error where the element is missing

- `documentElement`, `head` and `body` look for the element as before, and throw a `TypeError` that names the part when it is not there.
- Reason: the rows that the parser gives do not say by their type that the three are there, so the code has to say what it does on a page without one. An error at the read names the fault where it is; `null` behind a type that denies it would fail later and elsewhere.
- What it costs: a branch that no page reaches, so no scenario shows it. `elementAt` of the tree holds such a branch already, for a row that is no element.
- Rejected: a type assertion, as above. Having the parser hand over the rows of the three parts in the heading of its rows, which changes the parser and the table for a case that does not occur.

### The three parts are an `Element`

- Their type is the `Element` of the package, never `null`.
- Reason: the package has no class `HTMLElement`, and the spec `missing-parts` lets it export only the class of a kind of element that holds a member of its own. `HTMLBodyElement` would be untrue on a page of frames.
- What it costs: `document.documentElement.lang` is still an error of the type check, since `lang` is not held. A test reads `getAttribute("lang")`.

### `ParentNode` is exported as a type alone

- `src/lumeki.ts` names it under `export type`.
- Reason: a browser has no value of that name, and a test names it only as the type of a parameter.

### The members that the same tests read and the package does not hold stay out

- `selectedOptions` and `labels` of a field, `lang` of an element, `Element` as a value and `querySelector` typed by the name of a tag are not added.
- Reason: the proposal gives it for each. Each has one line in a test that reads the same from what is held.

## The questions of the levels

| Question | Answer |
| --- | --- |
| Which module owns the rule? | Each class of a node owns what its `textContent` and its `ownerDocument` are. `Document` owns that a page has its three parts |
| What is taken from outside, and what happens on a value that fails? | The rows of the parser. A table of rows without an `html`, a `head` or a `body` stops the read of that part with an error that names it |
| What does a caller of before see? | The same values. A read with `?.` or a comparison with `null` is still accepted by TypeScript |

## Risks / Trade-offs

- [A later way to make a document that is not a page, such as the document of the content of a template, would break the type of the three parts] → The package gives the document of the page for that content, as the spec `reading` says. Such a document would need a class of its own.
- [A lint of a project that refuses a needless `?.` reports the reads that were written for the types of before] → Those reads are then written as they are for a browser.

## How it is tested

- Each scenario has a test of its name.
- The scenarios of the types are files that `test/types.test.ts` writes and has TypeScript check, one read a line, so that a type that widens again is reported on its line.
- The error of a page without one of the three parts has no test: no text gives such a page.

## Scenario review

One run searched the three requirements and their nine scenarios, and returned 15 clauses, 1 of them shown in part, and 3 behaviors.

Ended: 2026-12-25T01:12:10Z

Cut:

- Written: the requirement "The types say what a page always holds" of `missing-parts` with the scenarios "A test that reads what is always there" and "A test that reads what is never there", since it is new. It is a requirement of its own and no sentence of "The types hold what is there", which states other behaviors already.
- Written: the requirement "The type of what holds elements is an export" of `missing-parts` with the scenario "A function that takes what holds elements", since it is new.
- Reworded: the requirement "A document gives its parts" of `reading` got the sentence that every page has the three parts and that the `body` of a page of frames is its `frameset`. Its four scenarios of the main spec stay under their names.
- Written: the scenarios "A page from an empty text" and "A page of frames" under that requirement, one for each condition of the new sentence.
- Nothing was split or taken out.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| "`ownerDocument` SHALL be a document" was shown as not `null` alone: the scenario read `nodeType`, which every node has | The clause itself | "A test that reads what is always there" reads `title` of `ownerDocument`, which a document alone holds |
| `textContent` and `ownerDocument` of a value typed as a node of any kind, such as `firstChild`, are typed as never `null`, though that node can be a document | The spec `reading`: "`null` for a document and for a doctype", and "`ownerDocument` SHALL be the document, and `null` for the document itself". The requirement says now what the two are on a node of an unknown kind | "A test that reads a node of an unknown kind" |
| The exported type `ParentNode` holds `children` alone, so a function cannot ask a selector of it | The proposal: "The same tests name the type `ParentNode` for what a selector is asked of." The requirement names `querySelector` and `querySelectorAll` now | "A function that takes what holds elements" calls both |
| `ParentNode` is exported as a class, and `instanceof ParentNode` passes the type check and runs | The spec `missing-parts`: "the package has no other export that is the class of an element", and an element is an instance of that class. The requirement says now that no value of the name is exported | "A test that uses the type as a value" |

Asked:

- none

Dropped:

- none

Not searched: the sentence on a node of an unknown kind with its scenario, the members that the requirement of `ParentNode` names, the sentence that no value of that name is exported with its scenario, and `title` in the scenario "A test that reads what is always there".
