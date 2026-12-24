# Design

## Context

- What the Standard says of forms was read on 2026-12-24 in the HTML Standard, the DOM Standard, the URL Standard and the tests of the web platform, and where jsdom 31.3.0 answers otherwise was found by runs on that day.
- What a test needs was read on 2026-12-25 in the test helpers and the screens of one web app, as the proposal lists it.
- The levels of design that the unit touches are the code and the architecture. It has no screen.

## Goals / Non-Goals

Goals:

- A test that fills in and sends the forms of a served page gets from lumeki what it gets from a browser.
- A part of a form that lumeki does not hold throws and names itself, as each other part does.

Non-Goals:

- Events, a sending, a move to another page, files.
- A change of the tree of a document.
- The types of field that the proposal leaves out.

## The parts

```text
Page (the rows of the tree, unchanged)
  ▲                       ▲
  │ attributes, texts     │ which fields a form owns
  │                       │
State of the fields ◀── classes of the fields ──▶ Validity, FormData
(what a test set)       HTMLInputElement, HTMLSelectElement …
```

| Part | What it does |
| --- | --- |
| The state of the fields | For one page: the value that a test set for a field of text, whether a choice is checked, and which options are selected, each by the row of its element. A field that no test touched has no entry, and answers from its attributes |
| The classes of the fields | `HTMLFormElement`, `HTMLInputElement`, `HTMLTextAreaElement`, `HTMLSelectElement`, `HTMLOptionElement`, `HTMLOptGroupElement`, `HTMLButtonElement`, `HTMLFieldSetElement`, `HTMLOutputElement` and `HTMLObjectElement`, written by hand with the members that the specs name, and given to the table that makes the class of each tag |
| The values | One function for each way in which the Standard cleans a value, and the readers of a number and of a date |
| The owners | The form of a field, and the fields of a form |
| The validity | The flags of a field, from its state and its attributes |
| `FormData` | The entries of a form, over the `FormData` of the runtime |
| The selectors | `:checked`, `:disabled`, `:enabled`, `:required` and `:optional`, which ask the same functions as the members |

## Decisions

### The state of a field stands beside the tree

- The rows of a page stay as the parser wrote them. A page keeps what a test set in tables of its own, by the row of the field.
- Reason: the Standard keeps the value, the checkedness and the selectedness apart from the attributes, so that `innerHTML` does not show them. A document that does not change keeps what the first unit decided: the rows are read without a copy, and the lists of a node need not follow a change.
- Rejected: writing the state into the attributes. A browser does not, and a test that reads the HTML after filling a form would see another page than a person does.
- Cost: a member that a browser writes into an attribute cannot be set: `disabled`, `required`, `name`, and `value` of a hidden field, of a button, of a checkbox and of a radio button. They throw as each change of the document does.

### No event is fired

- `click()` is held where its whole effect is a state that lumeki holds: a checkbox and a radio button. Of each other element it throws.
- Reason: lumeki holds no listener, so an event would reach nobody, and what a click does beyond the state is a sending or a move to another page, which a test does with `fetch`. A `click()` that did nothing would let a test pass that believes it pressed a button.
- Rejected: `submit()` and `requestSubmit()` that call back into the test. The helper that was read builds the request itself from `method`, `enctype` and the `FormData`.

### FormData is a class over the one of the runtime

- `new FormData(form, button)` reads as in a browser, and what it gives is a `FormData` of Node.js, which `fetch` and `Request` take. Tried with Node.js 26.15.1: a class that extends `FormData` and fills itself in its constructor was sent as `multipart/form-data` with its entries.
- Reason: the `FormData` of Node.js throws for a form that is given to it, and a function with a name of our own would be one more word beside those of the DOM.
- Cost: a file that imports it hides the `FormData` of the runtime. It can be used in its place, since without a form it is that class.

### The classes of the fields are exports, and no other class of an element is

- A test narrows what a selector found with `instanceof`. The first unit lets no test name a type for what a selector finds, so this is the way to the members of a field.
- The classes with members of their own are written by hand, with their types. Each other tag keeps the class that is made from the names of `lib.dom.d.ts`, which has no member of its own to offer.
- `HTMLTemplateElement`, which holds `content` since the first unit, becomes an export by the same rule.
- Rejected: an export for each of the interfaces of the DOM. Those classes are made when a tag is first met, and a test gains nothing from one that adds no member.

