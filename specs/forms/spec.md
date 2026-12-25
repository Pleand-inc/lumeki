# forms

## Purpose

A test fills in the fields of a page and learns what a browser would send.

## Requirements

### Requirement: A field of text has the value of a browser

`value` of a `textarea`, and of an `input` of the types text, search, tel, url, email, password, number and date, without a type or with one that the HTML Standard does not know, SHALL be the default value until a test sets it, and from then on the value that was set. The default value is the attribute `value` of an `input`, or the empty text without it, and the text inside a `textarea`, and `defaultValue` SHALL give it as it stands. Each value, the default one included, SHALL be cleaned as the Standard says for the type: without its line breaks for text, search, tel and password, without them and without the ASCII whitespace at both ends for url and email, with each address of an email with `multiple` without the ASCII whitespace at both ends, which leaves a line break inside an address, as the empty text for a number that is no valid floating-point number and for a date that is no valid date, and with one line feed for each line break of a `textarea`.

#### Scenario: The value that the page gives

- **WHEN** a page holds an `input` of each of the types text, search, tel, url, email, password, number and date with a value that fits the type, `<input>`, and a `textarea` whose text is a line feed, `b`, a carriage return with a line feed, and `c`
- **THEN** each `input` with the attribute gives it as `value` and as `defaultValue`, the one without gives the empty text for both, and the `textarea` gives `b` and `c` with one line feed between as `value`, and its text as `defaultValue`

#### Scenario: A value that a test sets

- **WHEN** a test sets `value` of an `input` of each of those types with a value, of `<input value="a">`, and of a `textarea` with a text, to another value that fits the type
- **THEN** `value` of each is what was set, `defaultValue` and the attribute or the text are what they were, and the HTML of the page is what it was

#### Scenario: A value that is cleaned

- **WHEN** a test sets a text with a line break in a field of each of the types text, search, tel and password, a URL and a mail address with a line break inside and spaces around them, two addresses with spaces around a comma and then an address with a line break inside in an email with `multiple`, `abc`, ` 1` and `1e3` in a number, `2026-02-30` and `2026-02-28` in a date, and a text with a carriage return, a line feed and both in a `textarea`
- **THEN** the first four hold the text without the break, the URL and the address stand without the break and the spaces, the email with `multiple` holds the two addresses without the spaces and then the address with its break, the number holds the empty text twice and then `1e3`, the date holds the empty text and then `2026-02-28`, and the `textarea` holds three line feeds

#### Scenario: A default value that is cleaned

- **WHEN** a page holds `<input type="number" value="abc">`, `<input type="date" value="x">`, a field of each of the types text, search, tel and password whose attribute has a line feed inside, a url and an email whose attribute has a line feed inside and spaces around, and an email with `multiple` whose attribute holds two addresses with spaces around a comma
- **THEN** `value` of the first two is the empty text, that of the next four has no line feed, that of the url and of the email has neither the line feed nor the spaces, that of the email with `multiple` holds the two addresses without the spaces, and `defaultValue` of each is the attribute

#### Scenario: A type that the Standard does not know

- **WHEN** a page holds `<input type="TEXT" value="a">` and `<input type="whatever" value="b">`
- **THEN** their values are `a` and `b`, and a line break that a test sets is taken out of both

### Requirement: A field without a text of its own gives its attribute

`value` of an `input` of the types hidden, submit, image, reset and button, and of a `button`, SHALL be the attribute `value`, or the empty text without it. `value` of a checkbox and of a radio button SHALL be the attribute, or `on` without it. Setting `value` of one of these SHALL throw as a change of the document does. `defaultValue` of an `input` that is no field of text SHALL be the attribute `value`, or the empty text, whatever its type. `value` of a field of files SHALL be the empty text: setting it to the empty text SHALL do nothing, and setting it to another text SHALL throw a `DOMException` named `InvalidStateError`.

#### Scenario: With the attribute and without it

- **WHEN** `value` and `defaultValue` are read from an `input` of each of the types hidden, submit, image, reset, button, checkbox, radio and file, and `value` from a `button`, once with `value="a"`, once with `value=""` and once without
- **THEN** with `a` each gives `a` but for `value` of the field of files, which is the empty text, with the empty attribute each gives the empty text, and without the attribute `value` of the checkbox and of the radio button is `on` and each other answer the empty text

#### Scenario: Setting it

- **WHEN** a test sets `value` of an `input` of each of the types hidden, submit, image, reset, button, checkbox and radio, and of a `button`
- **THEN** each throws the error of a change of the document, and the HTML of the page is what it was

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

`checked` of an `input` of any type SHALL be whether the attribute `checked` is there until its state changes, and `defaultChecked` SHALL give the attribute. The state of an `input` changes when a test sets `checked` or clicks the field, and, for a radio button, when another radio button of its group is checked: checking a radio button SHALL uncheck each other radio button of its group, which stays unchecked when the first is unchecked again. A group is the radio buttons of the page with the same form, or all with none, and the same name that is not empty. Where the page gives the attribute to several radio buttons of one group, the last of them SHALL be checked.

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

`selected` of an `option` SHALL be whether the attribute `selected` is there until its state changes, and `defaultSelected` SHALL give the attribute. The state of an option changes when a test sets `selected`, when it sets `value` or `selectedIndex` of the `select`, and by these rules of the `select` around it. In a `select` without `multiple` at most one option is selected: of several, the one that the page names last, or the one that a test selected last. In such a `select` with a display size of 1, which is one whose `size` is no number above 1, an option is always selected when one is not disabled: with none selected, also after a test unselected one, the first option that is not disabled is. In a `select` with `multiple` each option is selected as it was set. An option is disabled by its own attribute `disabled` and by that of an `optgroup` around it.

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

A member that a test sets takes the kind of value that its type names: a text for `value`, a boolean for `checked` and `selected`, and a number for `selectedIndex`. A value of another kind, `null` among them, SHALL throw a `TypeError` that names the member, and leave the state as it was. A browser turns such a value into one of the kind.

#### Scenario: A value of another kind

- **WHEN** a test sets `value` of a text field and of a `textarea` to `null` and then to `5`, `value` of a `select` to `null`, `checked` of a checkbox and `selected` of an option to the text `yes`, and `selectedIndex` of a `select` to the text `1`
- **THEN** each throws a `TypeError` that names the member, and `value`, `checked`, `selected` and `selectedIndex` are what they were
