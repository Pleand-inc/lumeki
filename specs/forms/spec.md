# forms

## Purpose

A test fills in the fields of a page and learns what a browser would send.

## Requirements

### Requirement: A field of text has the value of a browser

`value` of a `textarea`, and of an `input` of the types text, search, tel, url, email, password, number and date, without a type or with one that the HTML Standard does not know, SHALL be the default value until a test sets it, and from then on the value that was set. A change of the type of an `input` SHALL change both as the requirements "A type without a text of its own takes the value into the attribute" and "A change of the type cleans the value" say. The default value is the attribute `value` of an `input`, or the empty text without it, and the texts that are children of a `textarea`, and `defaultValue` SHALL give it as it stands. Each value, the default one included, SHALL be cleaned for the type: without its line breaks for text, search, tel and password, without them and without the ASCII whitespace at both ends for url and email, without them and with each address without the ASCII whitespace at both ends for an email with `multiple`, as the empty text for a number that is no valid floating-point number and for a date that is no valid date, and with one line feed for each line break of a `textarea`. An `input` without a type and one with a type that the Standard does not know SHALL be cleaned as a text. The cleaning is that of the Standard, but that a line break inside an address of an email with `multiple`, which the Standard leaves, SHALL be taken out as a browser takes it out.

#### Scenario: The value that the page gives

- **WHEN** a page holds an `input` of each of the types text, search, tel, url, email, password, number and date with a value that fits the type, `<input>`, and a `textarea` whose text is a line feed, `b`, a carriage return with a line feed, and `c`
- **THEN** each `input` with the attribute gives it as `value` and as `defaultValue`, the one without gives the empty text for both, and the `textarea` gives `b` and `c` with one line feed between as `value`, and its text as `defaultValue`

#### Scenario: A value that a test sets

- **WHEN** a test sets `value` of an `input` of each of those types with a value, of `<input value="a">`, and of a `textarea` with a text, to another value that fits the type
- **THEN** `value` of each is what was set, `defaultValue` and the attribute or the text are what they were, and the HTML of the page is what it was

#### Scenario: A default value that changes before and after a value is set

- **WHEN** a test sets the attribute `value` of `<input value="a">` and the text of `<textarea>a</textarea>` to `b`, then `value` of both to `x`, and then the attribute and the text to `c`
- **THEN** `value` of both is `b`, then `x`, then `x`, and `defaultValue` of both is `b`, then `b`, then `c`

#### Scenario: A value that is cleaned

- **WHEN** a test sets a text with a line break in an `input` without a type and in a field of each of the types text, search, tel and password, a URL and a mail address with a line break inside and with a space, a tab and a form feed at both ends, and in an email with `multiple` first two addresses with a space, a tab and a form feed at both ends of each and then `a@`, a line feed, `b,c@`, a carriage return and `d`, `abc`, ` 1` and `1e3` in a number, `2026-02-30` and `2026-02-28` in a date, and a text with a carriage return, a line feed and both in a `textarea`
- **THEN** the first five hold the text without the break, the URL and the address stand without the break and the whitespace, the email with `multiple` holds the two addresses with a comma alone between them and then `a@b,c@d`, the number holds the empty text twice and then `1e3`, the date holds the empty text and then `2026-02-28`, and the `textarea` holds three line feeds

#### Scenario: A default value that is cleaned

- **WHEN** a page holds `<input type="number" value="abc">`, `<input type="date" value="x">`, a field of each of the types text, search, tel and password whose attribute has a line feed inside, a url and an email whose attribute has a line feed inside and spaces around, an email with `multiple` whose attribute holds two addresses with spaces around a comma and a line feed inside the second, and `<textarea>a&#13;&#10;b&#13;c</textarea>`
- **THEN** `value` of the first two is the empty text, that of the next four has no line feed, that of the url and of the email has neither the line feed nor the spaces, that of the email with `multiple` holds the two addresses without the spaces and without the line feed, that of the `textarea` is `a`, `b` and `c` with one line feed between each two, and `defaultValue` of each is the attribute, or the text with its carriage returns

#### Scenario: A type that the Standard does not know

- **WHEN** a page holds `<input type="TEXT" value="a">` and `<input type="whatever" value="b">`
- **THEN** their values are `a` and `b`, and a line break that a test sets is taken out of both

#### Scenario: An element inside a textarea

- **WHEN** a test appends to a `textarea` with the text `one` a `div` that holds the text `inside`, and then a text ` two`
- **THEN** `value` and `defaultValue` of the `textarea` are `one` after the first and `one two` after the second

### Requirement: A field without a text of its own gives its attribute

`value` of an `input` of the types hidden, submit, image, reset and button, and of a `button`, SHALL be the attribute `value`, or the empty text without it. `value` of a checkbox and of a radio button SHALL be the attribute, or `on` without it. Setting `value` of an `input` of one of these seven types SHALL set the attribute `value` to the text, also to the empty text, and SHALL write no state of the field. `defaultValue` of an `input` that is no field of text SHALL be the attribute `value`, or the empty text, whatever its type. `value` of a field of files SHALL be the empty text: setting it to the empty text SHALL do nothing, and setting it to another text SHALL throw a `DOMException` named `InvalidStateError`.

#### Scenario: With the attribute and without it

- **WHEN** `value` and `defaultValue` are read from an `input` of each of the types hidden, submit, image, reset, button, checkbox, radio and file, and `value` from a `button`, once with `value="a"`, once with `value=""` and once without
- **THEN** with `a` each gives `a` but for `value` of the field of files, which is the empty text, with the empty attribute each gives the empty text, and without the attribute `value` of the checkbox and of the radio button is `on` and each other answer the empty text

#### Scenario: Setting it

- **WHEN** a test sets `value` of an `input` without the attribute `value` of each of the types hidden, submit, image, reset, button, checkbox and radio to `a` and then to the empty text
- **THEN** after the first the attribute `value` of each is `a`, and `value` and `defaultValue` give `a`, and after the second the attribute is there with the empty text, and `value` of each, of the checkbox and of the radio button too, is the empty text, and `checked` of the checkbox and of the radio button is `false` as before

#### Scenario: A value that was set goes with the field into a field of text

- **WHEN** a test sets `value` of an `input` with `value="1"` of each of the types hidden, submit, image, reset, button, checkbox and radio to `2`, sets `type` of it to `text`, and then sets the attribute `value` to `3`
- **THEN** `value` of each is `2` after the second step and `3` after the third, as of a field of text that nothing wrote

#### Scenario: Setting the value of a field of files

- **WHEN** a test sets `value` of a field of files to the empty text and then to `a`
- **THEN** the first does nothing, and the second throws a `DOMException` named `InvalidStateError`

### Requirement: A field that is not held throws

Reading and setting `value`, and reading `validity` and `willValidate` and calling `checkValidity()`, of an `input` of the types month, week, time, datetime-local, range and color SHALL throw an error that names the member and the type. `checkValidity()` of a form that owns a field of one of those types and `new FormData` of that form SHALL throw an error that names the type. `new FormData` of a form that owns a field with a `dirname` that is not empty, or a `textarea` with `wrap="hard"`, SHALL throw an error that names that attribute. A `dirname` that is empty gives no entry and no error.

#### Scenario: Each type that is not held

- **WHEN** for each of the types month, week, time, datetime-local, range and color a form holds one `input` of that type alone with `value="a"`, and a test reads and sets `value` of the field, reads its `validity` and `willValidate`, calls its `checkValidity()` and that of the form, makes the `FormData` of the form, and reads `defaultValue` of the field and of an `input` of that type without `value`
- **THEN** each but the last two throws an error that names the type, the errors of the field name the member, and `defaultValue` is `a` and then the empty text

#### Scenario: Fields whose entries are not held

- **WHEN** a form holds `<input name="a" dirname="a.dir">`, another `<textarea name="b" wrap="hard">`, and a third `<input name="c" dirname="" value="1">`
- **THEN** the `FormData` of the first throws an error that names `dirname`, that of the second one that names `wrap`, and that of the third holds the one entry `c` with `1`

### Requirement: A choice is checked as in a browser

`checked` of an `input` of any type SHALL be a state of the field, and `defaultChecked` SHALL give the attribute `checked`. On a page that `parse` gave, the state is whether the attribute is there, and where the page gives the attribute to several radio buttons of one group, the last of them alone is checked. A test writes the state when it sets `checked`, also to the state that the field has, or clicks the field. Checking a radio button SHALL uncheck each other radio button of its group, which stays unchecked when the first is unchecked again. A group is the radio buttons of one tree with the same form, or all with none, and the same name that is not empty. A change of the page SHALL write the state as the requirements "The attribute checked writes a choice that nothing wrote", "A checked radio button that comes into a group unchecks the others" and "A choice keeps its state through every other change" say, and in no other way.

#### Scenario: The boxes that the page gives

- **WHEN** a page holds `<input type="checkbox" checked>`, `<input type="checkbox">` and `<input checked>`
- **THEN** `checked` and `defaultChecked` are `true` for the first and the third and `false` for the second

#### Scenario: A box that a test checks

- **WHEN** a test sets `checked` of an unchecked checkbox to `true`, and that of a checked one to `false`
- **THEN** the first is checked and the second is not, `defaultChecked` of the first is `false` and of the second `true`, and the HTML of the page is what it was

#### Scenario: The radio buttons of one group

- **WHEN** a form holds three radio buttons named `a`, of which the first is checked, one named `b` that is checked and one without a name that is checked, another form holds a checked radio button named `a`, and a test sets `checked` of the second of the three to `true`
- **THEN** of the three only the second is checked, and the three others stay checked

#### Scenario: Radio buttons outside every form