### Six types of field are not held

- month, week, time, datetime-local, range and color each bring a way to read and to clean a value, and a range and a step of their own. The app that was read uses none of them.
- They throw an error that names the type, at `value`, at the validity and at the `FormData` of their form, so that a test that meets one says so.
- Rejected: giving their attribute as the value. A browser cleans it, so a test would compare with a value that no browser holds.

### `tooLong`, `tooShort`, `badInput` and `customError` are never set

- The Standard sets the first two only for a value that the user edited, and a test sets a value as a script does. `badInput` needs what a user typed and the field could not take. jsdom answers the same.
- `setCustomValidity` would be one more state. No test that was read uses it, and it stays a part that is not held.

### The form of a field goes by the tree and the attribute `form`

- The parser ties a field to a form in one more case: a form that stands right inside a `table` is empty, and the fields after it belong to it. scraper does not hand that tie on.
- Such a field has no form here. jsdom gives none either (run), and Chromium 158 gives that form (run).

### A form gives no field under its name or its place

- A browser gives each field of a form as a member of the form and of its `elements`, under its `name` and its `id`, also in place of a member that the form has, and as a member of the form under its place. Here those names and places throw as parts that are not held. The list of the `elements` gives the fields under their places, as each list does.
- Reason: the spec `missing-parts` has each member that a browser gives and lumeki does not hold throw, so that a test does not go on with `undefined`. A test finds a field with a selector.
- How: the document does not change, so the names and the count of the fields of a form are known when its node is made. The node of the form and the list of its `elements` get a prototype between them and their class, which holds a getter that throws for each name, and for a form for each place. Two forms, or two lists, with the same names and places share that prototype, so that `assert.deepEqual` of Node.js, which compares the prototypes, still finds two such forms equal.
- Rejected: those getters as properties of the node and of the list themselves. Vitest reads each property that a value holds itself, enumerable or not, when it copies a value to print it, and the failure of an assertion on a form then showed the error of the getter in place of the form (run).
- Rejected: a `Proxy` around each form. It would stand between each member of a form and its class.
- Rejected: giving the field. One name can stand for a field or for a list of them, and `method` of a form would be a field for one page and a text for another.
- Cost: one prototype for each set of names and places that a process meets, kept for as long as the process runs.

### A number of an attribute is read as the Standard reads it

- `min`, `max` and `step` of a number, and the attribute `value` as the base of the steps, count as the number that they start with: after ASCII whitespace, with a `+` or a `-`, with a point that no digit follows, and with whatever stands after the number. The Standard reads them with its rules for parsing floating-point number values, which take the start of a text (read on 2026-12-25). `min` and `max` of a date count only as a whole valid date.
- The value of a field of the type number is another matter: it is the empty text unless the whole of it is a valid floating-point number.
- Found by the comparison with jsdom over random forms: the first code took a `min` only as a whole valid number.
- Not run: what Chromium answers for a `min` with letters after the number.

### The addresses of an email with `multiple` keep a line break inside

- The Standard cleans the value of an email without `multiple` of its line breaks and of the ASCII whitespace at its ends, and with `multiple` it only takes that whitespace from the ends of each address. A line break inside an address stays, and the address then fails as no address.
- The sentence of the Standard was read on 2026-12-25 through a summary that a tool made of the page, and not word for word. jsdom answers the same for a value that a test sets (run).
- Not run: what Chromium answers.

### A value of another kind is refused

- Setting `value`, `checked`, `selected` or `selectedIndex` to a value of another kind than its type names throws a `TypeError` that names the member, `null` among them.
- Reason: a browser turns such a value into one of the kind, by a rule of its own for each member: `null` is the empty text for `value` of an `input` and of a `textarea` and the text `null` for that of a `select`, which jsdom 31.3.0 gave in a run. Taken as it comes, `null` went on into the entries of a form as the text `null`, where a browser sends the empty text. A test in TypeScript cannot write such a value, and one that does it by another way learns of it at the member.
- Rejected: turning the value as a browser does. Each member would hold its rule by hand, for values that the types refuse.
- Rejected: taking the value as it comes. A `FormData` would hold the text `null`.

