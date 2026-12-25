# Proposal

## Why

A test that draws markup into an element sets `innerHTML`, and lumeki throws at that line: the parser reads a whole page only, and no part of one. Such a test stays on jsdom. In one project that was read on 2026-12-25, 15 test files set `innerHTML`, most of them with the markup that React wrote on a server, and none sets `outerHTML` or calls `insertAdjacentHTML`.

## What Changes

- A test sets `innerHTML` of an element. The text is read as the HTML Standard reads a part of a page for that element, for a browser with scripting turned off: a row in a `table`, an option in a `select`, a shape in an `svg` and plain text in a `textarea` each become what a browser makes of them there.
- What the element held is taken out, and what the text gives stands in its place. Of a `template`, the content is replaced.
- A node that a test held of the old content stays the same object, keeps its own children, and can be put back.
- A field of the new content has the state that its attributes give, as on a new page.
- The set runs no script and no handler, and loads nothing.
- Setting the HTML inside an element takes less CPU time and leaves less memory held than with jsdom, on a small page also as its first change. On a prototype, one set of 1,000 nodes took 0.34 of the CPU time of jsdom and held 0.10 of the memory, 300 sets in turn with a read after each took 0.26, and a set of 30 nodes on a page of 11,000 nodes took 0.26 to 0.43.

What this does not do:

- It does not set `outerHTML`, and holds no `insertAdjacentHTML`, `DOMParser` or `createContextualFragment`. Each still throws or is missing as today, and is added when a test needs it.
- It does not read a `select` or a `noscript` as jsdom does. jsdom drops most tags inside a `select` and reads a `noscript` as plain text. lumeki keeps the tags and reads the `noscript` as elements, as `parse` does today and as a browser without scripting does.
- It does not mend what the parser reads wrongly inside a text: HTML inside `annotation-xml` of MathML and a `selectedcontent`, which the spec `parsing` names.
- It does not keep each `form` of a text that is set into a `template`, where the HTML Standard does. It keeps one of two that are nested, and none where a `form` stands around the `template`, as the parser and a browser do.
- It does not remember that an element came out of the content of a `template`. On a page in quirks mode, a set into such an element after it was taken out is read with quirks, where a browser reads it without.
- It changes nothing of what the spec `changing` leaves to a later unit: a form object that a test reached before the set keeps the names of its fields of that moment, and what holds of several fields together is not kept through the set.
- The first change of a large page still costs the turning of the page into nodes, once. Finding an element of a page of 11,000 nodes and setting 30 nodes into it, as the first change of that page, took 2.4 times the CPU time of jsdom.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `changing`: five requirements are added, on how the text of a set is read, on what a set does to the tree, on a value that is no text, on running and loading nothing, and on what a set costs.
- `missing-parts`: the requirement "A change that is not held throws" no longer names `innerHTML` among what throws.

## Impact

- `parser/`: a second function beside `parse`, which reads a text as a part of a page for a context and gives the same table. The compiled parser grows by 4,921 bytes, from 604,070.
- `src/nodes/`: the setter of `innerHTML` and the change that puts the nodes of a table in place of the children.
- `README.md` names `innerHTML` among what a test sets.
- A test that expected an error from the setter of `innerHTML` gets none.