- **WHEN** two radio buttons named `a` stand outside every form, the first is checked, and a test checks the second
- **THEN** only the second is checked

#### Scenario: A radio button that is unchecked again

- **WHEN** the page checks the first of two radio buttons of a group, and a test sets `checked` of the second to `true` and then to `false`
- **THEN** neither is checked

#### Scenario: Several radio buttons that the page checks

- **WHEN** a page gives `checked` to the first and to the third of three radio buttons of one group
- **THEN** only the third is checked

#### Scenario: Radio buttons of a part that stands in no document

- **WHEN** a test makes a `div` and two radio buttons of one name, appends the two to the `div`, and sets `checked` of the first and then of the second to `true`
- **THEN** the second alone is checked

#### Scenario: Radio buttons without a name

- **WHEN** a form holds two radio buttons without the attribute `name` and two whose `name` is the empty text, and a test sets `checked` of each to `true`
- **THEN** the four are checked

### Requirement: A click changes a choice and nothing else

`click()` SHALL turn a checkbox over and check a radio button, as setting `checked` does, and SHALL do nothing to one that is disabled. `click()` of any other element SHALL throw an error that names it.

#### Scenario: A choice that a test clicks

- **WHEN** a test clicks an unchecked checkbox once and then once more, and clicks the second of two radio buttons of a group whose first is checked, twice
- **THEN** the checkbox is checked after the first click and not after the second, and the second radio button alone is checked after each click

#### Scenario: A choice that is disabled

- **WHEN** a test clicks a disabled checkbox, a checkbox inside a disabled `fieldset`, and a disabled radio button of a group whose other button is checked
- **THEN** none of the three is checked, and the other radio button stays checked

#### Scenario: A click on something else

- **WHEN** a test calls `click()` of a `button`, of a link, of a `label`, of a `select`, of an `option`, of a paragraph, and of an `input` of each of the types text, submit, image, reset, button, file and hidden
- **THEN** each throws an error that names `click` and the element

### Requirement: An option is selected as in a browser

`selected` of an `option` SHALL be a state of the option, and `defaultSelected` SHALL give the attribute `selected`. On a page that `parse` gave, the state is whether the attribute is there, under these rules of the `select` around it. In a `select` without `multiple` at most one option is selected: of several, the one that the page names last, or the one that a test selected last. In such a `select` with a display size of 1, which is one whose `size` is no number above 1, an option is selected when one is not disabled: with none selected, the first option that is not disabled is. In a `select` with `multiple` each option is selected as it was set. An option is disabled by its own attribute `disabled` and by that of an `optgroup` around it. A test writes the state when it sets `selected` of an option to another state than it has, which SHALL unselect the others in a `select` without `multiple` and let the `select` choose anew, and when it sets `value` or `selectedIndex` of the `select`, after which the `select` does not choose anew. A `select` chooses anew so: without `multiple`, with a display size of 1 and with none selected, its first option that is not disabled is selected, and otherwise nothing changes. Setting `selected` of an option of a `select` to the state that the option has SHALL do nothing. Setting `selected` of an option of no `select` SHALL write its state, also to the state that it has. A change of the page SHALL write the state as the requirements "The attribute selected writes an option that no test wrote", "A select chooses anew when its options change" and "A select chooses anew when multiple or size changes" say, and in no other way.

#### Scenario: A select in which the page selects nothing

- **WHEN** a page holds a `select` whose first option is disabled, whose second stands in an `optgroup` with `disabled` and whose third is neither, one whose options are all disabled, one with `size="3"`, and one each with `size="1"`, `size="0"` and `size="x"`, each without a selected option
- **THEN** in the first the third option is selected, in the second and the third none, and in the last three the first option

#### Scenario: Several options that the page selects

- **WHEN** a page gives `selected` to the first and the third option of a `select`, of a `select` with `size="3"`, and of a `select` with `multiple`
- **THEN** in the first two only the third option is selected, and in the last both, and `defaultSelected` is `true` for the first and the third and `false` for the second in each

#### Scenario: An option that a test selects

- **WHEN** a test selects the first option of a `select` whose third option the page selected, selects the first and then the second option of a `select` with `size="3"`, and selects the third option of a `select` with `multiple` whose first option is selected
- **THEN** in the first only the first is selected, in the second only the second, and in the third the first and the third

#### Scenario: An option that a test unselects

- **WHEN** a test selects the third option of a `select` whose second option the page selected and then unselects it, unselects the selected option of a `select` with `size="3"`, and unselects one of two selected options of a `select` with `multiple`
- **THEN** in the first only the first option is selected, in the second none, in the third the other one, and the attributes of the options are what they were

#### Scenario: An option outside a select

- **WHEN** a page holds `<option selected>` outside every `select`, and a test sets its `selected` to `false`
- **THEN** it is selected, and then it is not

#### Scenario: An option that is set to the state that it has

- **WHEN** a test sets `selectedIndex` of a `select` to -1 and then `selected` of its second option to `false`, and in another `select` whose second option has the attribute `selected` sets `selected` of that option to `true` and then removes the attribute
- **THEN** in the first no option is selected, and in the second the first option alone is selected

#### Scenario: A select that chooses anew with an option selected

- **WHEN** a test sets `selected` of the second of three options of a `select` to `true` and takes the third out
- **THEN** the second alone is selected

#### Scenario: A change of the page that writes no state

- **WHEN** a test sets `selected` of the second of three options of a `select` to `true`, and then sets the attribute `value` and the text of the first option and the attribute `name` of the `select`
- **THEN** the second alone is selected after each

#### Scenario: An option of no select that is set to the state that it has

- **WHEN** a test makes two options, sets `selected` of the first to `false`, and sets the attribute `selected` of both
- **THEN** the first is not selected, and the second is

#### Scenario: A value that no option has

- **WHEN** a test sets `value` of a `select` to that of its second option, and then to a value that no option has
- **THEN** the second option alone is selected, and then none

#### Scenario: A select that chooses anew beside a disabled option, and one with multiple

- **WHEN** a test selects and then unselects the third option of a `select` whose first option is disabled, and unselects the one selected option of a `select` with `multiple`
- **THEN** in the first the second option is selected, and in the second none

### Requirement: A select gives its options and its value

`options` SHALL give the options of a `select`, those inside an `optgroup` of it included, in the order of the document. `value` of a `select` SHALL be the value of its first selected option, or the empty text, and `selectedIndex` the place of that option among `options`, or -1. Setting `value` SHALL select the first option with that value and no other, and none when no option has it. Setting `selectedIndex` SHALL select the option at that place and no other, and none for a place without an option.

#### Scenario: The options and the value that the page gives

- **WHEN** a `select` with `multiple` holds an option `a`, and inside an `optgroup` the options `b` and `c`, of which `b` and `c` are selected, and another `select` with `size="3"` holds two options of which none is selected
- **THEN** `options` of the first holds the three in that order, `value` is `b` and `selectedIndex` 1, and the second has the empty text as `value` and `selectedIndex` -1

#### Scenario: A value and a place that a test sets

- **WHEN** a test sets `value` of a `select` with the options `a`, `b` and `b` to `b`, then to `x`, and then `selectedIndex` to 0 and to 7
- **THEN** the second option alone is selected, then none, then the first alone, then none

#### Scenario: A value and a place that a test sets where several are selected

- **WHEN** a test sets `value` of a `select` with `multiple` whose first two options are selected to the value of the third, and `selectedIndex` of another such `select` to 0
- **THEN** in the first only the third option is selected, and in the second only the first

### Requirement: An option gives its value

`value` of an `option` SHALL be its attribute `value`, or without it its `text`, which is the text inside it with the ASCII whitespace at both ends stripped and each run of ASCII whitespace as one space. `index` of an `option` SHALL be its place among the `options` of its `select`.

#### Scenario: The value of an option

- **WHEN** a `select` holds `<option value="a">A</option>`, `<option> b  c </option>`, inside an `optgroup` `<option>d</option>`, and an option whose text is `e` and a no-break space
- **THEN** the values are `a`, `b c`, `d`, and `e` with the no-break space, `text` of the first is `A`, and `index` of the third is 2

### Requirement: A field tells its form

`form` of a `button`, a `fieldset`, an `input`, an `object`, an `output`, a `select` and a `textarea` SHALL be, with the attribute `form`, the first element of the page with that id if it is a `form` and `null` if it is none, and without the attribute the nearest `form` around the field, or `null`. `form` of an `option` SHALL be that of the `select` around it, or `null` without one.

#### Scenario: The form around a field

- **WHEN** a form holds, inside a `div`, a `button`, a `fieldset`, an `input`, an `object`, an `output`, a `select` with an option and a `textarea`, and a page holds an `input` and an option outside every form
- **THEN** `form` of each of the first eight is the form, and of the last two `null`

#### Scenario: The form that a field names

- **WHEN** a page holds a field outside every form with `form` set to the id of a form, a field inside another form with `form` set to that id, a field with `form` set to the id of a paragraph, a field with `form` set to an id that a paragraph and after it a form have, and a field with `form` set to an id that nothing has
- **THEN** `form` of the first two is the form that they name, and of the three others `null`

#### Scenario: A form that only the parser ties to its fields

- **WHEN** a page holds `<table><form><tr><td><input></td></tr></form></table>`
- **THEN** `form` of the field is `null`

### Requirement: A form tells its fields

`elements` of a `form` SHALL give, in the order of the document, each `button`, `fieldset`, `input`, `object`, `output`, `select` and `textarea` whose `form` it is, but an `input` of the type image, as a list with what the list of `children` has: `length`, the places from 0 and the elements one after another. `length` of a `form` SHALL be their count.

