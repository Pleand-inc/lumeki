# changing

## Purpose

A test changes the tree of a page, and reads the tree as it stands.

## Requirements

### Requirement: A test makes nodes

`createElement` of a document SHALL give an element of HTML whose name is the given name in lower case, `createElementNS` an element of HTML, of SVG or of MathML whose name is the given name as it was written, and `createTextNode` a text with the given data. A node that was made SHALL have no parent, the document as its `ownerDocument`, and the class that a node of its tag or of its kind has on a page. `content` of a `template` that a test made SHALL be one empty fragment, the same at each read, that takes nodes. A name that the DOM Standard refuses for an element SHALL throw a `DOMException` of the name `InvalidCharacterError`. Another namespace than those three, and a name with a prefix given to `createElementNS`, SHALL throw the error of a part that is not held. Data that is no text SHALL be taken as the text that JavaScript makes of it.

#### Scenario: An element of each kind and a text

- **WHEN** a test calls `createElement("DIV")`, `createElementNS` with the namespace of HTML and the name `P`, with the namespace of SVG and the name `linearGradient`, and with the namespace of MathML and the name `mi`, `createTextNode("a")` and `createTextNode(3)`
- **THEN** `localName` of the four elements is `div`, `P`, `linearGradient` and `mi`, their namespaces are those of HTML, of HTML, of SVG and of MathML, the data of the texts is `a` and `3`, each of the six has no parent, `ownerDocument` of each is the document, and the constructor of each is that of a `div`, of a `p`, of an element of SVG, of an element of MathML and of a text that `parse` gave

#### Scenario: A template that a test makes

- **WHEN** a test calls `createElement("template")`, reads `content` of it twice and appends an element to the content
- **THEN** both reads give the same fragment, the fragment holds the element, and the template holds no child

#### Scenario: An element of each tag that has a class of its own

- **WHEN** a test calls `createElement` with `form`, `input`, `textarea`, `select`, `option`, `optgroup`, `button`, `fieldset`, `output`, `object` and `template`, calls `createElementNS` with the namespace of HTML and the name `input`, and sets `value` of the two that are an `input`
- **THEN** each is an instance of the class that the package exports for its tag, and `value` of each `input` gives what was set

#### Scenario: A name that the standard refuses

- **WHEN** a test calls `createElement` with the empty text and with `a b`, and `createElementNS` with the namespace of SVG and the name `a b`
- **THEN** each throws a `DOMException` of the name `InvalidCharacterError`

#### Scenario: A namespace and a prefix that are not held

- **WHEN** a test calls `createElementNS` with the namespace `urn:other` and the name `a`, and with the namespace of SVG and the name `svg:rect`
- **THEN** the first throws an error that names the namespace and the second one that names the prefix, and each is a `NotHeldError`

### Requirement: A node is put in, moved and taken out

`appendChild`, `insertBefore`, `removeChild`, `append` and `remove` SHALL leave the tree that the DOM Standard gives for that call, and return what it returns. A node that has a parent SHALL leave that parent when it is put elsewhere. A fragment that is put in SHALL give its children, in their order, and be left empty. `append` SHALL take nodes and texts, in their order, and make a text of each text. An insertion or a removal that the standard refuses SHALL throw the `DOMException` of the name that the standard gives. It SHALL leave the tree as it was, but for `append` of more than one node or text: the standard takes each given node out of its parent before it looks at the place, so a refusal leaves those nodes outside the tree that they stood in. `remove` of a `select` that is given a number SHALL take out the option at that place, and leave the `select` where it is. Putting in a node of another document SHALL throw the error of a part that is not held.

#### Scenario: A node at the end and before another

- **WHEN** a test appends a new `li` with a text to a list of two items, and inserts another new `li` before the first item
- **THEN** the list has four items in the order new, first, second, appended, each call returns the node that it was given, and `innerHTML` of the list is that of jsdom after the same calls

#### Scenario: A node that is moved

- **WHEN** a test appends the first item of one list to another list of the same page
- **THEN** the first list no longer holds it, the second holds it at its end, and it is the same object as before

#### Scenario: A node before nothing and before itself

- **WHEN** a test calls `insertBefore` of a list with its first item and `null`, and then with its first item and that same item
- **THEN** after the first call the item is the last one, and after the second the order is unchanged

#### Scenario: Several nodes and texts at once

- **WHEN** a test calls `append` of an empty paragraph with the text `a`, a new `b` and the text `c`
- **THEN** the call returns `undefined`, the paragraph holds a text, the `b` and a text, in that order, and its `textContent` is `ac`

#### Scenario: The content of a template

- **WHEN** a test appends `content` of a template that holds two items to a list of the same page
- **THEN** the list holds the two items at its end in their order, the call returns the content, and the content holds no child

#### Scenario: A node that is taken out

- **WHEN** a test calls `removeChild` of a list with its first item, and `remove` of its last item, and then `remove` of an element that has no parent
- **THEN** the list holds neither item, the first call returns the item and the two others `undefined`, each of the two items has no parent and still holds its own children, and the third call changes nothing and throws nothing

