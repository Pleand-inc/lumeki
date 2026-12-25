# Proposal

## Why

A test that changes a page with fields gets answers that a browser does not give. lumeki works out which radio button is checked and which option is selected from the tree and the attributes at each read, so the choice moves when the page around it changes: a radio button that was unchecked becomes checked when the checked one of its group is taken out, and an option that a test selected stays selected when another one is put in with the attribute `selected`. A browser keeps these as states, which only named steps write.

Measured on 2026-12-25 with 6,000 sequences of up to 12 changes on pages of fields, chosen at random for three seeds, each run with lumeki, with jsdom 31.3.0 and with a Chromium 160: lumeki answered as Chromium in 4,479 sequences, and jsdom in 4,844. Of the 1,521 in which lumeki differs, 784 are about radio buttons, 737 about options and 22 about values, and none about the form of a field. A model of the steps of the HTML Standard of 21 December 2026 answered as Chromium in 5,807.

A library that draws a form changes the page in this way. React 19.3.1, as its code was read on that day, makes a radio button, sets `checked` and the attribute `checked`, then the name, and puts it into the form: of two that it makes so, lumeki has the first checked and Chromium the second.

## What Changes

- **A choice is a state.** Whether an `input` is checked stays through a change of the page. A radio button that is not checked stays so when the checked one leaves its group.
- **A checked radio button that comes into a group unchecks the others**: when it is put into a document or into a form, when its name changes, when its form changes, and when a field of another type becomes a radio button.
- **The attribute `checked` writes a field that nothing wrote**, and a radio button then unchecks the others of its group, wherever it stands among them.
- **Whether an option is selected is a state.** A `select` chooses anew only when its options change, when one of them or a group of them is disabled or enabled, and when `multiple` or `size` changes. An option that is taken out keeps its state.
- **The attribute `selected` writes an option that no test wrote**, also beside one that a test selected.
- **The options of a `select` are those that a browser counts**: an option in an `option`, a `datalist`, an `hr` or a group inside a group is none of them.
- **The value of a field goes through a change of its type.** A type without a text of its own takes the value into the attribute, a field of text takes it back from there, and each change cleans the value for the new type, so that what a number threw away does not come back as a text.
- **The text of a `textarea` is the text of its children**, and not that of an element inside it.
- What a page that `parse` gave answers before a test changes it stays as it is.

What this does not do:

- It adds no member. Setting `defaultValue`, `defaultChecked`, `defaultSelected`, `name`, `type`, `multiple`, `size` and `rows` of a field, `value` of a field without a text of its own, `reset()` and `requestSubmit()` of a form, `namedItem` of its fields and `cloneNode` still throw or are missing as today. A test changes a field through `setAttribute`. A unit after this one adds the members.
- It does not hold what the value of a field becomes when the field leaves a month, a week, a time, a local date and time, a range or a color, the types whose `value` throws today: that change of the type throws.
- It does not let a form follow the names of its fields after a test first reached it, as the spec `changing` says.
- It does not tie a field to a form to which only the parser of a browser ties it, as the spec `forms` says.
- It does not answer as Chromium where the file of the sequences names a reason, such as an option that the parser of Chromium reads otherwise.
- A test that passed with jsdom where jsdom answers otherwise than Chromium gets the answer of Chromium. In the sequences that were measured, jsdom differs from Chromium in 353 about radio buttons and in 223 about options.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `forms`: the requirements on the value of a field of text, on a choice and on an option say that each is a state and which changes write it. Eleven requirements are added, on a change of the type, on `multiple` of an email, on a field that leaves a type that is not held, on the attributes `checked` and `selected`, on a radio button that comes into a group, on what a choice keeps, on a `select` that chooses anew, and on which options a `select` has.
- `changing`: the requirement "Reading follows the tree as it stands" no longer says that the state of a field is read anew from the tree. Its scenario on a radio button that is put in before a checked one gives the answer of a browser, and a scenario holds the sequences against the answers of a Chromium.

## Impact

- `src/forms/`: the state of a field holds whether something wrote it, and the steps that write it at a change.
- `src/page-of-linked-nodes.ts` and `src/nodes/`: a change of the tree or of an attribute calls those steps.
- `test/`: the generator of the sequences, and a file with the answers that a Chromium gave for them. No test starts a browser.
- A page that no test changed is read from the table as today.
- `README.md` says that the fields of a changed page answer as a browser.
- A test that expected the old answer of lumeki on a changed page gets the new one.
