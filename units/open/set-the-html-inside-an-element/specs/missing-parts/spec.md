## MODIFIED Requirements

### Requirement: A change that is not held throws

Assigning to a member of a node, of its `dataset` or of a list, or calling a method that would change the document, SHALL throw an error that names the member and leave the document as it was, unless the spec `changing` holds that change. The state of a field that the spec `forms` lets a test set is no part of the document. A member of a field that a browser writes into an attribute is one.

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

- **WHEN** a test sets `disabled`, `required`, `readOnly`, `multiple`, `type`, `name` and `defaultValue` of a text field, `defaultValue` of a hidden field, `defaultChecked` of a checkbox, `defaultSelected` and `value` of an option, `length` of the `options` of a `select`, and `method`, `enctype` and `noValidate` of a form
- **THEN** each throws an error that names the member, and the HTML of the page is what it was