#### Scenario: The fields of a form

- **WHEN** a form holds a `fieldset` with a text field, an `input` of the type image, a `select` with an option, a `button`, an `output`, an `object`, a `label` and a field that names another form, and a text field before the form and a `textarea` after it name it
- **THEN** `elements` holds the text field before the form, the `fieldset`, the text field, the `select`, the `button`, the `output`, the `object` and the `textarea`, in this order, by their places and one after another, and its `length` and that of the form are 8

#### Scenario: A form without fields

- **WHEN** a page holds `<form><p>a</p></form>`
- **THEN** `elements` is empty, and `length` is 0

### Requirement: A field is not given by its name

A browser gives a field of a form under its `name` and its `id`, as a member of the form and of its `elements`, also in place of a member that the form has. Reading such a name from a form or from its `elements` SHALL throw an error that names it, also when lumeki holds a member of that name. A browser gives the fields under their places too, as members of the form itself. Reading from a form a place that holds a field SHALL throw an error that names the place, and a place after the last field SHALL give `undefined`.

#### Scenario: The names of the fields of a form

- **WHEN** a form holds `<input name="mail">`, `<input id="code">` and `<input name="method">`, and a test reads `mail`, `code` and `method` of the form and `mail` of its `elements`
- **THEN** each throws an error that names the name that was read

#### Scenario: A form without a field of that name

- **WHEN** a form holds `<input name="mail">`, and a test reads `method` and `whatever` of the form
- **THEN** the first is `get`, and the second `undefined`

#### Scenario: The places of the fields of a form

- **WHEN** a form holds two fields, and a test reads `0`, `1` and `2` of the form and makes an array from the form with `Array.from`
- **THEN** `0` and `1` throw an error that names the place, `2` is `undefined`, and `Array.from` throws that error for the place 0

### Requirement: A field gives what its attributes say

These members SHALL give the attribute of their name, a text as it stands, or the empty text without it, and a boolean by whether it is there: `name` of a `form`, an `input`, a `textarea`, a `select`, a `button` and a `fieldset`, `disabled` of an `input`, a `textarea`, a `select`, a `button`, a `fieldset`, an `option` and an `optgroup`, `required` of an `input`, a `textarea` and a `select`, `readOnly` of an `input` and a `textarea`, `multiple` of an `input` and a `select`, and `noValidate` of a `form`.

#### Scenario: Attributes that are there and missing

- **WHEN** each member that the requirement names is read from an element of each kind that it names, once with the attribute and once without
- **THEN** a text is the attribute and then the empty text, and a boolean is `true` and then `false`

### Requirement: A field tells its type

`type` of an `input` SHALL be the type that the Standard knows, in lower case, and `text` for another one and without the attribute. `type` of a `button` SHALL be `submit`, `reset` or `button` as its attribute says in any case, and without such an attribute `button` when it has `command` or `commandfor` and `submit` when it has neither. `type` of a `select` SHALL be `select-multiple` with `multiple` and `select-one` without, and that of a `textarea` SHALL be `textarea`.

#### Scenario: The type of an input

- **WHEN** `type` is read from `<input type="CHECKBOX">`, `<input type="whatever">` and `<input>`
- **THEN** it is `checkbox`, `text` and `text`

#### Scenario: The type of a button

- **WHEN** `type` is read from `<button>`, `<button type="SUBMIT">`, `<button type="RESET">`, `<button type="button">`, `<button type="x">`, `<button command="close">` and `<button commandfor="a">`
- **THEN** it is `submit`, `submit`, `reset`, `button`, `submit`, `button` and `button`

#### Scenario: The type of a select and of a textarea

- **WHEN** `type` is read from a `select`, a `select` with `multiple` and a `textarea`
- **THEN** it is `select-one`, `select-multiple` and `textarea`

### Requirement: A form tells how it sends

`method` of a `form` SHALL be `get`, `post` or `dialog` as its attribute says in any case, and `get` otherwise. `enctype` of a `form` SHALL be `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain` as its attribute says in any case, and the first of them otherwise.

#### Scenario: How a form sends

- **WHEN** `method` and `enctype` are read from `<form>`, `<form method="POST" enctype="MULTIPART/FORM-DATA">`, `<form method="dialog" enctype="text/plain">` and `<form method="put" enctype="x">`
- **THEN** they are `get` with `application/x-www-form-urlencoded`, `post` with `multipart/form-data`, `dialog` with `text/plain`, and `get` with `application/x-www-form-urlencoded`

### Requirement: A field tells what is wrong with its value

`validity` of an `input`, a `textarea`, a `select` and a `button` SHALL give these flags as the Standard sets them, and `valid` when none is set.

- `valueMissing` is set for a field with `required` that is one of these: a field of text or a `textarea` that has the empty value and is neither disabled nor `readonly`; a checkbox that is not checked; a radio button whose group has none checked, also when another one of the group is the required one; a field of files; a `select` with no option selected or with only its placeholder. The placeholder is the first option of a `select` without `multiple` and with a display size of 1, when that option has the empty value and stands outside an `optgroup`.
- `typeMismatch` is set for a url that is not empty and no absolute URL, and for an email that is not empty and no address by the expression of the Standard, of which each address is tried with `multiple`.
- `patternMismatch` is set for a text, search, url, tel, email or password that is not empty and that `pattern` does not match, as an expression with the flag `v` that has to match the whole value, or each address of an email with `multiple`. A pattern that is no such expression is passed over.
- `rangeUnderflow` and `rangeOverflow` are set for a number or a date that is not empty and stands below `min` or above `max`. A `min` or a `max` of a number counts as the number that it starts with, after ASCII whitespace and a sign, as the Standard reads it, and one of a date counts when the whole of it is a valid date. A `min` or a `max` that is neither is passed over.
- `stepMismatch` is set for a number or a date that is not empty and whose distance from the base is no multiple of `step`. The base is `min`, or without a `min` that counts the attribute `value`, or without both zero and 1970-01-01. `step` counts numbers and days, is read as a `min` of a number is, is 1 when it is missing or no number above zero, and `any` turns the flag off.
- `tooLong`, `tooShort`, `badInput` and `customError` are never set.

#### Scenario: A required field of text without a value

- **WHEN** a `textarea` and an `input` of each of the types text, search, tel, url, email, password, number and date have `required` and the empty value
- **THEN** `valueMissing` is `true` and `valid` is `false` for each

#### Scenario: A required choice without a value

- **WHEN** each of these has `required`: an unchecked checkbox, a field of files, a `select` without an option, a `select` with `size="3"` and no selected option, a `select` whose selected first option has the empty value, and one of two unchecked radio buttons of a group
- **THEN** `valueMissing` is `true` for each of them and for the other radio button

#### Scenario: A required field with a value

- **WHEN** a test fills a required text field and a required `textarea`, checks a required checkbox, checks the radio button of a group that is not the required one, and selects the second option of a required `select` whose first is its placeholder
- **THEN** `valueMissing` is `false` and `valid` is `true` for each of them and for both radio buttons

#### Scenario: A required field that nobody can fill

- **WHEN** a required empty text field is disabled, another has `readonly`, a required empty `textarea` has `readonly`, and another is disabled
- **THEN** `valueMissing` is `false` for each

#### Scenario: A field that is not required

- **WHEN** a text field and a `textarea` with the empty value, a checkbox that is not checked, a radio button whose group has none checked, a field of files and a `select` with only its placeholder have no `required`
- **THEN** `valueMissing` is `false` and `valid` is `true` for each

#### Scenario: A select whose selected option is no placeholder

- **WHEN** a required `select` has its first option with the empty value inside an `optgroup`, another has `multiple` and that option selected, a third has `size="2"` and that option selected, a fourth has its second option with the empty value selected, and a fifth has a first option with a value
- **THEN** `valueMissing` is `false` for each

#### Scenario: A mail address and a URL

- **WHEN** an email holds `a@b`, then `a`, then the empty text, an email with `multiple` holds `a@b, c` and then `a@b,c@d`, and a url holds `https://a.example/`, then `a.example`, then the empty text
- **THEN** `typeMismatch` is `false`, `true`, `false`, then `true`, `false`, then `false`, `true`, `false`, and `valid` is the opposite each time

#### Scenario: A pattern

- **WHEN** a field of each of the types text, search, url, tel, email and password has a `pattern` that matches a part of its value and not the whole, a text field with `pattern="[0-9]{3}"` holds `123` and then the empty text, a text field with `pattern="["` holds `x`, a text field with a pattern that takes the lower-case letters out of the letters, which the flag `v` alone reads, holds `A` and then `a`, a number with `pattern="x"` holds `1`, and an email with `multiple` and `pattern="[^,]+@a\.example"` holds `x@a.example,y@a.example`
- **THEN** `patternMismatch` is `true` for each of the six, `false` twice, `false`, `false` and then `true`, `false`, and `false`, and `valid` is `false` each time that the flag is `true`

#### Scenario: A number and a date outside their range

- **WHEN** a number with `min="2" max="4"` holds `1`, `3` and `5`, a date with `min="2026-01-10" max="2026-01-20"` holds `2026-01-09`, `2026-01-15` and `2026-01-21`, a number and a date with `min="x" max="y"` hold `5` and `2026-01-05`, a number with `min=" +2abc" max="4.x"` holds `1`, `3` and `5`, a date with `min="2026-01-10x"` holds `2026-01-09`, and a number with `min="2"` and a date with `min="2026-01-10"` are empty
- **THEN** each of the first two has `rangeUnderflow` for its first value, neither flag for its second, and `rangeOverflow` for its third, the next two have neither, the number after them answers as the first number does, the date after it and the two empty fields have neither, and `valid` is `false` with a flag and `true` without one