### No address is resolved

- `href` of a link and `action` of a form stay parts that are not held, and `parse` takes no address.
- Reason: a test that goes through an app knows the address of the page, and `new URL(attribute, address)` is one line. An address of the document would bring `<base>`, `document.URL` and each member that gives a URL.

### Where jsdom and the Standard differ, the Standard holds

| What | jsdom 31.3.0 (run) | lumeki |
| --- | --- | --- |
| A selected option that is disabled | is sent | is left out |
| A hidden field named `_charset_` | keeps its value | gives `UTF-8` |
| A `button` with `command` and no `type` | submits | is no submit button |
| `:disabled` for an option in a disabled `select` | does not match | matches |
| `readonly` on a checkbox | is checked for validity | is not |
| `value` of a `select` set to a value that two of its options have | selects both | selects the first |
| The default value of an email whose `value` stands before `multiple` in the tag | is cleaned as without `multiple` | is cleaned as with it |

- The tests compare with jsdom where the two agree, and name each of these cases with what the Standard says.
- The last two rows were found by the comparison over random forms, which leaves them out: its options have values of their own, and it writes `multiple` before `value`.

### Where Chromium and the Standard differ, the Standard holds

The expected values of the scenarios of `forms` and of the new requirement of `finding` were run in Chromium 158 on 2026-12-25, but for the errors that lumeki throws for what it does not hold and for the form of a field inside a `table`. Three answers differed, and the two sentences of the Standard were read on that day.

| What | Chromium 158 (run) | The Standard | lumeki |
| --- | --- | --- | --- |
| `willValidate` of an `input` of the type image | `false` | names no bar for that type (read) | `true` |
| A field inside a `datalist` | gives an entry to the `FormData` | is left out (read) | is left out |
| A field with an empty `dirname` | gives an entry with an empty name | gives one only for a `dirname` that is not empty (read) | gives none |

- Not run: what jsdom answers in these three cases.
- Not run in Chromium: what the building of the unit added to the scenarios after that day, which is a `min`, a `max` and a `step` with characters around the number, a line break inside an address of an email with `multiple`, a field before its form in the `elements`, the places of a form, an empty number and an empty date with a `min` or a `step`, and a `pattern` of an email with `multiple`.

## The questions of the levels

| Question | Answer |
| --- | --- |
| What does each side own? | The page owns the tree. The state of the fields owns what a test set. The classes own no state: each member asks the page and the state. Rust is not touched |
| What is taken from outside, and what happens on a value that fails? | The values that a test sets. The types take a text for `value`, a boolean for `checked` and `selected` and a number for `selectedIndex`. A value of another kind throws a `TypeError` that names the member, and so does a form or a submitter that is none |
| How far does a failure reach? | One member. A field of a type that is not held fails its own members and the two of its form that need its value |
| What is compatible? | Nothing is released. Of what the first unit gave, `value` of a field and the selectors `:checked`, `:disabled`, `:enabled`, `:required` and `:optional` stop throwing |

## Risks / Trade-offs

- [The unit is large: 21 requirements in `forms`] → Each stands for itself and is tested for itself. The value, the choices and the owners come first, since the validity and the `FormData` read them.
- [The rules of a number, of a date and of a mail address are written by hand] → Each has the cases of the Standard in its tests, and a comparison with jsdom over random values.
- [jsdom is the measure of most answers and is wrong in the places of the table above, and maybe in more] → A difference that a test finds is settled by the Standard, and the test names it.
- [A test that sets `value` of a hidden field gets an error] → It names the member. A later unit that changes the tree can hold it.
- [A getter that throws is read by a tool that prints or compares a node, as Vitest does when it copies a value] → The getters stand on a prototype, which Vitest and `assert.deepEqual` do not read, and a test prints and compares a form with named fields and the list of its `elements` with Vitest and with Node.js.
- [The prototypes of the forms are kept for the whole process] → One for each set of names and places, which a suite of tests meets a bounded number of.

## How it is tested

- Each scenario has a test of its name, as before.
- The values, the choices, the validity and the entries of random forms are compared with jsdom, but for the cases of the table of differences.
- The types are checked over files that a test writes, as before, with the new exports.

