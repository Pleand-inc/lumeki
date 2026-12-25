## ADDED Requirements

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