#### Scenario: A number off its step

- **WHEN** `<input type="number" value="1.5">` is read, and a number holds, with `min="1" step="2"`, `3` and then `4`, with `step="0.1"`, `0.3` and then `0.35`, without a `step`, `2` and then `1.5`, with `step="any"`, `0.3`, with each of `step="x"`, `step="0"` and `step="-2"`, `3` and then `1.5`, with `min="x" step="2"`, `4` and then `3`, with `step=" 2x"`, `4` and then `3`, with `min="1" value="2" step="2"`, `3` and then `4`, and with `min="1" step="2"`, the empty text
- **THEN** `stepMismatch` is `false`, then for each pair `false` and `true`, but `false` alone for `any` and for the empty text, and `valid` is the opposite each time

#### Scenario: A date off its step

- **WHEN** a date holds, with `min="2026-01-01" step="7"`, `2026-01-08` and then `2026-01-09`, with `value="2026-01-01" step="7"`, the same two, with `step="7"` alone, `1970-01-08` and then `1970-01-09`, and without a `step`, `2026-01-02`
- **THEN** `stepMismatch` is `false` and `true` for each pair, and `false` for the last, and `valid` is the opposite each time

#### Scenario: Flags that are never set

- **WHEN** a test sets a text of five characters in a field with `maxlength="3"`, one of two in a field with `minlength="3"`, and `abc` in a number, and reads `validity` of a `button`
- **THEN** `tooLong`, `tooShort`, `badInput` and `customError` are `false` for each of the four, and each is valid

### Requirement: A field tells whether a browser checks it

`willValidate` SHALL be `false` for a field that is disabled, that stands inside a `datalist`, that is an `input` of the types hidden, reset and button, a `button` that does not submit, or an `input` or a `textarea` with `readonly`, and `true` for each other `input`, `textarea`, `select` and `button`. A field is disabled by its own attribute, and by a `fieldset` around it that has the attribute, unless the field stands inside the first `legend` that is a child of that `fieldset`.

#### Scenario: Fields that a browser does not check

- **WHEN** a page holds a disabled text field, `select`, `textarea` and `button`, a text field inside a disabled `fieldset`, a text field, a checkbox and a `textarea` with `readonly`, a hidden field, a text field inside a `datalist`, `<button type="button">`, `<button type="reset">`, `<input type="reset">` and `<input type="button">`
- **THEN** `willValidate` of each is `false`

#### Scenario: Fields that a browser checks

- **WHEN** a page holds a text field, a checkbox, a radio button, a field of files, a `textarea`, a `select`, a `button`, an `input` of the type submit, one of the type image and a `select` with `readonly`
- **THEN** `willValidate` of each is `true`

#### Scenario: A field in the legend of a disabled fieldset

- **WHEN** a disabled `fieldset` holds a text field inside its first `legend`, one inside its second `legend`, and a `fieldset` whose first `legend` holds a third
- **THEN** `willValidate` is `true` for the first and `false` for the two others

### Requirement: A field and a form tell whether a browser would send

`checkValidity()` of an `input`, a `textarea`, a `select` and a `button` SHALL be `true` when its `willValidate` is `false` or its `valid` is `true`, and `false` otherwise. `checkValidity()` of a form SHALL be `true` when that of each `input`, `textarea`, `select` and `button` in its `elements` is, whatever `novalidate` says.

#### Scenario: A field that is wrong and one that is not checked

- **WHEN** `checkValidity()` is called of a text field, a `textarea` and a `select` that are required and empty, of a required unchecked checkbox that is disabled, of the three first after a test filled them, and of a `button`
- **THEN** it is `false` for the first three, `true` for the checkbox, and `true` for the three that were filled and for the `button`

#### Scenario: The fields of a form together

- **WHEN** a form with `novalidate` holds a required empty text field, a filled one, a `fieldset`, an `output` and an `object`, a required empty text field after the form names it, and a test fills the first and then the one after the form
- **THEN** `checkValidity()` of the form is `false`, then `false`, then `true`

### Requirement: A form gives what it sends

`new FormData(form, submitter)` SHALL hold, in the order of the document, the entries that the Standard makes from each `input`, `select`, `textarea` and `button` that the form owns. It leaves out a field that is disabled, that stands inside a `datalist`, that is a button other than the submitter, that is a checkbox or a radio button that is not checked, and one without a name or with an empty one. A `fieldset`, an `output` and an `object` give no entry. A `select` gives an entry for each selected option that is not disabled. A checkbox, a radio button and each other field give their `value`. A field of files gives one empty file with an empty name and the type `application/octet-stream`. A hidden field named `_charset_`, in any case, gives `UTF-8`. An `input` of the type image that is the submitter gives two entries with the value `0`, named with its name and `.x` and `.y`, or `x` and `y` without a name. The line breaks of a value stay as they are. A submitter that is disabled is left out. `null` and no second argument are no submitter.

#### Scenario: The fields of each kind

- **WHEN** a form holds a text field that a test filled, a `textarea` with a line break, a `select` and a `select` with `multiple` and two selected options, a checked and an unchecked checkbox without `value`, two radio buttons of which the second is checked, a hidden field, a field of files, and, after the form, a field that names it, and the `FormData` is made without a submitter and with `null`
- **THEN** the entries of both are, in the order of the page, the text that was set, the text with its line break, the selected value, two entries of one name, `on` for the checked checkbox, the value of the second radio button, the value of the hidden field, a file of no bytes with the empty name and the type `application/octet-stream`, and the field after the form

#### Scenario: Fields that are left out

- **WHEN** a form holds a disabled field, a field inside a disabled `fieldset`, a field inside a `datalist`, a field without a name, one with an empty name, a selected option that is disabled, a `fieldset`, an `output` and an `object` with names, and these with names and values that are not pressed: a `button`, a `button` of each of the types reset and button, and an `input` of each of the types submit, image, reset and button
- **THEN** the `FormData` holds no entry

#### Scenario: The button that was pressed

- **WHEN** the `FormData` of a form is made with each of these as the submitter: `<button name="a" value="1">`, `<button name="b">`, `<input type="submit" name="c" value="2">`, `<input type="image" name="d">` and `<input type="image">`
- **THEN** it holds `a` with `1`, `b` with the empty text, `c` with `2`, `d.x` and `d.y` with `0`, and `x` and `y` with `0`

#### Scenario: A button that is disabled

- **WHEN** the `FormData` of a form is made with a disabled submit button of its own that has a name
- **THEN** it holds no entry of the button

#### Scenario: The name of the encoding

- **WHEN** a form holds `<input type="hidden" name="_CHARSET_" value="x">`, and `<input type="text" name="_charset_" value="y">`
- **THEN** the entries are `_CHARSET_` with `UTF-8`, and `_charset_` with `y`

### Requirement: A button that cannot send a form is refused

`new FormData(form, submitter)` SHALL throw a `TypeError` for a form that is no `form` of lumeki, which is one that `parse` gave or that a test made with `createElement`, and for a submitter that is no submit button: a `button` whose `type` is `submit`, or an `input` of the type submit or image. It SHALL throw a `DOMException` named `NotFoundError` for a submit button whose `form` is another one or none.

#### Scenario: What is no form

- **WHEN** `new FormData` is called with a paragraph that `parse` gave, with a text, and with a `form` of jsdom
- **THEN** each throws a `TypeError`

#### Scenario: What is no submit button

- **WHEN** `new FormData` is called for a form with a text field, with `<button type="button">`, with `<button type="reset">` and with `<input type="reset">` of that form as the submitter
- **THEN** each throws a `TypeError`

#### Scenario: The button of another form

- **WHEN** `new FormData` is called for a form with a submit button of another form, and with one outside every form
- **THEN** each throws a `DOMException` named `NotFoundError`

#### Scenario: A form that a test made

- **WHEN** `new FormData` is called with a `form` that a test made with `createElement`, once while it stands in no document and once after it was appended to the body
- **THEN** neither throws

### Requirement: FormData is the one of the runtime

`FormData` SHALL be a class over the `FormData` of the runtime: without a form it is empty, it takes the entries that a test appends, and `fetch` takes it as a body.

#### Scenario: What fetch takes

- **WHEN** a test makes `new FormData()`, appends an entry to the `FormData` of a form with one field, and makes a `Request` with it as its body
- **THEN** the first is empty and an instance of the `FormData` of the runtime, and the body of the request holds the names and the values of the field and of the entry as `multipart/form-data`

### Requirement: A value of another kind is refused

A member that a test sets takes the kind of value that its type names: a text for `value`, `defaultValue`, `name`, `type`, `method`, `enctype` and `text`, a boolean for `checked`, `selected`, `defaultChecked`, `defaultSelected`, `disabled`, `required`, `readOnly`, `multiple` and `noValidate`, and a number for `selectedIndex`, `rows` and `size`. A value of another kind, `null` among them, SHALL throw a `TypeError` that names the member, and leave the state and the HTML of the page as they were. A browser turns such a value into one of the kind.

#### Scenario: A value of another kind

- **WHEN** a test sets `value` of a text field and of a `textarea` to `null` and then to `5`, `value` of a `select` to `null`, `checked` of a checkbox and `selected` of an option to the text `yes`, and `selectedIndex` of a `select` to the text `1`
- **THEN** each throws a `TypeError` that names the member, and `value`, `checked`, `selected` and `selectedIndex` are what they were

#### Scenario: Null for a choice, an option and a place

- **WHEN** a test sets `checked` of a checkbox, `selected` of an option and `selectedIndex` of a `select` to `null`
- **THEN** each throws a `TypeError` that names the member, and `checked`, `selected`, `selectedIndex` and the HTML of the page are what they were