#### Scenario: An option that a select takes out

- **WHEN** a test calls `remove(0)` of a `select` with two options
- **THEN** the `select` stands where it stood and holds the second option alone

#### Scenario: What the standard refuses

- **WHEN** a test appends an element to an element inside itself, appends an element to a text, calls `insertBefore` with a node that is no child of the parent, calls `removeChild` with a node that is no child of the parent, appends a text to the document, and appends a second element to the document
- **THEN** each throws a `DOMException`, of the names `HierarchyRequestError`, `HierarchyRequestError`, `NotFoundError`, `NotFoundError`, `HierarchyRequestError` and `HierarchyRequestError`, and `outerHTML` of the `html` is what it was

#### Scenario: Several nodes of which one is refused

- **WHEN** a test calls `append` of a paragraph with an item of a list of the page and with the element that holds that paragraph
- **THEN** it throws a `DOMException` of the name `HierarchyRequestError`, and the document holds neither the item nor that element, as that of jsdom after the same call

#### Scenario: A node of another document

- **WHEN** a test appends an element of one page to the body of another page
- **THEN** it throws a `NotHeldError`, and both pages are what they were

### Requirement: Attributes are set and removed

`setAttribute` SHALL give the element an attribute of that name with the given value as a text, in the place of an attribute of that name where there is one and after the others where there is none. `removeAttribute` SHALL take the attribute away, and do nothing where there is none. On an element of HTML both SHALL take the name in lower case. A name that the DOM Standard refuses for an attribute SHALL throw a `DOMException` of the name `InvalidCharacterError`.

#### Scenario: A new attribute, a changed one and a removed one

- **WHEN** a test sets `data-a` to `1` and `class` to `x y` on an element that has `class="z"` and `id="i"`, and removes `id` and then `title`, which it does not have
- **THEN** its attributes are `class` with `x y` and then `data-a` with `1`, `getAttribute("id")` is `null`, and `className`, `classList`, `dataset.a` and the selector `.x[data-a="1"]` find what the attributes say

#### Scenario: A name in capitals and a value that is no text

- **WHEN** a test calls `setAttribute("TabIndex", 3)` and `setAttribute("title", "t")` on an element of HTML, then `removeAttribute("TITLE")` of it, and `setAttribute("viewBox", "0 0 1 1")` on an element of SVG
- **THEN** the first has the attribute `tabindex` with the text `3` and no attribute `title`, and the second the attribute `viewBox`

#### Scenario: A name of an attribute that the standard refuses

- **WHEN** a test calls `setAttribute` with the empty name and with the name `a b`
- **THEN** each throws a `DOMException` of the name `InvalidCharacterError`, and the element has no new attribute

#### Scenario: The type of a field that a test changes

- **WHEN** a test sets the attribute `type` of a field of the type `email` to `text`, and then sets its `value` to ` a b `
- **THEN** `value` gives ` a b `, and the field is valid

### Requirement: Text is set

Setting `textContent` of an element or of a fragment SHALL take out each of its children and put in one text with the given text, or nothing for the empty text and for `null`. Setting `textContent` or `nodeValue` of a text or of a comment SHALL set its data, with the empty text for `null`. Setting either on another kind of node SHALL change nothing and throw nothing. A value that is no text SHALL be taken as the text that JavaScript makes of it, and `undefined` as `null`. The text SHALL be made before the node is changed, so that a value of which JavaScript makes no text throws and leaves the node as it was.

#### Scenario: The text of an element and of a fragment

- **WHEN** a test sets `textContent` of a paragraph that holds a text and an element to `a<b>`, then to the empty text, sets it to `c` and then to `null`, and sets `textContent` of the content of a template that holds two items to `d`, then to the empty text, to `e` and to `null`
- **THEN** after the first the paragraph holds one text with the data `a<b>` and its `innerHTML` is `a&lt;b&gt;`, after the second and after the fourth it holds no child, and the content holds one text with the data `d`, then no child, one text with the data `e`, and no child

#### Scenario: The data of a text and of a comment

- **WHEN** a test sets `nodeValue` of a text and of a comment to a text, then to `null`, then `textContent` of each to another text, and then to `null`
- **THEN** after each of the four the data of each is what was set, with the empty text for `null`

#### Scenario: A node that holds no text of its own

- **WHEN** a test sets `textContent` and `nodeValue` of the document and of the doctype, and `nodeValue` of an element and of a fragment
- **THEN** none throws, and `outerHTML` of the `html` and what the fragment holds are what they were

#### Scenario: A value that is no text

- **WHEN** a test sets `textContent` of a paragraph to the number `3` and then to `undefined`, and `nodeValue` and `textContent` of a text and of a comment to the number `3` and then to `undefined`
- **THEN** the paragraph holds one text with the data `3` and then no child, and the data of the text and of the comment is `3` and then the empty text, for each of the two members

#### Scenario: A value of which JavaScript makes no text

- **WHEN** a test sets `textContent` of a paragraph that holds a text and an element to an object without a prototype and to a symbol
- **THEN** each throws a `TypeError`, and the paragraph holds what it held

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

