# Proposal

## Why

The types of the package say that an element may have no text, that a node may have no document, and that a document may have no `html`, no `head` and no `body`. None of that happens to a page that `parse` gave: the parser makes those three elements for every text, the empty one included, and only the document itself has no text and no document.

The types of a browser, which TypeScript ships as `lib.dom`, say so. A test that was written against them reads `element.textContent.trim()` and `document.body.textContent` without a check. When the package of 2026-12-25 took the place of jsdom in a repository whose tests read the pages of a server, the type check reported 83 errors, and 79 of them were those four members: `textContent` 56 times, `body` 16 times, `documentElement` 4 times and `ownerDocument` 3 times. No test failed for them.

The same tests name the type `ParentNode` for what a selector is asked of. The package has that class and does not export its type, so a test gets the type of `lib.dom`, which a document of the package does not fit.

## What Changes

- For TypeScript, `textContent` is a text on an element, a fragment, a text and a comment, and `null` on a document and a doctype.
- For TypeScript, `ownerDocument` is a document on each node but the document, on which it is `null`.
- For TypeScript, `documentElement`, `head` and `body` of a document are an element. What they give does not change. The spec `reading` says now that every page has the three, and that the `body` of a page of frames is its `frameset`.
- The package exports the type `ParentNode`.

What this does not do:

- It adds no member. `selectedOptions`, `labels` and `lang`, which the same tests read, stay parts that are not held: a list of `selectedOptions` that a test kept would not follow the fields, which is why the spec `forms` left it out, and `labels` and `lang` need classes of elements that the spec `missing-parts` does not let the package export. A test reads `selected` of the options, `closest("label")` and `getAttribute("lang")`.
- It does not export `Element` as a value, for the same sentence of `missing-parts`.
- It does not type `querySelector` by the name of a tag. `querySelector("input")` finds an `input` of SVG too, which is no `HTMLInputElement`, so that type would be untrue.
- It does not type the three parts as `HTMLElement`: the package has no such class.

## Capabilities

### Modified Capabilities

- `missing-parts`: two new requirements, "The types say what a page always holds" and "The type of what holds elements is an export".
- `reading`: the requirement "A document gives its parts" says that every page has the three parts, with two new scenarios.

## Impact

- `src/nodes/node.ts`, `element.ts`, `document-fragment.ts`, `character-data.ts`, `document-type.ts`, `document.ts`: each class of a node says its own `textContent` and `ownerDocument`.
- `src/nodes/tree.ts`, `nodes-of-a-page.ts`: `documentAround` goes.
- `src/lumeki.ts`: one more type.
- `test/types.test.ts`, `test/reading.test.ts`: the new scenarios.
- A test that was written against the package of before and reads one of those members with `?.` still passes the type check: the tests of the package that do so are left as they are.
