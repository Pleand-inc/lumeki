# reading

## Purpose

A test reads what a page says and how it is built from the nodes that it found.

## Requirements

### Requirement: A node gives its text

`textContent` of an element and of a fragment SHALL be the texts inside it in the order of the document, without its comments and without the content of a template. It SHALL be the text itself for a text and for a comment, and `null` for a document and for a doctype.

#### Scenario: Texts, a comment and a template

- **WHEN** the paragraph of `<p>a <b>b</b><!--c--><template>d</template></p>` is read
- **THEN** its text is `a b`, that of its first text is `a `, that of the comment is `c`, that of the fragment of the template is `d`, and that of the document and of a doctype is `null`

### Requirement: An element gives its attributes

`getAttribute` SHALL give the value of an attribute, or `null` for one that the element does not have. `hasAttribute`, `getAttributeNames` and `attributes` SHALL tell the attributes in the order of the page. `id` and `className` SHALL be the attributes `id` and `class`, and the empty text without them. `classList` SHALL hold each class once, and `dataset` each attribute `data-…` under its name in camel case.

#### Scenario: Attributes that are there, empty and missing

- **WHEN** `<a id="x" class="b a  b" href="" data-row-id="7">` is read
- **THEN** `getAttribute("HREF")` is the empty text, `getAttribute("class")` and `className` are `b a  b`, `id` is `x` and `getAttribute("title")` is `null`, `hasAttribute` is true for `href` and false for `title`, the names are `id`, `class`, `href` and `data-row-id` in this order, and so are those of `attributes`, each with its value, `classList` holds `b` and `a`, and `dataset.rowId` is `7`

#### Scenario: An element without attributes

- **WHEN** `<p>` is read
- **THEN** `id` and `className` are the empty text, `attributes` and `classList` are empty, and `dataset.rowId` is `undefined`

### Requirement: A node gives what stands around it

A node SHALL give its parent, its children, its first and its last child and the nodes beside it, and, for the elements alone, the same with the names of the DOM for them. `ownerDocument` SHALL be the document, and `null` for the document itself. `contains` and `compareDocumentPosition` SHALL say how two nodes stand to each other.

#### Scenario: Each relation of each node

- **WHEN** a page with texts, comments, nested elements and a table with a text that does not belong in it is read
- **THEN** each relation of each node, and the answers of `contains` and `compareDocumentPosition` for each two of them, are those that jsdom gives

#### Scenario: The document of a node

- **WHEN** `ownerDocument` of an element, of a text and of the document is read
- **THEN** it is the document for the first two, and `null` for the third

#### Scenario: One node reached in two ways

- **WHEN** an element is reached by a selector and by the parent of its child
- **THEN** both are the same object

### Requirement: A node says what it is

`nodeType`, `nodeName`, `tagName`, `localName` and `namespaceURI` SHALL be those of a browser, and each node SHALL hold the constants of the DOM, such as `TEXT_NODE`. The name of the class of a node SHALL be `Document`, `DocumentType`, `DocumentFragment`, `Element`, `Text` or `Comment`.

#### Scenario: Names of HTML and of SVG

- **WHEN** a paragraph and a `linearGradient` inside an `svg` are read
- **THEN** `tagName` and `nodeName` are `P` for the first and `linearGradient` for the second, `localName` is `p` and `linearGradient`, and `namespaceURI` is that of HTML and that of SVG

#### Scenario: Each kind of node

- **WHEN** a document, its doctype, an element, a text, a comment and the fragment of a template are read
- **THEN** `nodeType` and `nodeName` of each are those that jsdom gives, `constructor.name` is the name of its class, and each holds every constant of `Node` with the value that jsdom gives

### Requirement: A document gives its parts

`documentElement`, `head`, `body` and `doctype` SHALL give those parts, and `title` SHALL be the text of the first `title` outside of an `svg` with its white space collapsed, or the empty text. Every page SHALL have a `documentElement` and a `head`, and a `body` or a `frameset`, whatever its text was, and `body` of a page of frames SHALL be its `frameset`.

#### Scenario: The parts of a page

- **WHEN** a page with a doctype is read
- **THEN** `documentElement` is its `html`, `head` and `body` are those elements, and the name of `doctype` is `html`

#### Scenario: A page without a doctype

- **WHEN** a page without a doctype is read
- **THEN** `doctype` is `null`

#### Scenario: Several titles

- **WHEN** a page holds an `svg` with a `title`, then the title ` a`, a line end and `  b `, and then another title, all in its body
- **THEN** `document.title` is `a b`

#### Scenario: A page without a title

- **WHEN** a page without a title is read
- **THEN** `document.title` is the empty text

#### Scenario: A page from an empty text

- **WHEN** the empty text is parsed
- **THEN** `documentElement` is an `html`, `head` is a `head` and `body` is a `body`

#### Scenario: A page of frames

- **WHEN** a page whose `html` holds a `frameset` and no `body` is read
- **THEN** `body` is that `frameset`, and `head` is a `head`

### Requirement: A node gives its HTML

`innerHTML` and `outerHTML` SHALL be the text that the HTML Standard writes for the tree, for a browser with scripting turned off.

#### Scenario: What is escaped and what is not

- **WHEN** a page holds a text and an attribute with `&`, `<`, `>`, a quotation mark and a no-break space, a script and a style with `<` and `&`, a comment, an `img`, an attribute without a value, a `noscript` with a text that holds `&lt;`, and a template with a paragraph
- **THEN** `innerHTML` of the body is the text that the Standard writes for them, with `&lt;` inside the `noscript` and the paragraph inside the template, and `outerHTML` of the body is that text between the tags of the body

#### Scenario: A page that is written and parsed again

- **WHEN** the `innerHTML` of the body of a page without misplaced tags, and without a line feed at the start of a `pre` or a `textarea`, is parsed again
- **THEN** the `innerHTML` of its body is the same text

### Requirement: Test libraries print and compare what is read

`expect` of Vitest and `assert` of Node.js SHALL print in a failure what a test read, which is a document, an element, a text or a list of elements, and compare two of them, without an error of lumeki. Two elements SHALL be equal when their tag, their attributes, whatever the order of these, and their children are equal.

#### Scenario: An assertion of Vitest that fails

- **WHEN** `expect(element).toBeNull()` fails for `<p class="a">b</p>`
- **THEN** the message holds the tag, the attribute and the text of the element

#### Scenario: Two elements that are alike

- **WHEN** `toEqual` and `assert.deepEqual` compare two elements with the same tag, children and attributes in another order, two that differ in one attribute, two in a text inside a child, and two in the number of their children
- **THEN** the first two are equal, and the two of each other pair are not

#### Scenario: An assertion of Node.js that fails

- **WHEN** `assert.equal(element, null)` fails for `<p class="a">b</p>`
- **THEN** the error is the one of the assertion, and its message holds the tag, the attribute and the text of the element

#### Scenario: A failure on a document, a text and a list

- **WHEN** an assertion of Vitest and one of Node.js fail on a document, on a text and on the list of `querySelectorAll`
- **THEN** each error is the one of the assertion
