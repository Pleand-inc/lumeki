# missing-parts

## Purpose

A test never passes because lumeki lacks a part of the DOM.

## ADDED Requirements

### Requirement: A part of the DOM that is not held throws

Reading or calling a member that a browser gives to a node of that kind, or to a list of nodes, of classes or of attributes, and that lumeki does not hold, SHALL throw an error that names the member and the kind of the node or of the list. The kind of an element goes by its tag. The members of a browser are those that the types of TypeScript for the DOM name. A name that a browser does not give to a node or a list of that kind SHALL give `undefined`, as each object of JavaScript does.

#### Scenario: Each member that the types name

- **WHEN** each member that `lib.dom.d.ts` names for a document, for the element of each tag, for a text, a comment, a doctype, a fragment, the lists of `querySelectorAll`, `children`, `classList` and `attributes` is read from such a node or list
- **THEN** it gives a value, or throws the error that names it and the kind

#### Scenario: A name that no browser has

- **WHEN** `element.whatever` is read
- **THEN** it is `undefined`

#### Scenario: A member of one kind of element

- **WHEN** `value` is read from a field and from a paragraph
- **THEN** the first throws the error that names it, and the second is `undefined`

### Requirement: A selector that is not held throws

A selector that a browser takes and lumeki does not hold SHALL throw an error that names the part that is not held, also inside `:is()`, `:where()`, `:not()` and `:has()`.

#### Scenario: States, languages and pseudo-elements

- **WHEN** a page is asked for `:hover`, `:checked`, `:disabled`, `:lang(ko)`, `p::before`, `:is(p, :focus)`, `:where(p, :target)`, `:not(:checked)` and `:has(:enabled)`
- **THEN** each throws an error that names, in this order, `:hover`, `:checked`, `:disabled`, `:lang()`, `::before`, `:focus`, `:target`, `:checked` and `:enabled`, and that is no `SyntaxError`

### Requirement: A change of the document throws

Assigning to a member of a node, of its `dataset` or of a list, or calling a method that would change the document, SHALL throw an error and leave the document as it was.

#### Scenario: An assignment and a call

- **WHEN** a test sets `textContent` and `dataset.state` of an element, and calls `setAttribute`, `classList.add` and `remove` of it
- **THEN** each throws an error that names the member, and the HTML of the page is what it was

### Requirement: The types hold what is there

The types of the package SHALL name the members that lumeki holds and no other member of the DOM, and SHALL let no test name another type for what a selector finds.

#### Scenario: A test that uses a missing member

- **WHEN** TypeScript checks a file that reads `innerText` of an element that `parse` gave
- **THEN** it reports that the member does not exist

#### Scenario: A test that uses each member that is held

- **WHEN** TypeScript checks a file that reads each member that lumeki holds from each kind of node and of list
- **THEN** it reports nothing

#### Scenario: A test that names a type for what it finds

- **WHEN** TypeScript checks `document.querySelector<HTMLInputElement>("input")`
- **THEN** it reports that the method takes no type