#### Scenario: A member that writes, given a value of another kind

- **WHEN** a test sets `name` and `type` of a text field, `defaultValue` of a text field and of a `textarea`, `value` of a hidden field, of a `button` and of an option, `text` of an option and `method` and `enctype` of a form to `null` and then to `5`, sets `disabled`, `required`, `readOnly` and `multiple` of a text field, `defaultChecked` of a checkbox, `defaultSelected` of an option and `noValidate` of a form to the text `yes` and then to `null`, and sets `rows` of a `textarea` and `size` of a `select` to the text `5` and then to `null`
- **THEN** each throws a `TypeError` that names the member, and the HTML of the page, `value` and `type` of the text field, `checked` of the checkbox and `selectedIndex` of the `select` of the option are what they were

### Requirement: A type without a text of its own takes the value into the attribute

When the attribute `type` of an `input` is set or removed and the field goes from a field of text to hidden, submit, image, reset, button, checkbox or radio, a value that is not empty SHALL be written into the attribute `value`. When it goes from a type that is no field of text to a field of text, its value SHALL be the attribute `value`, or the empty text without it, as if no test had set it. When it goes to a field of files, its value SHALL be the empty text.

#### Scenario: A text that becomes a hidden field and a text again

- **WHEN** a test sets `value` of `<input value="1">` to `x`, sets the attribute `type` to `hidden` and then to `text`, and then sets the attribute `value` to `z`
- **THEN** `value` is `x` after each of the first three, the attribute `value` is `x` after the second, and `value` is `z` after the last

#### Scenario: Each type without a text of its own

- **WHEN** for each of the types hidden, submit, image, reset, button, checkbox and radio a test sets `value` of an `<input value="1">` of its own to `x`, and then the attribute `type` to that type
- **THEN** `value` and the attribute `value` of each are `x`

#### Scenario: An empty value

- **WHEN** a test sets `value` of `<input value="1">` to the empty text, and sets the attribute `type` to `hidden` and then to `text`
- **THEN** `value` is `1` after each change of the type, and the attribute `value` is `1`

#### Scenario: A field of files and a text again

- **WHEN** a test sets `value` of `<input value="1">` to `x`, and sets the attribute `type` to `file` and then to `text`
- **THEN** `value` is the empty text and then `1`

#### Scenario: A box without the attribute value becomes a text

- **WHEN** a test sets the attribute `type` of `<input type="checkbox">` to `text`
- **THEN** `value` is the empty text

#### Scenario: A number that becomes a hidden field and a text

- **WHEN** a test sets the attribute `type` of `<input type="number" value="abc">` to `hidden` and then to `text`
- **THEN** `value` is `abc` after each

### Requirement: A change of the type cleans the value

After the attribute `type` of an `input` was set or removed, the value of a field of text SHALL be cleaned for the type as it is then, whether a test set the value or not. A field of text that becomes a field of text of another type SHALL keep the value as it was cleaned: what was cleaned away comes back neither with the type that it had before nor with a later one. The value of such a field that no test set SHALL be the attribute `value` again when that attribute is set.

#### Scenario: A value that a test set

- **WHEN** a test sets `value` of a text field to `abc` and the attribute `type` to `number` and then to `text`, and `value` of another text field to ` x ` and the attribute `type` to `email` and then to `text`
- **THEN** `value` of the first is the empty text after each change, and that of the second `x`

#### Scenario: A value that no test set

- **WHEN** a test sets the attribute `type` of `<input type="number" value="abc">` to `text`, and then sets the attribute `value` to `abc`
- **THEN** `value` is the empty text and then `abc`

#### Scenario: A type that is removed

- **WHEN** a test removes the attribute `type` of `<input type="hidden">` whose attribute `value` is `a`, a line feed and `b`
- **THEN** `value` is `ab`

### Requirement: The attribute multiple of a mail cleans its value and sets it

When the attribute `multiple` of an email comes or goes, the value SHALL be cleaned for the field as it is then, and SHALL count from then on as set by a test.

#### Scenario: A mail that gets and loses multiple

- **WHEN** a test sets `value` of an email to `a@b.c , d@e.f`, sets the attribute `multiple` and removes it
- **THEN** `value` is `a@b.c , d@e.f`, and `a@b.c,d@e.f` after each of the two

#### Scenario: A mail that no test set

- **WHEN** a test sets the attribute `multiple` of `<input type="email" value="a@b.c , d@e.f">`, removes it, and then sets the attribute `value` to `z`
- **THEN** `value` is `a@b.c,d@e.f` after each of the three

#### Scenario: A mail whose value needs no cleaning

- **WHEN** a test sets the attribute `multiple` of `<input type="email" value="a@b.c">`, and then the attribute `value` to `z`
- **THEN** `value` is `a@b.c` after each

#### Scenario: Multiple goes from a mail with a line break inside an address

- **WHEN** a test sets `value` of an email with `multiple` to an address with a line break inside, and removes the attribute `multiple`
- **THEN** `value` is the address without the break

### Requirement: A field that leaves a type that is not held is refused

Setting the attribute `type` of an `input` of the types month, week, time, datetime-local, range and color to another type, and removing it, SHALL throw an error that names the type that the field has, and leave the field as it was. Setting it to the type that the field has SHALL NOT throw.

#### Scenario: A field of each type that is not held changes its type

- **WHEN** for each of the types month, week, time, datetime-local, range and color a test sets the attribute `type` of an `input` of that type to that type again, then to `text`, and then removes it
- **THEN** the first does not throw, each of the two others throws an error that names the type, and the attribute `type` is what it was

#### Scenario: A text that becomes a range

- **WHEN** a test sets `value` of a text field to `x`, and then the attribute `type` to `range` and to `text`
- **THEN** the first change of the type does not throw, and the second throws an error that names the range

### Requirement: The attribute checked writes a choice that nothing wrote

When the attribute `checked` comes to an `input` whose state no test wrote and no other radio button unchecked, the field SHALL be checked, and a radio button SHALL then uncheck the others of its group, wherever it stands among them. When the attribute goes from such a field, it SHALL be unchecked. A radio button that the page itself left unchecked beside a later one with `checked` counts as unchecked by another, and one that was never checked does not. Each change of the attribute of a field whose state a test wrote or another radio button unchecked SHALL change no state.

#### Scenario: A box that no test wrote, and one that a test wrote

- **WHEN** a test sets the attribute `checked` of an unchecked checkbox and removes it, then sets `checked` of the box to `false`, and sets the attribute again
- **THEN** the box is checked, then not, and stays unchecked

#### Scenario: A box that a test checked or clicked

- **WHEN** a test sets `checked` of a checkbox with the attribute `checked` to `true` and removes the attribute, and clicks an unchecked checkbox twice and sets its attribute `checked`
- **THEN** the first stays checked, and the second unchecked

#### Scenario: The first radio button of a group gets the attribute

- **WHEN** a test sets the attribute `checked` of the first of two radio buttons of a group whose second has it, and then sets the attribute of the second to another text
- **THEN** the first alone is checked after each

#### Scenario: A radio button that another one unchecked

- **WHEN** a test sets `checked` of the first of two radio buttons of a group whose second has the attribute `checked` to `true`, removes the attribute of the second and sets it again
- **THEN** the first alone is checked after each

#### Scenario: A radio button that the page left unchecked

- **WHEN** a page gives `checked` to both radio buttons of a group, and a test removes the attribute of the first and sets it again
- **THEN** the second alone is checked after each

#### Scenario: A radio button that was never checked

- **WHEN** neither of two radio buttons of a group is checked, and a test sets `checked` of the first to `true` and then the attribute `checked` of the second
- **THEN** the second alone is checked

#### Scenario: The attribute in a part that stands in no document

- **WHEN** a test makes a `div` and two radio buttons of one name, appends the two to the `div`, sets `checked` of the first to `true`, and then the attribute `checked` of the second
- **THEN** the second alone is checked

### Requirement: A checked radio button that comes into a group unchecks the others

When a checked radio button that stands in a document or has a form comes into a group, the others of that group SHALL be unchecked. A radio button comes into a group when it is put into a document or into a form, alone or inside a part, when its attribute `name` is set or changed, when it gets another form by its attribute `form`, by the `id` of a form or by a form that is taken out, and when an `input` of another type becomes a radio button. Of several checked radio buttons of one group that one part brings, the last SHALL stay checked. In a part that stands in no document, a radio button without a form SHALL uncheck none so.

#### Scenario: A radio button that is put in

- **WHEN** a test makes a radio button with the attribute `checked` and the name of a group and inserts it before the radio buttons of that group, of which one is checked, and on another page does so with a radio button whose `checked` it set to `true`, and on a third with one that is not checked
- **THEN** on the first two the new one alone is checked, and on the third the one that was checked stays so

#### Scenario: A part with two checked radio buttons

- **WHEN** a test makes a `div` and two radio buttons with the attribute `checked` and one name, appends the two to the `div`, and then the `div` to the body
- **THEN** both are checked before the `div` is put in, and the second alone after

#### Scenario: A form that stands in no document

- **WHEN** a test makes a `form` and appends to it, one after the other, two radio buttons with the attribute `checked` and one name, and makes another `form` to which it appends a `div` that holds two such radio buttons
- **THEN** in each form the second alone is checked

#### Scenario: A name or a type in a part that stands in no document

- **WHEN** a `div` that a test made holds a checked radio button named `q` and a checked one named `r`, and the test sets the attribute `name` of the first to `r`, and another such `div` holds a checked checkbox and a checked radio button of one name, and the test sets the attribute `type` of the checkbox to `radio`
- **THEN** in each `div` both are checked

