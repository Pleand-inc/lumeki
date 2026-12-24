# finding

## Purpose

A test names the elements that it checks by a selector of CSS.

## Requirements

### Requirement: A selector finds what a browser finds

`querySelectorAll` of a document or an element SHALL give each element inside it that the selector matches, once, in the order of the document, and `querySelector` SHALL give the first of them, or `null`. These selectors are held: a type, `*`, a class, an id, an attribute with each of its operators and the flags `i` and `s`, the four combinators, a list, `:is()`, `:where()`, `:not()`, `:has()`, `:scope`, `:root`, `:empty`, `:first-child`, `:last-child`, `:only-child`, `:first-of-type`, `:last-of-type`, `:only-of-type`, `:nth-child()` and `:nth-last-child()`, each also with `of`, `:nth-of-type()` and `:nth-last-of-type()`.

#### Scenario: Each selector that is held

- **WHEN** a page with nested lists, a table, an `svg`, a form and a comment is asked for each kind of selector that the requirement names, from the document and from an element in it
- **THEN** each answer holds the elements that jsdom finds, in the same order

#### Scenario: Selectors and pages that nobody wrote down

- **WHEN** pages and selectors are put together at random from the parts that the requirement names
- **THEN** each answer holds the elements that jsdom finds, in the same order

#### Scenario: An ancestor outside of the element that is asked

- **WHEN** an element inside `main` is asked for `main p`, and for `:scope > p`
- **THEN** the first finds the paragraphs inside the element, and the second only its children

#### Scenario: The first of several

- **WHEN** a list with three items is asked for `li` with `querySelector`
- **THEN** the first item is given

#### Scenario: Nothing found

- **WHEN** a document without a table is asked for `table`
- **THEN** `querySelector` gives `null`, and `querySelectorAll` an empty list

#### Scenario: The content of a template

- **WHEN** a page holds `<template><p>a</p></template>` and is asked for `p`
- **THEN** nothing is found

### Requirement: Names are compared as in a browser

A type and the name of an attribute SHALL match an element of HTML in any case, and an element of SVG or MathML in its own case alone. The value of an attribute SHALL match in its own case alone, but that of an attribute that the HTML Standard lists as one without case, such as `type`, in any case. A class and an id SHALL match in their own case alone, but in any case on a page that a browser reads in quirks mode, such as one without a doctype.

#### Scenario: Case in names and values

- **WHEN** a page with a doctype, with `<INPUT TYPE="TEXT" class="A" id="B" data-n="B">` and an `svg` with a `viewBox` and a `linearGradient`, is asked for `Input`, `[Type]`, `[type="text"]`, `[data-n="b"]`, `.a`, `#b`, `linearGradient`, `lineargradient`, `svg[viewBox]` and `svg[viewbox]`
- **THEN** `Input`, `[Type]`, `[type="text"]`, `linearGradient` and `svg[viewBox]` find their element, and the other five find nothing

#### Scenario: Names of MathML

- **WHEN** a page with a `math` that holds an `mi` with the attribute `definitionURL` is asked for `mi`, `MI`, `[definitionURL]` and `[definitionurl]`
- **THEN** `mi` and `[definitionURL]` find it, and the other two find nothing

#### Scenario: Each attribute whose value has no case

- **WHEN** an element has an attribute with the value `A`, for each attribute that the HTML Standard lists as one without case, and is asked for it with the value `a`
- **THEN** it is found

#### Scenario: A page without a doctype

- **WHEN** a page without a doctype holds `<p class="A" id="B">` and is asked for `.a`, `#b` and `[class="a"]`, and for the class `a` with `getElementsByClassName`
- **THEN** `.a`, `#b` and `getElementsByClassName` find the paragraph, and `[class="a"]` finds nothing

### Requirement: An element is tried against a selector

`matches` SHALL say whether the selector matches the element, and `closest` SHALL give the element itself or the nearest element around it that the selector matches, or `null`.

#### Scenario: The element, one around it and none

- **WHEN** a link in an item of a list, which stands in an item of another list, is asked for the closest `a`, `li` and `table`
- **THEN** the answers are the link, the inner item and `null`, and `matches` is true for `li > a` and false for `ul > a`

