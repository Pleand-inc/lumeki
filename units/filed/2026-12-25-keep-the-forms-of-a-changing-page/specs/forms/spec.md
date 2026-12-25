## MODIFIED Requirements

### Requirement: A field of text has the value of a browser

`value` of a `textarea`, and of an `input` of the types text, search, tel, url, email, password, number and date, without a type or with one that the HTML Standard does not know, SHALL be the default value until a test sets it, and from then on the value that was set. A change of the type of an `input` SHALL change both as the requirements "A type without a text of its own takes the value into the attribute" and "A change of the type cleans the value" say. The default value is the attribute `value` of an `input`, or the empty text without it, and the texts that are children of a `textarea`, and `defaultValue` SHALL give it as it stands. Each value, the default one included, SHALL be cleaned as the Standard says for the type: without its line breaks for text, search, tel and password, without them and without the ASCII whitespace at both ends for url and email, with each address of an email with `multiple` without the ASCII whitespace at both ends, which leaves a line break inside an address, as the empty text for a number that is no valid floating-point number and for a date that is no valid date, and with one line feed for each line break of a `textarea`.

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

#### Scenario: An element inside a textarea

- **WHEN** a test appends to a `textarea` with the text `one` a `div` that holds the text `inside`, and then a text ` two`
- **THEN** `value` and `defaultValue` of the `textarea` are `one` after the first and `one two` after the second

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

## ADDED Requirements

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