#### Scenario: A name that brings a radio button into a group

- **WHEN** a form holds a checked radio button named `q` and a checked one named `r`, and a test sets the attribute `name` of the first to `r` and then to `q` again
- **THEN** the first alone is checked after each

#### Scenario: A name where there was none

- **WHEN** a form holds a checked radio button without a name and a checked one named `r`, and a test sets the attribute `name` of the first to `r` and then removes it
- **THEN** the first alone is checked after each

#### Scenario: A form that a radio button gets

- **WHEN** two forms hold a checked radio button of one name each, and a test sets the attribute `form` of the first to the id of the second form, and on another such page inserts the first before the second
- **THEN** on each page the first alone is checked

#### Scenario: A form that comes or goes elsewhere

- **WHEN** a checked radio button names a form by an id that no form has, and a test gives that id to a form with a checked radio button of that name, and on another page a test checks a radio button that names a form from outside and takes that form out, beside a checked radio button of that name outside every form
- **THEN** on the first page the one that names the form alone is checked, and on the second the one that the test checked alone, of the two that stay in the document

#### Scenario: A form that is taken out with its radio buttons

- **WHEN** a form holds a checked radio button that names another form and a checked one of the same name that does not, and a test takes the form out
- **THEN** the one that named the other form has the form that was taken out and is checked, and the other is not checked

#### Scenario: A box that becomes a radio button

- **WHEN** a form holds a checked checkbox and a checked radio button of one name, and a test sets the attribute `type` of the checkbox to `radio` and then to `checkbox` again
- **THEN** the first alone is checked after each

### Requirement: A choice keeps its state through every other change

A radio button that is not checked SHALL stay so when the checked one of its group is taken out, renamed, given another type or given another form, and when it is itself moved, renamed or taken out and put back. An `input` that is no radio button SHALL keep its state when it is moved and when its type changes. A checked radio button that is taken out of its tree, alone or inside a part, SHALL stay checked, and SHALL uncheck none unless it gets another form by that, as the requirement "A checked radio button that comes into a group unchecks the others" says.

#### Scenario: The checked one leaves

- **WHEN** a page gives `checked` to both radio buttons of a group, and a test takes the second out and appends it again, and on another such page removes the attribute `name` of the second and sets it again
- **THEN** on each page the first is unchecked and the second checked after each step

#### Scenario: The checked one becomes a box

- **WHEN** a form holds two radio buttons of a group of which the first is checked, and a test sets the attribute `type` of the first to `checkbox`
- **THEN** the first is checked, and the second is not

#### Scenario: The checked one gets another form

- **WHEN** a page gives `checked` to both radio buttons of a group in a form, and a test sets the attribute `form` of the second to the `id` of another form
- **THEN** the first is unchecked and the second checked

#### Scenario: A box that a test checked moves and changes its type

- **WHEN** a test sets `checked` of a checkbox without the attribute `checked` to `true`, appends the checkbox to another form, and sets its attribute `type` to `text` and to `checkbox` again
- **THEN** it is checked after each step

#### Scenario: An unchecked one moves

- **WHEN** a page gives `checked` to both radio buttons of a group, and a test appends the first to their form again, on another such page sets the attribute `name` of the first to another name and back, and on a third takes the first out and inserts it before the second again
- **THEN** on each page the first is unchecked and the second checked after each step

#### Scenario: A part with two checked radio buttons is taken out

- **WHEN** a `div` in a form holds a checked radio button that names another form and a checked one of the same name that does not, and a test takes the `div` out
- **THEN** both are checked

### Requirement: The attribute selected writes an option that no test wrote

When the attribute `selected` comes to an option whose state no test wrote, the option SHALL be selected, and in a `select` without `multiple` the others SHALL be unselected. When it goes from such an option that is selected, the option SHALL be unselected, and the `select` SHALL choose anew. When it goes from one that is not selected, no state SHALL change. A test wrote the state of an option when it set `selected` of it as the requirement "An option is selected as in a browser" says, and when it chose the option by `value` or `selectedIndex` of the `select`. The attribute of an option whose state a test wrote, and setting an attribute `selected` that is there, SHALL change no state.

#### Scenario: The first option gets the attribute

- **WHEN** a test sets the attribute `selected` of the first of two options of a `select` whose second has it, and then removes it
- **THEN** the first alone is selected after each

#### Scenario: The attribute goes from an option that is not selected

- **WHEN** both options of a `select` have the attribute `selected`, and a test sets `selectedIndex` of the `select` to -1 and removes the attribute of the first option
- **THEN** no option is selected

#### Scenario: An option beside one that a test selected

- **WHEN** a test sets `selected` of the second of three options to `true` and then the attribute `selected` of the third, and in another `select` sets `value` to that of the second option and then the attribute `selected` of the first
- **THEN** in the first the third alone is selected, and in the second the first alone

#### Scenario: A select with multiple

- **WHEN** a test sets `selected` of the first of two options of a `select` with `multiple` to `true`, sets the attribute `selected` of the second and removes it
- **THEN** both are selected, and then the first alone

#### Scenario: An option whose state a test wrote

- **WHEN** a test sets `selected` of the second of two options, which has the attribute `selected`, to `false`, removes the attribute and sets it again, in another `select` sets `value` to that of the second option and then sets and removes the attribute `selected` of that option, and in a third does so after it set `selectedIndex` to 1
- **THEN** in the first the first option alone is selected after each, and in the two others the second alone

#### Scenario: An attribute that is there

- **WHEN** a test sets the attribute `selected` of the third option of a `select` whose second option has it, and then sets the attribute of the second to another text
- **THEN** the third alone is selected after each

### Requirement: A select chooses anew when its options change

When an option is put into a `select`, a selected one SHALL unselect the others in a `select` without `multiple`, and the `select` SHALL choose anew, unless the option is disabled. Of several selected options that one part brings, the last SHALL stay selected. When an option is taken out of a `select`, the `select` SHALL choose anew, and the option SHALL keep its state. When the attribute `disabled` of an option or of an `optgroup` of a `select` comes or goes, the `select` SHALL choose anew.

#### Scenario: An option that is put before the chosen one

- **WHEN** a test inserts a new option before the first option of a `select` in which the page selects nothing, and into an empty `select` appends one new option and inserts a second before it
- **THEN** in the first the option that was selected stays so, and in the second the one that was appended first

#### Scenario: A selected option that is put in

- **WHEN** a test inserts an option with the attribute `selected` before the options of a `select` whose second has the attribute, appends one to a `select` in which it set `selected` of the second option to `true`, and inserts before the options of a third `select` an option whose `selected` it set to `true`
- **THEN** in each the new option alone is selected

#### Scenario: A group with two selected options

- **WHEN** a test makes an `optgroup` with two options that have the attribute `selected`, and inserts it before the options of a `select`
- **THEN** the second of the two alone is selected

#### Scenario: An option that is put in where none is selected

- **WHEN** a test sets `value` of a `select` to a value that no option has, appends a disabled option, and then appends one that is not disabled
- **THEN** no option is selected after the first two, and the first option of the `select` after the third

#### Scenario: An option that is taken out

- **WHEN** a test sets `selected` of the second option of a `select` to `true` and takes that option out, and in another `select` sets `value` to a value that no option has and takes the second option out
- **THEN** in each the first option is selected, and the option that was taken out of the first is selected still

#### Scenario: A select of three lines loses its selected option

- **WHEN** a test takes the selected option out of a `select` with `size="3"`
- **THEN** no option of the `select` is selected

#### Scenario: The chosen option goes and comes back

- **WHEN** a test takes the first option out of a `select` in which the page selects nothing, and inserts it before the others again
- **THEN** the second option is selected after the first, and the first alone after the second

#### Scenario: A selected option goes from one select to another

- **WHEN** two `select`s have two options each, of which the second has the attribute `selected`, and a test inserts the selected option of the first before the options of the second
- **THEN** the first `select` has its first option selected, and in the second the option that came alone is selected

#### Scenario: An option or a group that is disabled

- **WHEN** a test sets `selectedIndex` of a `select` to -1 and the attribute `disabled` of its first option, in another `select` whose first option is disabled sets `selectedIndex` to -1 and removes that attribute, and in a third, whose second option stands in an `optgroup`, sets `selectedIndex` to -1 and the attribute `disabled` of the `optgroup`
- **THEN** in the first the second option is selected, and in the two others the first

#### Scenario: A group that is no longer disabled

- **WHEN** the first option of a `select` stands in an `optgroup` with `disabled` and its second is disabled, and a test removes the attribute `disabled` of the `optgroup`
- **THEN** no option is selected before, and the first after

#### Scenario: The chosen option is disabled

- **WHEN** a test sets the attribute `disabled` of the first option of a `select` in which the page selects nothing, and in another `select` that of the `optgroup` in which that option stands
- **THEN** in each the first option stays selected

### Requirement: A select chooses anew when multiple or size changes

When the attribute `multiple` of a `select` goes, the first of its selected options alone SHALL stay selected, and the `select` SHALL choose anew. When `multiple` comes, no option SHALL change. When the number that the attribute `size` gives changes, the `select` SHALL choose anew. A `select` without the attribute `size`, and one whose `size` is no number, has the number 0.

#### Scenario: Multiple goes

- **WHEN** a test removes the attribute `multiple` of a `select` whose two options have the attribute `selected`, and of one in which none is selected
- **THEN** in each the first option alone is selected

#### Scenario: Multiple comes

- **WHEN** a test sets the attribute `multiple` of a `select` in which the page selects nothing, and then `selected` of the second option to `true`
- **THEN** the first option is selected after the first, and both after the second