### Requirement: What a test holds stays what it was

A node that a test got before a change SHALL be the same object after it, on a page that `parse` gave as on nodes that the test made. A property that a test set on a node, and the state of a field that it set, SHALL stay. A node that was taken out SHALL keep its children, and SHALL stand in the tree again when it is put back. A list or a `dataset` that a test read SHALL stay the copy of the moment at which it was read.

#### Scenario: A node held before the first change

- **WHEN** a test gets a text field, a checkbox and an option of a page, sets `value` of the first, `checked` of the second and `selected` of the third and a property `mark` on each, appends a new element to the body, and gets the three again by a selector
- **THEN** each is the same object as before, `value`, `checked`, `selected` and `selectedIndex` of the `select` give what was set, and `mark` is there

#### Scenario: A node that a test made

- **WHEN** a test makes an element, sets a property `mark` on it, appends it to the body, and gets it again by a selector and as `lastChild` of the body
- **THEN** all three are the same object, and `mark` is there

#### Scenario: A subtree that is taken out and put back

- **WHEN** a test removes a list with two items from the body, reads the children of the list, and appends the list to the body again
- **THEN** the list held its two items while it was out, and the body holds it at its end

#### Scenario: Lists and a dataset read before a change

- **WHEN** a test reads `children`, `childNodes`, `attributes`, `classList` and `dataset` of a form, its `elements`, the `options` of a `select` in it and the result of `querySelectorAll("input")`, then appends a field and an option, sets the attributes `class` and `data-a` of the form, and reads each of the eight it kept and each of them anew
- **THEN** each of the kept ones gives what it gave before the changes, and each one read anew gives the tree as it stands

### Requirement: What is taken out is given back

A node that is in no document, and that no test reaches by holding it or a node of the tree that it is in, SHALL be given back to the runtime with what it held.

#### Scenario: Elements that are put in and taken out

- **WHEN** a process puts 1,000 new elements with an attribute and a text each into a page and takes them out again, 20 times, keeps none of them and collects its garbage
- **THEN** the page holds less than 100 kilobytes more than before the first time

#### Scenario: Forms whose fields have names of their own

- **WHEN** a process 2,000 times makes a form with one field of a name that no other field has, puts it into a page, reads `elements` of the form and takes the form out, keeps none of them and collects its garbage
- **THEN** the page holds less than 100 kilobytes more than before the first time

#### Scenario: An item held while its list is out

- **WHEN** a process removes a list with two items from a page, keeps one of the items alone, collects its garbage, and reads `parentNode` of the item
- **THEN** it is the list, and the list holds its two items

### Requirement: A page costs less than it costs with jsdom, changed or not

A page that no test changed SHALL hold less than a tenth of the memory that jsdom holds for it. Making a load of changes on an empty page SHALL take less CPU time than it takes with jsdom, and the page SHALL hold less than half of the memory after it. Parsing a page, changing it once or making one node for it, and reading each of its nodes SHALL take less than half of the CPU time that it takes with jsdom, and the page SHALL hold less than half of the memory. Changing a page and reading it in turn SHALL take less than twice the CPU time that it takes with jsdom, and the page SHALL hold less than half of the memory after it.

#### Scenario: A page of 11,000 nodes that nothing changes

- **WHEN** a process parses a page of 11,000 nodes and reads the kind and the name of each node, and another does the same with jsdom, five times each
- **THEN** the median of the memory that the document holds is less than a tenth of that of jsdom

#### Scenario: A load of changes beside jsdom

- **WHEN** a process makes 5,000 elements with two attributes and a text each in a tree 6 deep on an empty page, sets the text of every second one, removes every third and inserts 1,000 before a sibling, and another process does the same with jsdom, five times each
- **THEN** the median of the memory that the page holds is less than half of that of jsdom, the median of the CPU time is less than that of jsdom, and `innerHTML` of the body is the same in both

#### Scenario: A page of 11,000 nodes after one change

- **WHEN** a process parses a page of 11,000 nodes, appends one element to its body and reads the kind and the name of each node, and another does the same with jsdom, five times each
- **THEN** the medians of the CPU time and of the memory that the document holds are less than half of those of jsdom

#### Scenario: Changes and reads in turn

- **WHEN** a process, on a page of 11,000 nodes, 300 times makes an item with two attributes and a text, appends it to the list, finds it by a selector of its id and by `getElementById`, counts what `querySelectorAll` finds for the class of the added items, asks `compareDocumentPosition` and `contains` for it, and removes each third one, and another process does the same with jsdom, five times each
- **THEN** each read gives what jsdom gives, the median of the CPU time is less than twice that of jsdom, and the median of the memory that the page holds after it less than half

#### Scenario: A node that is made and put nowhere

- **WHEN** a process parses a page of 11,000 nodes, calls `createElement` once and reads the kind and the name of each node, and another does the same with jsdom, five times each
- **THEN** the medians of the CPU time and of the memory that the document holds are less than half of those of jsdom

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
