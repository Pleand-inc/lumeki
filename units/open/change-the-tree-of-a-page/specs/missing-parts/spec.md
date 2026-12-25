## RENAMED Requirements

- FROM: `### Requirement: A change of the document throws`
- TO: `### Requirement: A change that is not held throws`

## MODIFIED Requirements

### Requirement: A change that is not held throws

Assigning to a member of a node, of its `dataset` or of a list, or calling a method that would change the document, SHALL throw an error that names the member and leave the document as it was, unless the spec `changing` holds that change. The state of a field that the spec `forms` lets a test set is no part of the document. A member of a field that a browser writes into an attribute is one.

#### Scenario: An assignment and a call

- **WHEN** a test sets `className`, `id`, `innerHTML`, `outerHTML` and `dataset.state` of an element and `data` of a text, and calls `classList.add`, `prepend`, `before`, `after`, `replaceWith`, `replaceChildren` and `insertAdjacentHTML` of that element
- **THEN** each throws an error that names the member, and the HTML of the page is what it was

#### Scenario: A change that is held

- **WHEN** a test calls `setAttribute` of an element and then `remove` of it
- **THEN** neither throws, and the page no longer holds the element

#### Scenario: The state of a field

- **WHEN** a test sets `value` of a text field and `checked` of a checkbox
- **THEN** neither throws, and the HTML of the page is what it was

#### Scenario: A member of a field that stands in an attribute

- **WHEN** a test sets `disabled`, `required`, `readOnly`, `multiple`, `type`, `name` and `defaultValue` of a text field, `defaultValue` of a hidden field, `defaultChecked` of a checkbox, `defaultSelected` and `value` of an option, `length` of the `options` of a `select`, and `method`, `enctype` and `noValidate` of a form
- **THEN** each throws an error that names the member, and the HTML of the page is what it was

### Requirement: The types hold what is there

The types of the package SHALL name the members that lumeki holds and no other member of the DOM, and SHALL let no test name another type for what a selector finds. They SHALL let a test set the members that the specs `forms` and `changing` let it set, and no other member. `createElement` SHALL give, for TypeScript, the class of the tag where the package exports one and an `Element` for each other name, and `appendChild`, `insertBefore` and `removeChild` SHALL give the type of the node that they were given. The class of each kind of element that holds a member of its own SHALL be an export of the package under the name that a browser gives it, an element of that kind SHALL be an instance of it, and what `instanceof` lets through SHALL have those members for TypeScript. The `FormData` of the package SHALL be for TypeScript a `FormData` of the runtime.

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

- **WHEN** TypeScript checks a file that, after `instanceof`, sets `value` of an `input`, of a `textarea` and of a `select`, `checked` of an `input`, `selected` of an option and `selectedIndex` of a `select`, sets `name` of that `input`, and gives `new FormData(form, button)` as the `body` of a `Request`
- **THEN** it reports that `name` cannot be assigned, and nothing else

#### Scenario: The class of each kind of element with members of its own

- **WHEN** a page holds a `form`, an `input`, a `textarea`, a `select`, an `option`, an `optgroup`, a `button`, a `fieldset`, an `output`, an `object`, a `template` and a paragraph
- **THEN** each but the paragraph is an instance of the export that has the name of its interface in a browser, the paragraph is an instance of none of them, and the package has no other export that is the class of an element

#### Scenario: A test that changes the tree

- **WHEN** TypeScript checks a file that sets `textContent` and `nodeValue` of an element, of a text, of a comment and of the content of a template, each to a text and to `null`, calls each method that the spec `changing` holds with the values that it takes, and sets `className` of that element
- **THEN** it reports that `className` cannot be assigned, and nothing else

#### Scenario: What a call that changes the tree gives

- **WHEN** TypeScript checks a file that reads `value` of `document.createElement("input")` and of `document.createElement("p")`, and `getAttribute` of what `appendChild`, `insertBefore` and `removeChild` give for an element
- **THEN** it reports that `value` does not exist for the paragraph, and nothing else