#### Scenario: The size changes

- **WHEN** a test removes the attribute `size` of a `select` with `size="3"` in which none is selected and sets it to 3 again, and in another `select` sets `selectedIndex` to -1 and then the attribute `size` to 3 and to 1
- **THEN** in the first the first option is selected after each, and in the second none after the size of 3 and the first after the size of 1

#### Scenario: A size that gives the number that the select had

- **WHEN** a test sets `selectedIndex` of a `select` without the attribute `size` to -1, and then the attribute `size` to 0 and to `x`
- **THEN** no option is selected after each

### Requirement: An option that stands deeper is no option of the select

The options of a `select` SHALL be the options inside it for which the `select` is the nearest around them, but those that stand in an `option`, a `datalist` or an `hr` of it, or in an `optgroup` inside an `optgroup`. An option that stands in another element of the `select`, such as a `div`, is one of them. A write to the state of an option that is none of them, by a test or by its attribute `selected`, SHALL change no option of the `select`.

#### Scenario: Options at each depth

- **WHEN** a test appends to a `select` of three options, each time on a page of its own, an option with the attribute `selected` that stands in an `optgroup` inside an `optgroup`, in a `datalist`, in an `hr`, in the second option, and in a `div`
- **THEN** in the first four the `select` has three options and its first is selected, and in the last it has four and the new one is selected

#### Scenario: A write to an option in a datalist

- **WHEN** a test selects the second option of a `select` that holds a `datalist` with an option, and then sets `selected` of the option in the `datalist` to `true`, and in another such `select` sets the attribute `selected` of that option
- **THEN** in each the second option of the `select` stays selected, and the option in the `datalist` is selected

### Requirement: A member that gives an attribute writes it

Setting a member that gives a text from the attribute of its name SHALL set that attribute to the text as it stands, also to the empty text: `name` of a `form`, an `input`, a `textarea`, a `select`, a `button` and a `fieldset`, `type` of an `input` and of a `button`, `method` and `enctype` of a `form`, and `value` of a `button` and of an `option`. Setting `defaultValue` of an `input` of any type SHALL set the attribute `value` so. Setting a member that tells whether an attribute is there SHALL set that attribute to the empty text for `true`, also over another text that it has, and remove it for `false`: `disabled`, `required`, `readOnly`, `multiple` and `noValidate` of each element of which the requirement "A field gives what its attributes say" names them, `defaultChecked` of an `input` of any type for the attribute `checked`, and `defaultSelected` of an `option` for the attribute `selected`. After a set, each member SHALL read as it does for the attribute as it stands, so that `type`, `method` and `enctype` give a word that they know and the attribute holds the text that was set. The state of each field SHALL be what it is after `setAttribute` or `removeAttribute` of that attribute, and a set that those would refuse SHALL be refused alike.

#### Scenario: A text is written as it stands

- **WHEN** a test sets `name` of a `form`, an `input`, a `textarea`, a `select`, a `button` and a `fieldset` to ` b `, `value` of a `button` and of an option to ` b `, and then each of them to the empty text
- **THEN** after the first the attribute of each is ` b ` with its spaces and the member gives it, and after the second the attribute is there with the empty text

#### Scenario: A word that the member does not know

- **WHEN** a test sets `type` of an `input` to `EMAIL`, then to `x` and then to the empty text, `type` of a `button` to `RESET`, to `x` and to the empty text, `method` of a form to `POST`, to `put` and to the empty text, and `enctype` of it to `TEXT/PLAIN`, to `x` and to the empty text
- **THEN** each attribute holds the text that was set, in its case, and is there with the empty text at the end, and the members give `email` and then twice `text`, `reset` and then twice `submit`, `post` and then twice `get`, and `text/plain` and then twice `application/x-www-form-urlencoded`

#### Scenario: A boolean sets and removes the attribute

- **WHEN** a test sets to `true` and then to `false` `disabled` of an `input`, a `textarea`, a `select`, a `button`, a `fieldset`, an `option` and an `optgroup`, `required` of an `input`, a `textarea` and a `select`, `readOnly` of an `input` and a `textarea`, `multiple` of an `input` and a `select`, `noValidate` of a `form`, `defaultChecked` of a checkbox and `defaultSelected` of an option
- **THEN** after the first each attribute is there with the empty text, `checked` for `defaultChecked` and `selected` for `defaultSelected`, and the member gives `true`, and after the second no attribute is there and the member gives `false`

#### Scenario: A boolean over an attribute with another text

- **WHEN** a test sets `multiple`, `disabled`, `required`, `readOnly` and `defaultChecked` of `<input type="checkbox" checked="no" multiple="false" disabled="0" required="no" readonly="no">`, `defaultSelected` of `<option selected="no">` and `noValidate` of `<form novalidate="no">` to `true`
- **THEN** each of the seven attributes has the empty text

#### Scenario: The default value of an input

- **WHEN** a test sets `defaultValue` of a text field with `value="1"` to `2`, sets `value` of the field to `typed`, and sets `defaultValue` to `3`
- **THEN** after the first the attribute `value` and `value` of the field are `2`, and after the third the attribute and `defaultValue` are `3` and `value` is `typed`

#### Scenario: A default value that is empty, and one that the type cleans

- **WHEN** a test sets `defaultValue` of a text field with `value="1"` to the empty text, and `defaultValue` of a number to `abc`
- **THEN** the attribute `value` of the first is there with the empty text and `value` is the empty text, and the attribute of the number is `abc` and `value` of it is the empty text

#### Scenario: The default value of an input that is no field of text

- **WHEN** a test sets `defaultValue` of an `input` of each of the types hidden, submit, image, reset, button, checkbox, radio, file, range and color to `5`
- **THEN** the attribute `value` of each is `5`, `value` of each of the first seven is `5`, and `value` of the field of files is the empty text

#### Scenario: The default choice

- **WHEN** a test sets `defaultChecked` of a checkbox that nothing wrote to `true` and then to `false`, sets `checked` of it to `false`, and sets `defaultChecked` to `true`
- **THEN** `checked` is `true`, then `false`, and after the last step `false` with the attribute `checked` there

#### Scenario: The default choice of an input that is no checkbox

- **WHEN** a test sets `defaultChecked` of a text field to `true`, and of the first of two radio buttons of a group, of which the second has the attribute `checked`, to `true`
- **THEN** the text field has the attribute `checked` and `checked` of it is `true`, and the first radio button is checked and the second is not

#### Scenario: The default of an option

- **WHEN** in a `select` of three options a test sets `defaultSelected` of the second to `true`, sets `selected` of the third to `true`, sets `defaultSelected` of the first to `true`, and then sets `defaultSelected` of the second to `false`
- **THEN** `selectedIndex` is 1 after the first step, 2 after the second, 0 after the third, since nothing wrote the first option, and 0 after the last, and the second option has no attribute `selected` then

#### Scenario: A type that is set cleans the value

- **WHEN** a test sets `value` of two text fields to `typed`, and then sets `type` of the first to `number` and of the second to `hidden`
- **THEN** `value` of the first is the empty text, and the attribute `value` of the second is `typed`

#### Scenario: A name that is set brings a radio button into a group

- **WHEN** a form holds two checked radio buttons with the names `r` and `q`, and a test sets `name` of the second to `r`
- **THEN** the first is unchecked and the second stays checked

#### Scenario: Multiple of a select that is set

- **WHEN** a test selects each option of a `select` with `multiple` and three options and sets `multiple` to `false`
- **THEN** the first option alone stays selected

#### Scenario: An option that is disabled lets its select choose anew

- **WHEN** a test sets `disabled` of the first option of a `select` of three options to `true`, and in another such `select` sets `selectedIndex` to -1 and then `disabled` of a group of options that holds its first option to `true`
- **THEN** the first `select` keeps its first option selected, and the second has its first option that is in no disabled group selected

#### Scenario: Multiple of an email that is set cleans its value

- **WHEN** a test sets `multiple` of `<input type="email" value="a@b.c , d@e.f">` to `true`
- **THEN** `value` is `a@b.c,d@e.f`, and the attribute `value` is what it was

#### Scenario: A set that the attribute would refuse

- **WHEN** a test sets `type` of `<input type="month">` to `text`
- **THEN** it throws the error that `setAttribute` throws for that change, and the attribute `type` is `month`

### Requirement: The text inside a textarea and an option is set

Setting `defaultValue` of a `textarea` and `text` of an `option` SHALL take out each child of the element and put in one text with the given text, or nothing for the empty text, as setting `textContent` does. An element that holds the given text, which is not empty, as its one child SHALL keep that child, which setting `textContent` does not. `value` of a `textarea` that nothing wrote SHALL follow, and that of one that a test wrote SHALL stay. `text`, and `value` of an `option` without the attribute `value`, SHALL be read from the new text as the requirement "An option gives its value" says.

#### Scenario: The default value of a textarea

- **WHEN** a test sets `defaultValue` of `<textarea>one</textarea>` to `two`, then to a text with a carriage return and a line feed in it, and then to the empty text
- **THEN** after the first the `textarea` holds one text with the data `two` and `value` is `two`, after the second `defaultValue` gives the text as it was set and `value` has one line feed for the line break, and after the third the `textarea` holds no child

#### Scenario: The default value of a textarea that a test wrote

- **WHEN** a test sets `value` of `<textarea>one</textarea>` to `typed` and then `defaultValue` to `two`
- **THEN** `value` is `typed`, and `defaultValue` and `textContent` are `two`

#### Scenario: The default value of a textarea with other children

- **WHEN** a test appends an element and a comment to `<textarea>one</textarea>`, keeps its first child, and sets `defaultValue` to `one`
- **THEN** the `textarea` holds one text with the data `one`, which is not the child that the test kept

