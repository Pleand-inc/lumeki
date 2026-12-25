# missing-parts

## Purpose

A test never passes because lumeki lacks a part of the DOM.

## Requirements

### Requirement: A part of the DOM that is not held throws

Reading or calling a member that a browser gives to a node of that kind, or to a list of nodes, of classes or of attributes, and that lumeki does not hold, SHALL throw an error that names the member and the kind of the node or of the list. The kind of an element goes by its tag. The members of a browser are those that the types of TypeScript for the DOM name. A name that a browser does not give to a node or a list of that kind SHALL give `undefined`, as each object of JavaScript does.

#### Scenario: Each member that the types name

- **WHEN** each member that `lib.dom.d.ts` names for a document, for the element of each tag, for a text, a comment, a doctype, a fragment, the lists of `querySelectorAll`, `children`, `classList` and `attributes`, of the `elements` of a form and of the `options` of a `select` is read from such a node or list
- **THEN** it gives a value, or throws the error that names it and the kind

#### Scenario: A name that no browser has

- **WHEN** `whatever` is read from an element and from the list of its `children`
- **THEN** each is `undefined`

#### Scenario: A member of one kind of element

- **WHEN** `href` is read from a link and from a paragraph
- **THEN** the first throws the error that names it, and the second is `undefined`

### Requirement: A selector that is not held throws

A selector that a browser takes and lumeki does not hold SHALL throw an error that names the part that is not held, also inside `:is()`, `:where()`, `:not()` and `:has()`.

#### Scenario: States, languages and pseudo-elements

- **WHEN** a page is asked for `:hover`, `:valid`, `:read-only`, `:lang(ko)`, `p::before`, `:is(p, :focus)`, `:where(p, :target)`, `:not(:invalid)` and `:has(:default)`
- **THEN** each throws an error that names, in this order, `:hover`, `:valid`, `:read-only`, `:lang()`, `::before`, `:focus`, `:target`, `:invalid` and `:default`, and that is no `SyntaxError`

### Requirement: A change that is not held throws

Assigning to a member of a node, of its `dataset` or of a list, or calling a method that would change the document, SHALL throw an error that names the member and leave the document as it was, unless the spec `changing` or the spec `forms` holds that change. The state of a field that the spec `forms` lets a test set is no part of the document. The count of the options of a `select` is one.

#### Scenario: An assignment and a call

- **WHEN** a test sets `className`, `id`, `outerHTML` and `dataset.state` of an element and `data` of a text, and calls `classList.add`, `prepend`, `before`, `after`, `replaceWith`, `replaceChildren` and `insertAdjacentHTML` of that element
- **THEN** each throws an error that names the member, and the HTML of the page is what it was

#### Scenario: A change that is held

- **WHEN** a test calls `setAttribute` of an element, sets `innerHTML` of it, and then calls `remove` of it
- **THEN** none throws, and the page no longer holds the element

#### Scenario: The state of a field

- **WHEN** a test sets `value` of a text field and `checked` of a checkbox
- **THEN** neither throws, and the HTML of the page is what it was

#### Scenario: A member of a field that stands in an attribute

- **WHEN** a test sets `disabled`, `required`, `readOnly`, `multiple`, `type`, `name` and `defaultValue` of a text field, `defaultValue` of a hidden field, `defaultChecked` of a checkbox, `defaultSelected` and `value` of an option, and `method`, `enctype` and `noValidate` of a form
- **THEN** none throws, and the HTML of the page holds each attribute as the spec `forms` says

#### Scenario: The count of the options of a select

- **WHEN** a test sets `length` of a `select` and of the `options` of it
- **THEN** each throws an error that names the member, and the HTML of the page is what it was

### Requirement: The types hold what is there

The types of the package SHALL name the members that lumeki holds and no other member of the DOM, and SHALL let no test name another type for what a selector finds. They SHALL let a test set the members that the specs `forms` and `changing` let it set, and no other member, and for such a member they SHALL take no value for which the set throws a `TypeError`. `createElement` SHALL give, for TypeScript, the class of the tag where the package exports one and an `Element` for each other name, and `appendChild`, `insertBefore` and `removeChild` SHALL give the type of the node that they were given. The class of each kind of element that holds a member of its own SHALL be an export of the package under the name that a browser gives it, an element of that kind SHALL be an instance of it, and what `instanceof` lets through SHALL have those members for TypeScript. The `FormData` of the package SHALL be for TypeScript a `FormData` of the runtime.

#### Scenario: A test that uses a missing member

- **WHEN** TypeScript checks a file that reads `innerText` of an element that `parse` gave
- **THEN** it reports that the member does not exist

#### Scenario: A test that uses each member that is held

- **WHEN** TypeScript checks a file that reads each member that lumeki holds from each kind of node and of list
- **THEN** it reports nothing

#### Scenario: A test that names a type for what it finds