## Scenario review

One run searched the 24 requirements and 63 scenarios of the three delta specs, and returned 146 clauses, 59 clauses not shown in whole or in part, and 13 behaviors.

A second run searched "A field without a text of its own gives its attribute" alone, whose sentence on a field of files changed after the first run, when a run in Chromium showed that setting the empty text does nothing. It returned 10 clauses, 3 clauses shown in part and 1 behavior.

A third run searched "A form tells its fields" alone, whose sentence lost `item()` while the unit was built: the list of `children` holds none. It returned 6 clauses, 1 clause shown in part and 1 behavior.

A fourth run searched "A field of text has the value of a browser" and "A field tells what is wrong with its value", whose sentences on the addresses of an email with `multiple` and on a `min`, a `max` and a `step` of a number changed when the comparison with jsdom differed from them. It returned 46 clauses, 7 clauses not shown in whole or in part, and 3 behaviors. The third and the fourth run were sorted together, and the last line `Ended:` is the end of both.

Ended: 2026-12-24T15:21:28Z

Ended: 2026-12-24T15:22:15Z

Ended: 2026-12-24T20:51:32Z

Cut:

- Written: every requirement and every scenario of the spec `forms` and the requirement "A selector finds by the state of a field" of `finding`, since they are new.
- Split before the search: "A choice is checked as in a browser" held the state of a choice and `click()`. `click()` became "A click changes a choice and nothing else", because it also says what a click of another element does.
- Split before the search: "An option is selected as in a browser" held which options are selected, the members of a `select` and the value of an option. The last two became "A select gives its options and its value" and "An option gives its value".
- Split before the search: "A field tells its form" held `form` and `elements`. `elements` and `length` became "A form tells its fields", with a scenario for a form without fields.
- Split before the search: "A field gives what its attributes say" held the members that give an attribute as it stands, `type`, and `method` with `enctype`. The last two became "A field tells its type" and "A form tells how it sends".
- Split before the search: the requirement on validity held the flags, `willValidate` and `checkValidity()`. They became "A field tells what is wrong with its value", "A field tells whether a browser checks it", with a scenario for the fields that are checked, and "A field and a form tell whether a browser would send", with a scenario for one field.
- Split before the search: "A form gives what it sends" held the entries, the submitter that is refused, the fields whose entries are not held, and the class. They became "A form gives what it sends", "A button that cannot send a form is refused", a sentence and a scenario of "A field that is not held throws", which was "A type of field that is not held throws", and "FormData is the one of the runtime".
- Written: in `missing-parts`, the scenarios "A member of a field that stands in an attribute", "A test that asks for the class of an element" and "The class of each kind of element with members of its own", for the sentences that the unit adds to two requirements.
- Reworded: in `missing-parts`, "A member of one kind of element" reads `href` of a link in place of `value` of a field, and "States, languages and pseudo-elements" asks for `:valid`, `:read-only`, `:invalid` and `:default` in place of `:checked`, `:disabled` and `:enabled`, since the unit holds what they named.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| The default value, for search, tel, url, email, password, number and date | | "The value that the page gives" names each type |
| The value that was set, for search, tel and password | | "A value that a test sets" names each type |
| `defaultValue` of a `textarea` and of an `input` without the attribute | | "The value that the page gives" |
| Without line breaks, for search, tel and password | | "A value that is cleaned" |
| A url and an email without their line breaks | | "A value that is cleaned" |
| A default value that is cleaned | "Each value, the default one included, SHALL be cleaned" | "A default value that is cleaned" |
| Setting `value` of submit, image, reset, button and radio throws | | "Setting it" names each |
| Behavior: `defaultValue` of a hidden field, a checkbox or a submit button throws or is empty | None: `missing-parts` allowed the throw. The unit holds the member, since one getter gives it for an `input` of every type: "`defaultValue` of an `input` that is no field of text SHALL be the attribute `value`" | "With the attribute and without it", "Each type that is not held" |
| `value` of a checkbox with an empty attribute (second run) | | "With the attribute and without it" reads `value=""` |
| `defaultValue` of the six types without the attribute (second run) | | "Each type that is not held" |
| Behavior: setting `defaultValue` of a hidden field does nothing (second run) | `missing-parts`: "A member of a field that a browser writes into an attribute is one" | "A member of a field that stands in an attribute" |
| Setting `value` of a type that is not held | | "Each type that is not held" reads and sets |
| A form that holds one of the six types alone | | "Each type that is not held" has one form for each |
| Behavior: an empty `dirname` gives an entry or an error | "A `dirname` that is empty gives no entry and no error", and the proposal names a `dirname` that is not empty | "Fields whose entries are not held" |
| `checked` of an `input` that is no choice | | "The boxes that the page gives" |
| Radio buttons outside every form | | "Radio buttons outside every form" |
| Behavior: a radio button that is unchecked again checks the one before | "which stays unchecked when the first is unchecked again" | "A radio button that is unchecked again" |
| A disabled radio button that is clicked | | "A choice that is disabled" |
| `click()` of a `label`, a `select`, an `option` and the other types of `input` | | "A click on something else" |
| An option outside a `select` | | "An option outside a select" |
| `defaultSelected` that is `true` | | "Several options that the page selects" |
| A test that selects an option before the one of the page | | "An option that a test selects" |
| A `select` with a `size` above 1 and a selected option | | "Several options that the page selects", "An option that a test selects" |
| A `size` of 1, of 0 and of no number | | "A select in which the page selects nothing" |
| Behavior: two options stay selected in a `select` with `size="3"` and without `multiple` | "In a `select` without `multiple` at most one option is selected" | "Several options that the page selects", "An option that a test selects" |
| Behavior: after a test unselected an option, the one of the page is selected again | "with none selected, also after a test unselected one, the first option that is not disabled is" | "An option that a test unselects" |
| Setting `value` and `selectedIndex` where several are selected | | "A value and a place that a test sets where several are selected" |
| Behavior: `value` of an option loses a no-break space | "the ASCII whitespace at both ends stripped" | "The value of an option" |
| Two elements with one id, and each kind of field | | "The form that a field names", "The form around a field" |
| The nearest form, for each kind of field | | "The form around a field" |
| A field inside a form that names another form | | "The fields of a form" |
| `elements` as a list like that of `children` | "`length`, the places from 0 and the elements one after another" | "The fields of a form" |
| Behavior: `form.mail` is `undefined` | `missing-parts`: a member that a browser gives and lumeki does not hold throws. The requirement "A field is not given by its name" | "The names of the fields of a form", "A form without a field of that name" |
| `text` for a type that the Standard does not know | | "The type of an input" |
| The attributes `submit` and `button` of a `button`, and `commandfor` | | "The type of a button" |
| `validity` of a `button`, `badInput` and `customError` | | "Flags that are never set" |
| `valueMissing` for each type of a field of text | | "A required field of text without a value" |
| A `select` with no option selected | | "A required choice without a value" |
| An empty option that is not the first, and a first option with a value | | "A select whose selected option is no placeholder" |
| A pattern for search, url, tel, email and password, and one that the flag `v` alone reads | | "A pattern" |
| A date without `min` and `value`, a step that is a fraction, a missing step, one of zero or below | | "A number off its step", "A date off its step" |
| Behavior: a required field that is disabled or `readonly` misses its value | "and is neither disabled nor `readonly`" | "A required field that nobody can fill" |
| Behavior: a `min` that is no number sets a flag | "A `min` or a `max` that is no number or no date is passed over" | "A number and a date outside their range", "A number off its step" |
| A disabled `select`, `textarea` and `button` | | "Fields that a browser does not check" |
| A checkbox, a radio button, a field of files and an image | | "Fields that a browser checks" |
| `checkValidity()` of a `textarea`, a `select` and a `button` | | "A field that is wrong and one that is not checked" |
| An `output` and an `object` in `elements` | "that of each `input`, `textarea`, `select` and `button` in its `elements`" | "The fields of a form together" |
| A `fieldset`, an `output` and an `object` with a name | "A `fieldset`, an `output` and an `object` give no entry" | "Fields that are left out" |
| The buttons of the types reset and button | | "Fields that are left out" |
| The empty name and the type of the empty file | | "The fields of each kind" |
| A `form` of another DOM | "a form that is no `form` that `parse` gave" | "What is no form" |
| Behavior: `null` as the submitter throws | "`null` and no second argument are no submitter" | "The fields of each kind" |
| The entries that a test appends | | "What fetch takes" |
| `:checked` for a radio button | | "A choice that a test changed" |
| `:disabled` for a `textarea` and for an option with the attribute | | "What is disabled" |
| A `fieldset` inside the first `legend`, and `:enabled` for a `button`, an `input`, a `fieldset` and an `optgroup` | | "What is enabled" |
| `:required` for range, color, image, reset and button, and `:optional` for a `select` and a `textarea` | | "What is required and what is optional" |
| The lists `elements` and `options` | | "Each member that the types name" |
| A name that no browser has, of a list | | "A name that no browser has" |
| An assignment to a member of a list, and `readOnly`, `multiple`, `type`, `enctype` and `value` of an option | | "A member of a field that stands in an attribute" |
| `querySelectorAll` with a type | | "A test that names a type for what it finds" |
| Behavior: TypeScript reports `mail.value = …` as an assignment to a read-only member | "They SHALL let a test set the members that the spec `forms` lets it set", and the proposal: these members "are read and set" | "A test that fills a form and sends it" |
| Behavior: TypeScript reports the `FormData` as a wrong body | "The `FormData` of the package SHALL be for TypeScript a `FormData` of the runtime", and the proposal: "`fetch` takes it" | "A test that fills a form and sends it" |
| A field before the form that it names, in the order of the document (third run) | | "The fields of a form" has a text field before its form |
| Behavior: `form[0]` of a form with fields is `undefined` (third run) | `missing-parts`: "Reading or calling a member that a browser gives to a node of that kind … and that lumeki does not hold, SHALL throw". "Reading from a form a place that holds a field SHALL throw an error that names the place" | "The places of the fields of a form" |
| A value that a test sets to an `input` without a type (fourth run) | | "A value that a test sets" has `<input value="a">` |
| The default value of text, search, tel, password, email and email with `multiple`, cleaned (fourth run) | | "A default value that is cleaned" names each |
| `valid` with each flag but `valueMissing` (fourth run) | | "A mail address and a URL", "A pattern", "A number and a date outside their range", "A number off its step" and "A date off its step" read `valid` |
| A field without `required` (fourth run) | | "A field that is not required" |
| A `textarea` that is disabled (fourth run) | | "A required field that nobody can fill" |
| Addresses of an email with `multiple` that are all good (fourth run) | | "A mail address and a URL" has `a@b,c@d` |
| A number with a `min` and the attribute `value` (fourth run) | | "A number off its step" has `min="1" value="2" step="2"` |
| Behavior: `value` of a text field that a test sets to `null` is the text `null` (fourth run) | The proposal: "holds the names and values that a browser sends". The requirement "A value of another kind is refused", and the decision of that name | "A value of another kind" |
| Behavior: a `pattern` is tried on the whole value of an email with `multiple` (fourth run) | "as the Standard sets them". "or each address of an email with `multiple`" | "A pattern" has two addresses that the pattern matches one by one |
| Behavior: an empty number with a `min` has `rangeUnderflow` (fourth run) | "as the Standard sets them", and the proposal: "tell whether a browser would send the form". "that is not empty", for the range and for the step | "A number and a date outside their range", "A number off its step" |

Asked:

- none

Dropped:

- "or clicks the field" of "A choice is checked as in a browser": "A choice that a test clicks" shows it.
- "or sets `value` or `selectedIndex` of its `select`" of "An option is selected as in a browser": "A value and a place that a test sets" shows it.
- "The state of a field that the spec `forms` lets a test set is no part of the document": "A value that a test sets" and "A box that a test checks" show it.
- `defaultValue` of the six types with the attribute (second run): "Each type that is not held" shows it.
- The five other clauses of "A form tells its fields" (third run): "The fields of a form" shows each.
- Behavior: a list of `selectedOptions` that a test kept does not follow the state. No sentence of the unit holds `selectedOptions`, so `missing-parts` has it throw. The scenario that read it reads `selected` of the options now.

Not searched: the requirements "A field is not given by its name" and "A value of another kind is refused" with their four scenarios, the 17 other scenarios that the sorting wrote into `forms`, `finding` and `missing-parts`, and each sentence of the column in the middle.
