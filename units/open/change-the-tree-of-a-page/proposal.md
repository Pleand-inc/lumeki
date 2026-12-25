# Proposal

## Why

lumeki reads a page and changes none: each change of the document throws. A test that renders React needs a document that changes, and so does a test that changes a page before it sends a form of it. Such tests stay on jsdom today, and a project that has one of them keeps jsdom installed beside lumeki.

A test file that renders React 19 into a window of jsdom was measured on 2026-12-25. It and React used 119 members of the DOM, and lumeki lacks 77 of them: 13 change the tree, 18 are events, 17 belong to the window, 9 to forms, 8 to focus and selection, 7 to style and layout, and 5 to none of these. Events, focus and the window all stand on a tree that can change, so the tree is the first step.

## What Changes

- A test makes nodes: `createElement`, `createElementNS` and `createTextNode` of a document.
- A test puts a node into the tree, moves it and takes it out: `appendChild`, `insertBefore`, `removeChild`, `append` and `remove`, and `remove` of a `select` with the place of an option.
- A test sets and removes attributes: `setAttribute` and `removeAttribute`.
- A test sets text: `textContent` and `nodeValue`.
- What reads the tree gives, after a change, what a browser gives for the tree as it stands: the relations of the nodes, the selectors, `innerHTML`, `outerHTML`, `textContent`, the attributes, and the fields of a form with their owners, also of a form that a test made.
- A node that a test holds stays the same object through each change, with what the test set on it.
- What is taken out of the document is given back to the runtime when no test reaches it any more.
- A page that no test changes holds the memory that it holds today, and reading it stays within the CPU time that the spec `parsing` requires: it took 0.23 of the time of jsdom on the prototype, where it takes 0.20 today. A page counts as changed from the first node that a test makes for it.
- For TypeScript, `createElement` gives the class of its tag, and `appendChild`, `insertBefore` and `removeChild` the type of the node that they were given.

What this does not do:

- It does not set `innerHTML`: that needs the parser to parse a part of a page, and is the next unit.
- It holds no other change. `className`, `id`, `dataset`, `classList`, `outerHTML`, `data` of a text, `prepend`, `before`, `after`, `replaceWith`, `replaceChildren`, `insertAdjacentHTML`, `cloneNode`, `createComment`, `createDocumentFragment` and the members of a field that stand in an attribute still throw, with an error that names the member. Each is added when a test needs it.
- It makes no list live. `children`, `childNodes`, `attributes`, `classList`, `dataset`, and the `elements` and `options` of a form stay copies of the moment they were read, where a browser keeps them up to date. A test reads them again after a change.
- It does not move a node from one document into another.
- It does not give a field the state that a browser keeps through a change. lumeki goes on reading the state of a field from the tree and the attributes as they stand, as on a new page, with what a test set on the field kept. So it differs from a browser in which radio and which option is chosen after nodes are added, in the `value` of a field whose `type` was changed after a test set it, and in the `value` of a `textarea` that holds elements. What a browser keeps true of several fields together is not kept through a change of the tree or of an attribute: after a test chose a radio button or an option, a group can have two checked, a `select` without `multiple` two selected, and a `select` of one line none. The names and the places under which a form itself refuses or gives its fields do not follow a field that is put in, taken out or renamed after the form was first reached. The unit of the forms on a changing page settles these.
- It holds no name with a prefix in `createElementNS`.
- It adds no event, no window, no focus and no style.

## Capabilities

### New Capabilities

- `changing`: a test changes the tree of a page, and reads the tree as it stands.

### Modified Capabilities

- `missing-parts`: the requirement "A change of the document throws" becomes "A change that is not held throws", and "The types hold what is there" names the members that `changing` lets a test set and call, with what those calls give for TypeScript.
- `forms`: the requirement "A button that cannot send a form is refused" takes a form that a test made.

## Impact

- `src/page.ts` becomes the questions that a page answers, with two kinds of page behind it: the table of the parser, as today, and nodes that hold their own links. The first change of a page turns the first into the second.
- `src/nodes/`: the classes of nodes get the members above. `src/selectors/` and `src/forms/` ask the page as before, and change where a tree that a test makes showed a fault: `:empty`, the `-of-type` selectors, attributes with a colon, the group of a radio button, the options of a `select`, and what a form holds for the names of its fields.
- The parser is not changed.
- The scenario "An assignment and a call" of `missing-parts` names other members.
- A test that expected an error from `setAttribute`, `remove` or the setter of `textContent` gets none.
