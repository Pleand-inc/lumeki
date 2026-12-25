## ADDED Requirements

### Requirement: The text of a set is read as a part of a page

The nodes that setting `innerHTML` of an element gives SHALL be those that the HTML Standard gives when it reads the text as a fragment with that element as the context, for a browser with scripting turned off. The context SHALL count with its kind and its name, with whether its document is in quirks mode, and with whether a `form` of HTML stands around it at any depth or is it. An element that stands in the content of a `template` SHALL be read without quirks on every page, because the Standard gives that content a document of its own, and the `template` itself as another element of its page. An element that was taken out of the content of a `template` SHALL be read as an element of the page, where a browser goes on reading it without quirks. An `annotation-xml` of MathML whose attribute `encoding` is `text/html` or `application/xhtml+xml`, in any case of letters, SHALL read the tags of the text as an element of HTML does, and a `<![CDATA[` in it as the text that an element of MathML makes of it. The nodes SHALL differ from those of the Standard only where the parser that the spec `parsing` names does. That is what that spec says of `parse`, and a `form` in a text that is set into a `template`: the parser keeps one of two that are nested and none where a `form` stands around the `template`, as a browser does, where the Standard keeps each.

#### Scenario: The fragments of html5lib-tests

- **WHEN** each case of the tree construction of `html5lib-tests` that holds a fragment and is not marked for scripting is set as the `innerHTML` of an element of the kind and the name of its context
- **THEN** the element holds the tree that the case gives

#### Scenario: A context that reads a text in its own way

- **WHEN** a test sets `innerHTML` of a `table` to `<tr><td>a`, of a `tr` to `<td>a<td>b`, of a `select` to `<option>a<option>b`, of a `textarea` and of a `title` to `<b>a</b>`, of a `script` and of a `style` to `<b>a</b>`, of a `ul` to `<li>a<li>b`, and of a `div` to `<tr><td>a`
- **THEN** the table holds a `tbody` with the row, the row two cells, the `select` two options, the `textarea`, the `title`, the `script` and the `style` one text with the data `<b>a</b>` each, the list two items, and the `div` the text `a` alone

#### Scenario: A context of SVG and of MathML

- **WHEN** a test sets `innerHTML` of an `svg` of a page to `<circle r="1"/><foreignObject><p>a</p></foreignObject>`, of a `math` to `<mi>a</mi>`, and of a `div` to `<svg><circle/></svg><math><mi/></math>`
- **THEN** the `circle` and the `foreignObject` are elements of SVG, the paragraph inside the `foreignObject` is one of HTML, the `mi` one of MathML, and the `div` holds an `svg` of SVG with a `circle` of SVG and a `math` of MathML with an `mi` of MathML

#### Scenario: An annotation-xml that holds HTML

- **WHEN** a test sets `innerHTML` to `<x>a</x><![CDATA[b]]>` of an `annotation-xml` of MathML whose `encoding` is `Text/HTML`, of one whose `encoding` is `APPLICATION/XHTML+XML`, of one that has no `encoding`, and of an `mrow` of MathML and an `annotation-xml` of SVG whose `encoding` is `text/html`
- **THEN** the first and the second hold an element `x` of HTML, the third and the `mrow` an element `x` of MathML, and the `annotation-xml` of SVG an element `x` of SVG, each followed by the text `b`

#### Scenario: A form around the context

- **WHEN** a test sets `innerHTML` to `<form><input name="a"></form>` of a `div` that stands in a `form`, of a `div` that stands three elements deep in a `form`, of that `form` itself, of a `div` that stands in none, and of a `div` that stands in an element of SVG of the name `form`
- **THEN** the first three hold the field and no `form`, and the last two hold a `form` with the field

#### Scenario: Forms in the text of a template

- **WHEN** a test sets `innerHTML` to `<form>a<form>b</form></form>` of a `template` that stands in no `form` and of one that stands in a `form`, and to `<form><input name="a"></form>` of a `div` in the content of a `template` that stands in a `form`
- **THEN** the content of the first holds one `form` with the text `ab`, that of the second the text `ab` alone, and the `div` a `form` with the field

#### Scenario: A page in quirks mode

- **WHEN** a test sets `innerHTML` to `<p>a<table></table>` of a `div` and of a `template` of a page without a doctype, of a `div` of a page with the doctype of HTML, of a `div` in the content of a `template` and of a `div` in the content of a `template` inside that content, both of the page without a doctype, and of a `div` that it took out of the content of a `template` of that page
- **THEN** the table stands inside the paragraph in the first two and in the last, and after the paragraph in each of the others

#### Scenario: A select and a noscript

- **WHEN** a test sets `innerHTML` of a `select` to `<div>a</div><option>b` and of a `noscript` in a body to `<p>a</p>`, and a page whose `select` and whose `noscript` in the body hold those texts is parsed
- **THEN** each holds the elements that the same one of the parsed page holds, among them the `div` and the paragraph

#### Scenario: The same texts beside jsdom

