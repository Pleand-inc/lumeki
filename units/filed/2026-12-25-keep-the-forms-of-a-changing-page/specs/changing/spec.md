## MODIFIED Requirements

### Requirement: Reading follows the tree as it stands

After a change, the relations of the nodes, `textContent`, `innerHTML` and `outerHTML`, the attributes, what a selector finds, `getElementById`, `getElementsByTagName`, `getElementsByClassName` and `title` of the document SHALL be those that jsdom gives for the same tree, in the order of the tree as it stands. A field SHALL have the form that the spec `forms` gives it for the tree and the attributes as they stand, and a form the fields that it owns so, also a form that a test made. A field that stands in no document SHALL have the form around it, whatever its attribute `form` says. The state of a field SHALL go through a change as the spec `forms` says of a value, of a choice and of an option: what the field had before the change stays, but where a requirement of that spec names the change. The names and the places under which a form itself refuses or gives its fields are those of the moment at which a test first reached the form, and do not follow a later change. `contains` and `compareDocumentPosition` SHALL go by where the nodes stand now. For two nodes that share no root, `compareDocumentPosition` SHALL say that they are disconnected and give the same order each time it is asked. `documentElement`, `head` and `body` SHALL be the part that the tree holds as it stands, which is for `head` the first child of the `html` that is a `head` of HTML and for `body` the first that is a `body` or a `frameset` of HTML, and each SHALL throw an error that names the part that was asked for while the tree holds none.

#### Scenario: A page after many changes

- **WHEN** the same 500 changes, chosen at random among those that this spec holds, are made to a page with lumeki and with jsdom, for each of three seeds
- **THEN** after each change `outerHTML` of the `html` is that of jsdom, and at the end the relations of each node, `textContent` and `innerHTML` of each element, the attributes, the elements that each of a set of selectors, `getElementsByTagName` and `getElementsByClassName` find, and the answers of `contains` and `compareDocumentPosition` for each two nodes of the document are those of jsdom

#### Scenario: Nodes that are in no document

- **WHEN** a test makes two elements, appends a text to the first, and asks `compareDocumentPosition` of the first with its text and with the second element, and of the second element with the first, each twice
- **THEN** the text is contained by and follows the first, the two elements are disconnected, one of them precedes and the other follows, and each answer is the same the second time

#### Scenario: An id and a title that are put in later

- **WHEN** a test appends an element with the id `a` to the body and a `title` with the text `t` to the head of a page that had neither
- **THEN** `getElementById("a")` gives that element, and `document.title` is `t`

#### Scenario: A field that is put into a form

- **WHEN** a test makes an `input` with the name `a` and the value `1` and appends it to a form of the page, and then moves it into another form of the page
- **THEN** after the first `form` of the field is the first form, `elements` of that form holds it and its `FormData` holds `a` with `1`, and after the second all of that is so for the second form and the first holds no field

#### Scenario: A form that a test makes

- **WHEN** a test makes a `form` and an `input` with the name `a` and the value `1`, appends the field to the form and the form to the body
- **THEN** `form` of the field is that form, and `new FormData` of the form holds `a` with `1`

#### Scenario: A radio button that is put in before a checked one

- **WHEN** a test makes a radio button with the attribute `checked` and the name of a group, and inserts it before a radio button of that group that has `checked`
- **THEN** `checked` of the new one is true and that of the one that stood there false, as in a browser, where a page that `parse` gave for the same tree has the one that stood there checked

#### Scenario: A part of the document that was taken out

- **WHEN** a test removes the body of a page and reads `document.body`, then removes the head and reads `document.head`, then removes the `html` and reads `document.documentElement`
- **THEN** each read throws an error that names its part, before the head was removed `document.head` gave the head, and after the `html` was removed `document.body` throws an error that names the body

#### Scenario: An element of the name body that is no body of the document

- **WHEN** a test removes the body and the head of a page, appends an element of SVG of the name `body` and one of the name `head` to the `html`, and a `div` that holds a `body` and a `head` of HTML
- **THEN** `document.body` throws an error that names the body and `document.head` one that names the head, after each

#### Scenario: The first of two bodies, and a frameset

- **WHEN** a test appends a second `body` and a second `head` that it made to the `html` of a page, and appends a paragraph to the body of a page of frames
- **THEN** `document.body` and `document.head` of the first page are those that stood there, and `document.body` of the second is its `frameset`

#### Scenario: A radio button that stands in no tree

- **WHEN** a test makes an `input`, and sets its attributes `type` to `radio`, `name` to a name and `checked`
- **THEN** `checked` of it is true, and the selector `:checked` matches it

#### Scenario: Attributes that a test sets on an element of SVG

- **WHEN** a test calls `setAttribute("xlink:href", "#a")` and `setAttribute("data-Foo", "1")` on an element of SVG of a page
- **THEN** the selector `[xlink\:href]` finds the element and its `dataset` holds no entry, as in jsdom

#### Scenario: A select that a test puts into a select

- **WHEN** a test makes a `select` with one option and appends it to a `select` of a page that has one option
- **THEN** `options` of the outer one holds its own option alone

#### Scenario: A part of the document that is put back

- **WHEN** a test removes the body of a page, appends it to the `html` again, removes it once more and appends a `body` that it made, and then removes the `html` and appends it to the document again
- **THEN** `document.body` gives the body of before after the first and the one that the test made after the second, and `document.documentElement` gives the `html` after the last

#### Scenario: The first of two with one id and of two titles

- **WHEN** a test inserts an element with the id `a` before an element of the page that has that id and a `title` before the title of the page, reads `getElementById("a")` and `document.title`, takes the two that it put in out again, and reads both anew
- **THEN** the first reads give the element and the text of the title that the test put in, and the second those of the page

#### Scenario: A field whose attribute form is set

- **WHEN** a test sets the attribute `form` of a field that stands in one form to the id of another form of the page
- **THEN** `form` of the field is the other form, `elements` of the other form holds it, and `elements` of the form around it does not

#### Scenario: A field with the attribute form that stands in no document

- **WHEN** a test takes a form out of a page with a field in it whose attribute `form` names another form of the page, and then takes the field out of that form
- **THEN** `form` of the field is the form around it after the first and `null` after the second, and `elements` of the other form is empty after each

#### Scenario: The state of a field after its attributes and its content change

- **WHEN** a test sets the attribute `value` of a text field and of a text field whose `value` it set before, sets the attribute `checked` of a checkbox and `selected` of the second option of a `select`, and appends a text to a `textarea`
- **THEN** `value` of the first field is the attribute and that of the second what the test set, `checked` is true, `selectedIndex` is 1, and `value` of the `textarea` ends with the text, as on a page that `parse` gave for the same tree

#### Scenario: The fields of a page after many changes

- **WHEN** each of 6,000 sequences of up to 12 changes, chosen at random for three seeds among those that this spec holds and the sets of `value`, `checked`, `selected` and `selectedIndex` and the clicks of the spec `forms`, is made to a page of fields with lumeki
- **THEN** after each change `value` and `checked` of each `input`, `value` of each `textarea`, `value` and `selectedIndex` of each `select`, `selected` of each option and `form` of each field are those that a Chromium gave for the same sequence, which a file of the tests holds, but in the sequences that the file names with the reason for which lumeki answers otherwise
