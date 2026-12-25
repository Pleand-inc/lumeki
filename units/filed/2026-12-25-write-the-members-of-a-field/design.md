# Design

## Context

The unit `fill-the-forms-of-a-page` gave a field its members to read, and let a test set `value`, `checked`, `selected` and `selectedIndex`. The unit `keep-the-forms-of-a-changing-page` made the state of a field follow a change of the tree and of an attribute: `src/forms/steps-of-a-change.ts` holds the step of each attribute, and `src/page-of-linked-nodes.ts` calls it for each change.

Facts that were found on 2026-12-25, with scripts that are not part of the repository.

- Of the members of a field, of an option, of a group of options, of a form and of the lists of a form that a Chromium 160 has, lumeki reads 41 and throws at a set of them. 39 are those of this unit. The two others are `value` of a field of files, which the spec `forms` refuses but for the empty text, and `length` of the `options` of a `select`.
- `rows` of a `textarea`, `size` of a `select` and `reset()` of a form throw the error of a part that lumeki does not hold.
- A Chromium 160 (the headless shell 160.0.8195.19) was asked 256 short sequences of steps on these members, and what it answered after each step was written down. The scenarios of this unit are taken from those answers.
- React 19.3.1, as `react-dom-client.development.js` was read: an `input` gets `name`, `type`, `defaultValue` and `defaultChecked` set, each as a text or as a boolean, a `textarea` gets `defaultValue` as a text, a `select` gets `multiple` as a boolean and `size` as the test wrote it, an option gets `defaultSelected` as `true`, and a form gets `reset()` called.
- A run of the tests of an app with jsdom, in which each use of a member was counted: the forms set `name` 77 times, `defaultChecked` 66, `type` 48, `defaultValue` 19 on an `input` and 48 on a `textarea`, `rows` 14, and called `reset()` 14 times. The code of the app sets `rows` to a number.

## Goals / Non-Goals

Goals:

- Each member of a field that lumeki reads from an attribute or from the text inside can be set, with the answer of a Chromium.
- A form that React draws gets its fields made without an error of a member of a field.

Non-Goals:

- The fields of a form by their names, the changes of the options of a `select` through `length`, `add` and `remove`, the members that lumeki does not read today, events, and the selection of a text.

## The parts

- A setter of a member, in `src/forms/elements/`, checks the kind of the value and sets or removes one attribute, or sets the text inside.
- The change of the attribute goes the way of `setAttribute`, so the steps of `src/forms/steps-of-a-change.ts` write the state.
- `reset()` calls one step of `src/forms/` that puts the fields of a form back.

## Decisions

### A setter changes the attribute, and the steps of a change write the state

- A setter of a member sets or removes its attribute through the page, on the path that `setAttribute` and `removeAttribute` take. It writes no state by itself.
- Reason: the state after a changed attribute is held against a Chromium in 6,000 sequences, and a setter that takes that path gets those answers. A second path would have to be held against it again.
- Rejected: writing the state in the setter. `defaultChecked` of a radio button would then need the rules of its group a second time.

### `value` of a field without a text of its own is its attribute

- Setting `value` of an `input` of the types hidden, submit, image, reset, button, checkbox and radio sets the attribute `value`, and the field stays one that nothing wrote.
- Reason: a Chromium does so, and a field that later becomes a field of text follows its attribute, as the sequences that were asked show.

### The text inside is set as `textContent` is

- `defaultValue` of a `textarea` and `text` of an option call what setting `textContent` calls, unless the element holds the given text, which is not empty, as its one child. Then they change nothing.
- Reason: a Chromium takes out the children and puts in one text, as `textContent` does in the spec `changing`, and it keeps the one text that already holds the given text, which the spec `changing` has `textContent` replace, as jsdom does.

### A value of another kind is still refused

- Each new setter takes the kind that its type names and throws a `TypeError` for another, as `value` and `checked` do. `rows` and `size` take a number.
- Reason: a wrong kind at a member of a field is a mistake of a test, which the spec `forms` already says of `value`, and a member that turned `null` into the text `null` would hide it. React gives a text or a boolean of its own making to each of these but `size` and `name`.
- Cost: React hands `size` of a `select` and, in one of its two paths, `name` on as the test wrote them. `size="5"` and `name={5}` in a test throw here and not in a browser.
- Rejected: taking a value as a browser does for the new members alone. Two rules for the members of one field.

### A number that is set is cut as a browser cuts it

- `rows` and `size` take a number as an integer of 32 bits without a sign and write the default in place of one that has no place.
- Reason: the code of an app computes `rows`, and a number that it computes wrongly, such as 0, gets the answer of a browser and not an error that a browser does not throw.

### `reset()` gives the fields the state of a parsed page