- **WHEN** a test sets `innerHTML` of a `div`, a `p`, a `table`, a `tbody`, a `tr`, a `td`, a `ul`, a `pre`, an `optgroup`, a `textarea`, a `title`, a `template`, a `head`, a `body`, an `html`, an `svg`, an element inside an `svg`, a `foreignObject` and a `math` to each of a set of texts, among them misnested tags, rows and cells without a table, entities, an unclosed tag and attributes without a value, that hold no `select`, no `noscript`, no `annotation-xml` and no `<![CDATA[`, and does the same with jsdom
- **THEN** `innerHTML` of the element, and the kind and the name of each node inside it, are those of jsdom

#### Scenario: A text without an element

- **WHEN** a test sets `innerHTML` of a `div` to the empty text, to `<!--a--><!doctype html>b`, and to a text that holds a carriage return with a line feed and a NUL between two letters
- **THEN** the `div` holds no child after the first, a comment and the text `b` after the second, and after the third one text with the two letters and a line feed between them

#### Scenario: Elements nested deep in the text

- **WHEN** a test sets `innerHTML` of a `div` to 2,000 elements that are nested in one another
- **THEN** the `div` holds each of them, and its `innerHTML` and its `textContent` can be read

### Requirement: A set puts the nodes in place of what the element held

Setting `innerHTML` of an element SHALL take out each child of the element and put the nodes of the text in their place, in their order. Of a `template` it SHALL do so with the content, and leave the children of the `template` itself as they are. A node that was a child SHALL have no parent after it, and SHALL stay the same object with its own children, its attributes and, where it is a `template`, its content, as the requirement "What a test holds stays what it was" says of a node that is taken out. The set SHALL leave the attributes of the element as they were, also where the text holds a tag of the name of the element. A field among the new nodes SHALL have the state that the spec `forms` gives a field of a new page.

#### Scenario: The children of before and the new ones

- **WHEN** a test holds a paragraph with a class and an `em`, and a `template` with a paragraph in its content, both of a `div`, sets `innerHTML` of the `div` to `<b id="x">a</b>c`, and then appends the paragraph to the `div`
- **THEN** after the set the `div` holds the `b` and the text `c`, `#x` finds the `b`, a selector no longer finds the paragraph, the paragraph has no parent and still holds its class and the `em`, the content of the `template` still holds its paragraph, and after the append the paragraph that a selector finds is the object that the test held

#### Scenario: The first change of a page

- **WHEN** a test gets the body and a paragraph of a page that it has not changed, sets `innerHTML` of a `div` beside the paragraph, and gets the two again
- **THEN** each is the object that the test held, and `innerHTML` of the body holds the paragraph and the new content of the `div`

#### Scenario: An element that stands in no document

- **WHEN** a test makes a `div` and an `svg`, and sets `innerHTML` of the first to `<p>a</p>` and of the second to `<circle/>`
- **THEN** the `div` holds a paragraph of HTML and the `svg` a `circle` of SVG, and neither has a parent

#### Scenario: A template

- **WHEN** a test sets `innerHTML` of a `template` of a page, and of one that it made, to `<p>a</p>`, after it appended a `b` to each as a child
- **THEN** `content` of each is the object that it was and holds the paragraph alone, the `b` is still the child of each, and `innerHTML` of each is `<p>a</p>`

#### Scenario: The html of a page

- **WHEN** a test sets `innerHTML` of the `html` of a page to `<title>t</title><p>a`
- **THEN** the `html` holds a new `head` with the title and a new `body` with the paragraph, `document.head` and `document.body` give those two, and `document.title` is `t`

#### Scenario: A text that holds the tag of the element

- **WHEN** a test sets `innerHTML` of a `body` with a title to `<body class="b" id="c">a`, and then `innerHTML` of the `html` of that page to `<html lang="ko"><body class="b">a`
- **THEN** after the first the body holds the text `a` and has its title and no other attribute, and after the second the `html` has no attribute and holds a `head` and a `body` with the class `b` and the text `a`

#### Scenario: Fields of the new content and of the old

- **WHEN** a test sets `value` of a text field of a `form`, and then sets `innerHTML` of the `form` to a text field with the attribute `value`, a checkbox with the attribute `checked` and a `select` whose second option has the attribute `selected`
- **THEN** `value` of the new text field is that of its attribute, the checkbox is checked, `value` of the `select` is that of its second option, `elements` of the `form` holds the three new fields alone, and `value` of the field that the test held is what the test set

### Requirement: The value of a set is made a text before the element changes

`null` that is set as `innerHTML` SHALL be read as the empty text, and another value that is no text as the text that JavaScript makes of it. The text SHALL be made, and read by the parser, before the element is changed, so that a value of which JavaScript makes no text throws a `TypeError` and leaves the element as it was. The place of the element SHALL be read after the text is made. A text at which the parser fails SHALL throw the error that the spec `parsing` requires of a failure of the parser, SHALL leave the element as it was, and SHALL leave the next set and the next `parse` working.