#### Scenario: A text that the element holds already

- **WHEN** a test keeps the one child of `<textarea>one</textarea>` and of `<option>A</option>`, sets `defaultValue` of the first to `one` and `text` of the second to `A`, and then sets `defaultValue` of a `textarea` that holds one text without data to the empty text
- **THEN** the first two hold the child that the test kept, and the last holds no child

#### Scenario: The text of an option

- **WHEN** a test sets `text` of `<option value="a">A</option>` to two spaces, `x`, two spaces, `y` and a space, and `text` of an option without the attribute `value` that holds a text and an element to `<i>&`
- **THEN** `textContent` of the first is the text with each space, `text` of it is `x y`, and `value` stays `a`, and the second holds one text, with `text` and `value` both `<i>&` and no element inside

#### Scenario: The empty text of an option

- **WHEN** a test sets `text` of `<option>A</option>` to the empty text
- **THEN** the option holds no child, and `text` and `value` of it are the empty text

### Requirement: The rows of a textarea and the size of a select give the number of their attribute

`rows` of a `textarea` and `size` of a `select` SHALL give the number of the attribute of that name: the digits at the start of its text, after ASCII whitespace and one `+`, without what follows them. `rows` SHALL be 2, and `size` 0, without the attribute, for a text that starts with no digit and for a number above 2147483647, and `rows` SHALL be 2 for the number 0.

#### Scenario: The number that the attribute gives

- **WHEN** `rows` of a `textarea` and `size` of a `select` are read with the attribute as `5`, as a space and `+5x`, as `1.9`, as `2147483647`, as `0`, as the empty text, as `x`, as `-1` and as `2147483648`, and without it
- **THEN** both give 5, 5, 1 and 2147483647 for the first four, and for each other `rows` gives 2 and `size` gives 0

### Requirement: The rows of a textarea and the size of a select are set as a browser cuts a number

Setting `rows` of a `textarea` or `size` of a `select` SHALL take the number as an integer of 32 bits without a sign, which is the number without its fraction and modulo 4294967296, and 0 for `NaN` and for an infinite number, and SHALL set the attribute to its digits. In place of an integer above 2147483647, and of 0 for `rows`, the attribute SHALL get the default, `2` for `rows` and `0` for `size`. Setting `size` SHALL let the `select` choose anew as the requirement "A select chooses anew when multiple or size changes" says.

#### Scenario: A number that is set

- **WHEN** a test sets `rows` of a `textarea` and `size` of a `select` to 5, to 1.9, to 4294967297 and to 2147483647
- **THEN** the attribute of each is `5`, `1`, `1` and `2147483647`

#### Scenario: A number that is set and has no place

- **WHEN** a test sets `rows` of a `textarea` and `size` of a `select` to 0, to -1, to `NaN`, to `Infinity`, to `-Infinity` and to 2147483648
- **THEN** the attribute `rows` is `2` after each, and the attribute `size` is `0` after each

#### Scenario: A size that is set lets the select choose anew

- **WHEN** a test sets `selectedIndex` of a `select` of three options to -1 and then `size` of it to 0, to 3 and to 1
- **THEN** the `select` has none selected after the sets to 0 and to 3, and its first option after the set to 1

### Requirement: A form is reset

`reset()` of a `form` SHALL put each `input`, `textarea` and `select` whose `form` it is into the state that `parse` gives a page with the tree and the attributes as they stand: the value of a field of text is its default value, an `input` of any type is checked when it has the attribute `checked`, with the last of several radio buttons of one group alone, and an option of such a `select` is selected as the requirement "An option is selected as in a browser" says of a page. After it, each such field and option SHALL count as one that no test wrote, so that the attributes `value`, `checked` and `selected` write it again, and a radio button that the reset left unchecked beside a later one with `checked` SHALL count as unchecked by another, as on a page. `reset()` SHALL return `undefined`, change nothing of the HTML of the page, and leave each field of another form and of no form as it was. A form that stands in no document SHALL be reset alike. `reset()` SHALL send no event and run no handler, also not one that the attribute `onreset` of the form names.

#### Scenario: The fields of text of a form

- **WHEN** a test sets `value` of a text field with `value="1"`, of a number with `value="abc"`, of an email with `multiple` and `value="a@b , c@d"` and of `<textarea>one</textarea>`, and calls `reset()` of their form
- **THEN** the call returns `undefined`, the values are `1`, the empty text, `a@b,c@d` and `one`, and the HTML of the form is what it was

#### Scenario: The attributes write again after a reset

- **WHEN** a test sets `value` of a text field with `value="1"` and of `<textarea>one</textarea>`, checks a checkbox and selects the second option of a `select`, calls `reset()` of their form, and then sets the attribute `value` of the text field to `2`, appends `!` to the `textarea`, sets the attribute `checked` of the box and the attribute `selected` of the third option
- **THEN** `value` of the field is `2` and that of the `textarea` is `one!`, the box is checked, and `selectedIndex` is 2

#### Scenario: Boxes and radio buttons of a form

- **WHEN** a form holds a checkbox with `checked`, one without, and a group of three radio buttons of which the first has `checked`, a test unchecks the first box, checks the second and checks the third radio button, and calls `reset()`
- **THEN** the first box is checked, the second is not, and the first radio button alone is checked

#### Scenario: A group in which two radio buttons have the attribute

- **WHEN** the first and the third radio button of a group of three have `checked`, a test checks the second and calls `reset()`, and then sets the attribute `checked` of the second
- **THEN** after the reset the third alone is checked, and after the last step the second alone is

#### Scenario: A choice of an input that is no box

- **WHEN** a test sets `checked` of `<input type="image">` to `true` and of `<input type="submit" checked>` to `false`, and calls `reset()` of their form
- **THEN** `checked` of the first is `false` and of the second `true`

#### Scenario: A reset of a select without multiple

- **WHEN** the second of three options of a `select` has `selected`, a test sets `value` of the `select` to that of the third and calls `reset()`, sets `selectedIndex` to -1 and calls `reset()`, and then removes the attribute `selected`
- **THEN** `selectedIndex` is 1 after each reset, and 0 after the attribute went

#### Scenario: A select that names two options, or none that can be chosen

- **WHEN** `reset()` is called after a test selected another option in a `select` whose first and third options have `selected`, in one with a `size` of 3 and no `selected`, and in one whose options are all disabled
- **THEN** the first `select` has its third option selected, and the two others have none

#### Scenario: A reset of a select with multiple

- **WHEN** the first and the third of three options of a `select` with `multiple` have `selected`, a test unselects the first, selects the second and calls `reset()`
- **THEN** the first and the third are selected, and the second is not

#### Scenario: Whose fields a form resets

- **WHEN** a test sets `value` of a text field in a form, of one before the form that names it with the attribute `form`, of one in the form that names another form, of one in a disabled `fieldset` of the form and of one in no form, and calls `reset()` of the form
- **THEN** each has its default value again but the one that names the other form and the one in no form, which keep what the test set

#### Scenario: A radio button that the reset left unchecked beside a later one

- **WHEN** the first and the third radio button of a group of three have `checked`, a test calls `reset()` of their form, and then removes the attribute `checked` of the first and sets it again
- **THEN** the third alone is checked after each step

#### Scenario: A form that names a handler

- **WHEN** a test calls `reset()` of `<form onreset="document.title = 'reset'">` on a page with the title `page`
- **THEN** the title of the document is `page`

#### Scenario: A form in no document

- **WHEN** a test sets `value` of a text field of a form, selects the second option of a `select` of it, removes the form from the page and calls `reset()` of it
- **THEN** `value` of the field is its default value and `selectedIndex` of the `select` is 0

### Requirement: The members that write answer as a Chromium through many changes

The state of the fields of a page SHALL be that of a Chromium after each step of a sequence that mixes the changes of the spec `changing`, the sets of `value`, `checked`, `selected` and `selectedIndex` and the clicks of this spec, the sets of `name`, `type`, `defaultValue`, `defaultChecked`, `disabled` and `multiple` of a field, of `size` of a `select` and of `defaultSelected`, `disabled`, `value` and `text` of an option, and `reset()`, but in a sequence that a file of the tests names with the reason for which lumeki answers otherwise.

#### Scenario: The fields of a page after many changes with the members that write

- **WHEN** each of 3,000 sequences of up to 12 steps, chosen at random for three seeds among the changes of the spec `changing`, the sets of `value`, `checked`, `selected` and `selectedIndex`, the clicks, the sets of `name`, `type`, `defaultValue`, `defaultChecked`, `disabled` and `multiple` of a field, of `size` of a `select` and of `defaultSelected`, `disabled`, `value` and `text` of an option, and `reset()`, is made to a page of fields with lumeki
- **THEN** after each step `value` and `checked` of each `input`, `value` of each `textarea`, `value` and `selectedIndex` of each `select`, `selected` of each option and `form` of each field are those that a Chromium gave for the same sequence, which a file of the tests holds, but in the sequences that the file names with the reason for which lumeki answers otherwise

### Requirement: The flags of a mail with multiple read its cleaned value

`typeMismatch` and `patternMismatch` of an email with `multiple` SHALL try each address of the value as `value` gives it, so that a line break that a test set inside an address is in none of them.

#### Scenario: An address that is valid without its line break

- **WHEN** a test sets `value` of `<input type="email" multiple pattern="a@b">` to `a@`, a line feed and `b`, and then to `a`, a line feed and `b`
- **THEN** `typeMismatch` and `patternMismatch` are `false` and `valid` is `true` after the first, and both flags are `true` after the second