### Requirement: An id, a tag and a class find without a selector

`getElementById` SHALL give the first element with that id, or `null`. `getElementsByTagName` SHALL give each element with the name, in any case for an element of HTML, and each element for `*`. `getElementsByClassName` SHALL give each element with all the classes. Both SHALL give them in the order of the document.

#### Scenario: Two elements with one id

- **WHEN** two elements have the id `a:1`
- **THEN** `getElementById("a:1")` gives the first, and `getElementById("a")` gives `null`

#### Scenario: A tag in another case, and each tag

- **WHEN** a page with a list of two items after a paragraph is asked for the tags `LI` and `*` in its body
- **THEN** the first gives the two items, and the second the paragraph, the list and the two items, in this order

#### Scenario: Several classes

- **WHEN** the classes `a b` are asked for in a page with elements of the classes `a`, `b a`, `b` and `a c b`
- **THEN** the second and the fourth are given, in this order

### Requirement: What a browser refuses is refused

A selector that a browser does not take SHALL throw a `SyntaxError` that holds the selector. In `:is()` and `:where()` such a selector is passed over, as a browser does.

#### Scenario: Selectors that no browser takes

- **WHEN** the selectors the empty text, `p >`, `p,`, `[a!=b]`, `[a=b c]`, `:not(`, `:contains(a)`, `:first`, `p:nth-child()` and `:not(:unknown)` are used
- **THEN** each throws a `SyntaxError` that holds it

#### Scenario: An unknown part inside a list that forgives

- **WHEN** a page is asked for `:is(:unknown, p)` and for `:where(:unknown, p)`
- **THEN** both find the paragraphs

### Requirement: A selector finds by the state of a field

`:checked` SHALL match a checkbox and a radio button that is checked and an `option` that is selected, by their state and not by their attribute. `:disabled` SHALL match a `button`, an `input`, a `select` and a `textarea` that is disabled as the spec `forms` says, a `fieldset` with `disabled` or inside a disabled `fieldset` outside its first `legend`, an `optgroup` with `disabled` or inside a disabled `select`, and an `option` with `disabled`, inside an `optgroup` with `disabled` or inside a disabled `select`. `:enabled` SHALL match each other element of those kinds, and no element of another kind. `:required` SHALL match a `select`, a `textarea` and an `input` with `required`, the last but for the types hidden, range, color, submit, image, reset and button, and `:optional` each other `select`, `textarea` and `input`.

#### Scenario: A choice that a test changed

- **WHEN** a test unchecks a checkbox that has `checked`, checks one that has none, checks the second of two radio buttons of a group whose first has `checked`, and selects the second option of a `select` whose first option has `selected`
- **THEN** `:checked` finds the second checkbox, the second radio button and the second option, and no other of them

#### Scenario: What is disabled

- **WHEN** a page holds a `button`, an `input`, a `textarea` and a `select` with an `optgroup` and an option, each of the four with `disabled`, a `fieldset` with `disabled` that holds an `input` and a `fieldset`, and a `select` that holds an `optgroup` with `disabled` and its option, and an option with `disabled`
- **THEN** `:disabled` finds each of them but the last `select`, and `:enabled` finds that `select` alone

#### Scenario: What is enabled

- **WHEN** a page holds a `button`, an `input`, a `textarea`, a `fieldset`, a `select` with an `optgroup` and an option, a `fieldset` with `disabled` whose first `legend` holds a `select` with an option and a `fieldset`, a `label` and a paragraph
- **THEN** `:enabled` finds each of them but the `fieldset` with `disabled`, the `label` and the paragraph, and `:disabled` finds that `fieldset` alone

#### Scenario: What is required and what is optional

- **WHEN** a page holds a text field, a checkbox, a `select` and a `textarea` with `required`, an `input` of each of the types hidden, range, color, submit, image, reset and button with `required`, a text field, a `select` and a `textarea` without it, and a paragraph with `required`
- **THEN** `:required` finds the first four, `:optional` each other but the paragraph, and neither finds the paragraph