- **WHEN** TypeScript checks `document.querySelector<HTMLInputElement>("input")`, `document.querySelectorAll<HTMLInputElement>("input")` and `element.closest<HTMLFormElement>("form")`
- **THEN** it reports for each that the method takes no type

#### Scenario: A test that asks for the class of an element

- **WHEN** TypeScript checks a file that reads `value` of what `querySelector("input")` gave, once as it is and once after `instanceof HTMLInputElement`
- **THEN** it reports that the member does not exist for the first, and nothing for the second

#### Scenario: A test that fills a form and sends it

- **WHEN** TypeScript checks a file that, after `instanceof`, sets `value` of an `input`, of a `textarea` and of a `select`, `checked` and `name` of that `input`, `selected` of an option and `selectedIndex` of a `select`, sets `form` of that `input`, and gives `new FormData(form, button)` as the `body` of a `Request`
- **THEN** it reports that `form` cannot be assigned, and nothing else

#### Scenario: A test that sets each member that is held

- **WHEN** TypeScript checks a file that, after `instanceof`, sets each member that the spec `forms` lets a test set, on a `form`, an `input`, a `textarea`, a `select`, an option, an `optgroup`, a `button` and a `fieldset`, each to a value of its kind, calls `reset()` of the form, and sets `innerHTML` of the form
- **THEN** it reports nothing

#### Scenario: A test that sets a value of another kind

- **WHEN** TypeScript checks a file that sets `size` of a `select` to the text `"5"`, `name` of an `input` to `5` and `disabled` of that `input` to `null`
- **THEN** it reports each of the three sets, and nothing else

#### Scenario: The class of each kind of element with members of its own

- **WHEN** a page holds a `form`, an `input`, a `textarea`, a `select`, an `option`, an `optgroup`, a `button`, a `fieldset`, an `output`, an `object`, a `template` and a paragraph
- **THEN** each but the paragraph is an instance of the export that has the name of its interface in a browser, the paragraph is an instance of none of them, and the package has no other export that is the class of an element

#### Scenario: A test that changes the tree

- **WHEN** TypeScript checks a file that sets `textContent` and `nodeValue` of an element, of a text, of a comment and of the content of a template, each to a text and to `null`, calls each method that the spec `changing` holds with the values that it takes, and sets `className` of that element
- **THEN** it reports that `className` cannot be assigned, and nothing else

#### Scenario: What a call that changes the tree gives

- **WHEN** TypeScript checks a file that reads `value` of `document.createElement("input")` and of `document.createElement("p")`, and `getAttribute` of what `appendChild`, `insertBefore` and `removeChild` give for an element
- **THEN** it reports that `value` does not exist for the paragraph, and nothing else

### Requirement: The types say what a page always holds

For TypeScript, `textContent` SHALL be a text on an element, on a fragment, on a text and on a comment, and `null` on a document and on a doctype. `ownerDocument` SHALL be a document on an element, on a fragment, on a text, on a comment and on a doctype, and `null` on a document. `documentElement`, `head` and `body` of a document SHALL be an element. On a node whose kind TypeScript does not know, such as `firstChild` of an element or a `ParentNode`, `textContent` SHALL be a text or `null` and `ownerDocument` a document or `null`.

#### Scenario: A test that reads what is always there

- **WHEN** TypeScript checks a file that reads `length` of `textContent` of an element, of a fragment, of a text and of a comment, `title` of `ownerDocument` of those four and of a doctype, and `localName` of `documentElement`, of `head` and of `body` of a document, each without a check for `null`
- **THEN** it reports nothing

#### Scenario: A test that reads what is never there

- **WHEN** TypeScript checks a file that gives `textContent` of a document, `textContent` of a doctype and `ownerDocument` of a document each to a constant of the type `null`
- **THEN** it reports nothing

#### Scenario: A test that reads a node of an unknown kind

- **WHEN** TypeScript checks a file that reads `length` of `textContent` and `title` of `ownerDocument`, each without a check for `null`, once of `firstChild` of an element after a check that it is there, and once of a `ParentNode`
- **THEN** it reports for each of the four reads that the value is possibly `null`

### Requirement: The type of what holds elements is an export

The package SHALL export the type `ParentNode`, with the members that a document, a fragment and an element share, `children`, `querySelector` and `querySelectorAll` among them. A document, a fragment and an element SHALL fit it, and a text SHALL not. The package SHALL export no value of that name.

#### Scenario: A function that takes what holds elements

- **WHEN** TypeScript checks a file in which a function takes a `ParentNode` of the package, reads `children` of it and calls `querySelector` and `querySelectorAll` of it, and the function is given a document, a fragment, an element and a text
- **THEN** it reports that the text does not fit, and nothing else

#### Scenario: A test that uses the type as a value

- **WHEN** TypeScript checks a file that imports `ParentNode` from the package and writes `instanceof ParentNode`
- **THEN** it reports that the name cannot be used as a value
