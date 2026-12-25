## MODIFIED Requirements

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

## ADDED Requirements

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