- `reset()` runs, on the fields of the form, the code that gives the fields of a page their state when the page becomes nodes, and marks each as written by no test. A radio button that this code leaves unchecked beside a later one with `checked` counts as unchecked by another, as on a page.
- Reason: what a Chromium answered after a reset is, in each sequence that was asked, the state that a page with that tree and those attributes has when it is read, and the attributes write the fields again afterwards, but for such a radio button, whose attribute writes nothing on a page either. One code for both cannot drift apart.
- Rejected: a step of its own for each kind of field. It would say a second time which radio button of a group and which option of a `select` a page has chosen.

### `reset()` sends no event

- `reset()` puts the fields back, sends nothing and runs no handler, also not one of the attribute `onreset`.
- Reason: a test cannot listen yet, since `addEventListener` throws, and lumeki runs no script of a page. The unit of events adds the event `reset`, which a listener can stop, and the click on a button of the type reset.

### The sequences get the steps of this unit, in a file of their own

- The generator of `test/random-steps.ts` gets the sets of `name`, `type`, `defaultValue`, `defaultChecked`, `disabled` and `multiple` of a field, of `size` of a `select` and of `defaultSelected`, `disabled`, `value` and `text` of an option, and `reset()`. 3,000 sequences with them are asked of a Chromium with `pnpm run chromium:ask`, and their answers stand in a second file of `test/`.
- Reason: the sentences of this unit hold for every order of steps, and a scenario holds one. The sequences of the unit before found three sentences that failed where no scenario looked.
- Reason for the second file: the 6,000 sequences of the unit before and their answers stay as they are, so a change of their answers is seen as one.

### The fields of a form by their names are a unit of their own

- `namedItem`, a name read from a form or from its `elements`, and the names of a form after a change are left to the unit after this one.
- Reason: a name gives one field or a live list of several, which is a kind of list that lumeki does not have, and the form refuses its names today from the moment at which a test first reached it. Neither is a member that writes.

### The types let a test set what this unit holds

- The scenario "A test that fills a form and sends it" of "The types hold what is there" sets `name` among what the types let through, and `form` of the input as what they refuse.
- Reason: the main spec had TypeScript refuse `input.name = "a"`, and the sentence of that requirement lets a test set what the spec `forms` lets it set. `form` stays a member that is read alone.
- For TypeScript, `type` of an `input` and of a `button`, and `method` and `enctype` of a form, read as `string` and no more as the words that they can give. A setter that takes any text gives its type to the getter, unless the getter names a return type, which the code of this repository does not write. The types of a browser give `string` for `type` of an `input`, for `method` and for `enctype`.

### What the sequences found outside this unit

- One of the 3,000 sequences differs from the Chromium, and the file of the answers names it with its reason: an input with `multiple` and a line break in its attribute `value` becomes an email, and the Chromium takes the break out where lumeki keeps it. The sentence is "A value that is cleaned" of the main spec, which this unit does not modify. For `a@\nb` the Chromium 160 gives `a@b`. A unit of its own follows the Chromium there.
- For `size="4294967298"` of a `select` the Chromium counts no line when it chooses an option, and lumeki, read from its code, counts many. The delta holds the number that `size` reads, and not what a select with such an attribute chooses. Left as it is.

## The questions of the levels

- Code, the responsibility of a module: a setter checks a kind and names one attribute. The rule of what follows stays in the step of that attribute.
- Code, values from outside: the value that a test sets. A value of another kind throws a `TypeError` that names the member, before anything changes. The file of the answers is read by the test through a schema.
- Code, the combined path: each scenario sets the member of a node of a page, and reads the state through the members of the fields, so the setter, the page and the step run together.
- Architecture, who owns the data: the attribute is the source of what these members give, and the page of linked nodes owns the state of its fields. A setter owns nothing.
- Architecture, what is compatible: a test that expected one of these members to throw gets an answer. Each other answer of a page stays.
- Architecture, partial failure: a setter that throws for a kind has changed nothing. A set that `setAttribute` refuses is refused before the attribute changes.

## Risks / Trade-offs

- The answers are those of one version of one browser.
- The sequences read what their generator reads. `rows`, `required`, `readOnly`, `noValidate`, `method` and `enctype` change no state that the sequences read, and are held by their scenarios alone. So are `defaultValue` of a `textarea`, which the sequences reach through the texts that they put in, and `value` of a field without a text of its own.
- A test with a value of another kind, such as `size="5"`, fails with lumeki and passes in a browser.

## Scenario review

Searched 9 requirements with 43 scenarios. The run returned 61 clauses, 15 of them not shown or shown in part, and 4 behaviors. Each answer of a browser that the table names was asked of the Chromium 160.

A second run, after the build, searched "The types hold what is there" of `missing-parts`, which the build brought into the delta, with 8 scenarios. It returned 12 clauses, 1 of them shown in part, and 1 behavior.

Ended: 2026-12-25T11:47:17Z

Ended: 2026-12-25T12:40:16Z

Cut:

- Split: what `rows` and `size` do is two requirements, one for a read and one for a set.
- Taken out: a scenario "The default choice of a radio button of a group" under "A member that gives an attribute writes it", which joined the setter with the rule of a group that does not change with the setter.
- Written: "An option that is disabled lets its select choose anew" and "Multiple of an email that is set cleans its value", for the two setters whose attribute has a step and that had no scenario.
- Reworded: "The attributes write again after a reset" no longer rests on the scenario before it, and names a box and an option.
- Reworded under the modified requirement "A field without a text of its own gives its attribute": "Setting it" gives the attribute that is written, under its name.
- Reworded under the modified requirement "A change that is not held throws": "A member of a field that stands in an attribute" says that none throws, under its name, and "The count of the options of a select" is written for `length`.
- Written, after the build: the delta of `missing-parts` modifies "The types hold what is there" too. Its scenario "A test that fills a form and sends it" sets `name` among what the types let through, and `form` of the input as what they refuse. The main spec had TypeScript refuse `input.name = "a"`, which this unit lets a test set. Each other scenario of the requirement is kept under its name.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| "SHALL write no state of the field", for six of the seven types and for `checked` of a box | | "Setting it" reads `checked`, and "A value that was set goes with the field into a field of text" names each type |
| "`null` among them", for `checked`, `selected` and `selectedIndex` | | "Null for a choice, an option and a place" |
| "leave the state and the HTML of the page as they were", after a member that writes was refused | | "A member that writes, given a value of another kind" reads the state, and "Null for a choice, an option and a place" the HTML |
| "also to the empty text", for `type`, `method` and `enctype` | | "A word that the member does not know" |
| "`defaultValue` of an `input` of any type", for the empty text, a text that the type cleans and each other type | | "A default value that is empty, and one that the type cleans", "The default value of an input that is no field of text" |
| "`defaultChecked` of an `input` of any type", for what is no checkbox | | "The default choice of an input that is no checkbox" |
| "also over another text that it has", for `required`, `readOnly` and `noValidate` | | "A boolean over an attribute with another text" |
| "remove it for `false`", for the attributes `checked` and `selected` | | "A boolean sets and removes the attribute", "The default of an option" |
| "or nothing for the empty text", for `text` of an option | | "The empty text of an option" |
| "also when the element holds that text already" | The Chromium keeps the one text that holds the given text, so the sentence now says that such a child stays | "A text that the element holds already" |
| "Setting `size` SHALL let the `select` choose anew", shown under another requirement | | "A size that is set lets the select choose anew", moved to its requirement |
| "leave each field … of no form as it was" | | "Whose fields a form resets" |
| "the sets of the members that this spec lets a test write", which the scenario named in part | | The requirement names each set, and the sequences that the file names |
| "The count of the options of a `select` is one", for `length` of the `select` | | "The count of the options of a select" |
| Behavior: `rows` or `size` that is set to an infinite number throws, or writes 2147483647 | The proposal: "The answers are those of a Chromium 160". The requirement now: "0 for `NaN` and for an infinite number" | "A number that is set and has no place" |
| Behavior: after a reset, the attribute `checked` checks a radio button that the reset left unchecked beside a later one | The same sentence of the proposal. The requirement now: such a radio button "SHALL count as unchecked by another, as on a page" | "A radio button that the reset left unchecked beside a later one" |
| Behavior: `reset()` runs the handler that the attribute `onreset` names | The proposal: "`reset()` sends no event". The requirement now: "SHALL send no event and run no handler" | "A form that names a handler" |
| Types, second run: the members that the types let a test set, shown for seven of them | | "A test that sets each member that is held" sets each on each kind of element, calls `reset()` and sets `innerHTML` |
| Types, second run, behavior: the type of a set takes a wider kind than the member, so that `size = "5"` is reported by no check and throws when the test runs | The proposal: "A member takes the kind of value that its type names". The requirement now: "they SHALL take no value for which the set throws a `TypeError`" | "A test that sets a value of another kind" |

Asked:

- none

Dropped:

- The clause "`defaultValue` of an `input` that is no field of text … whatever its type", for the types month, week, time, datetime-local, range and color: the scenario "Each type that is not held" of the spec `forms` reads it for each.
- The behavior that an assignment to a place of a `select`, such as `select[2] = option`, throws nothing and changes nothing: the proposal names it as what this unit does not hold, with the read of a place, which gives `undefined` today.

Not searched: the 8 scenarios that the sorting wrote, the scenarios that it reworded, the names "A reset of a select without multiple" and "A reset of a select with multiple", which it gave two scenarios whose names a scenario of the spec `forms` has, and each sentence of the column in the middle.

## How it is tested

- Each scenario of the deltas has a test. The answer of each was asked of the Chromium 160 before it was written, or is asked when the test is written, with the script of the repository.
- The sequences run in the scenario "The fields of a page after many changes with the members that write".
- The tests that exist stay and pass, but those of the scenarios "Setting it" and "A member of a field that stands in an attribute", whose answers change.