#### Scenario: The HTML inside set to a value that is no text

- **WHEN** a test sets `innerHTML` of a `div` that holds a paragraph to `null`, to the number `3` and to `undefined`
- **THEN** the `div` holds no child after the first, the text `3` after the second, and the text `undefined` after the third

#### Scenario: The HTML inside set to a value of which JavaScript makes no text

- **WHEN** a test sets `innerHTML` of a `div` that holds a paragraph to an object without a prototype and to a symbol
- **THEN** each throws a `TypeError`, and the `div` holds the paragraph that it held

#### Scenario: A value that moves the element while it is made a text

- **WHEN** a test sets `innerHTML` of a `div` that stands in no `form` to an object whose `toString` appends the `div` to a `form` and gives `<form><input name="a"></form>`
- **THEN** the `div` holds the field and no `form`

#### Scenario: A set at which the parser fails

- **WHEN** a test sets `innerHTML` of a `div` that holds a paragraph to a text at which the parser fails, then to `<b>a</b>`, and then parses a page
- **THEN** the first set throws an error that says that the parser failed and the `div` holds the paragraph that it held, after the second the `div` holds the `b`, and `parse` gives its document

### Requirement: A set runs nothing and loads nothing

Setting `innerHTML` SHALL run no script and no handler of the text, and SHALL send no request and write nothing to the console.

#### Scenario: A text that would run and load

- **WHEN** a test sets `innerHTML` of the body to a script that sets a global value, an image whose `onerror` sets another and a style sheet at the address of a server that counts its requests
- **THEN** neither global value is set, the server counts none, and nothing was written to the console

### Requirement: Setting the HTML inside costs less than it costs with jsdom

Setting `innerHTML` to a text of 1,000 nodes, and to one of 11,000 nodes, SHALL take less than half of the CPU time that it takes with jsdom, and the page SHALL hold less than a quarter of the memory after it. Setting it to a small text SHALL take less CPU time than with jsdom, on a small page and on a page of 11,000 nodes, and also where the set is the first change of a small page. What a set took out SHALL be given back as the requirement "What is taken out is given back" says, so that sets in turn leave less than a tenth of the memory that they leave with jsdom. A node of a set that a test holds SHALL keep nothing of the text of that set but its own name, attributes and data and those of what it holds. Parsing a page of 11,000 nodes, setting `innerHTML` of one of its elements as the first change of the page, and reading each of its nodes SHALL stay within what the requirement "A page costs less than it costs with jsdom, changed or not" bounds for a page that is changed once.

#### Scenario: One set of 1,000 nodes

- **WHEN** a process appends an element to the body of a small page and sets `innerHTML` of the body to a text of 1,000 nodes, and another does the same with jsdom, five times each
- **THEN** `innerHTML` of the body is the same in both, the median of the CPU time of the set is less than half of that of jsdom, and the median of the memory that the page holds less than a quarter

#### Scenario: One set of 11,000 nodes

- **WHEN** a process appends an element to the body of a small page and sets `innerHTML` of the body to a text of 11,000 nodes, and another does the same with jsdom, five times each
- **THEN** `innerHTML` of the body is the same in both, the median of the CPU time of the set is less than half of that of jsdom, and the median of the memory that the page holds less than a quarter

#### Scenario: A set as the first change of a page of 11,000 nodes

- **WHEN** a process parses a page of 11,000 nodes, sets `innerHTML` of one of its items to a text of 30 nodes and reads the kind and the name of each node, and another does the same with jsdom, five times each
- **THEN** the medians of the CPU time and of the memory that the document holds are less than half of those of jsdom

#### Scenario: Sets in turn

- **WHEN** a process 300 times sets `innerHTML` of one element of a small page to a text of 30 nodes of its own and finds one of them by a selector, and another does the same with jsdom, five times each
- **THEN** each read gives what jsdom gives, the median of the CPU time is less than that of jsdom, and the median of the memory that stays held, when the test holds the document alone, is less than a tenth of that of jsdom

#### Scenario: One node held of each set

- **WHEN** a process 20 times sets `innerHTML` of an element to a paragraph with an id of 21 letters, which holds a text, a comment and an element with an attribute and a text, each of 21 letters, followed by 60,000 other elements, holds the paragraph, and sets the element to the empty text
- **THEN** the 20 paragraphs hold less than a megabyte

#### Scenario: Sets on a page of 11,000 nodes

- **WHEN** a process holds one element of a page of 11,000 nodes that it changed before, and 300 times sets `innerHTML` of it to a text of 30 nodes, and another does the same with jsdom, five times each
- **THEN** `innerHTML` of the element is the same in both, and the median of the CPU time is less than that of jsdom

#### Scenario: A set as the first change of a small page

- **WHEN** a process parses a small page and sets `innerHTML` of one element of it to a text of 30 nodes as its first change, and another does the same with jsdom, five times each
- **THEN** the median of the CPU time of the set is less than that of jsdom
