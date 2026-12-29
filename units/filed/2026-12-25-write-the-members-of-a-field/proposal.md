# Proposal

## Why

A test sets a field through its members, and so does a library that draws a form. lumeki reads 39 members of a field, of an option and of a form from an attribute or from the text inside, `name`, `type`, `defaultValue` and `defaultChecked` among them, and throws when one of them is set. `rows` of a `textarea`, `size` of a `select` and `reset()` of a form throw at a read and at a call too.

React 19.3.1, as its code was read on 2026-12-25, sets `name`, `type`, `defaultValue` and `defaultChecked` of each `input` that it draws, `defaultValue` of each `textarea`, `multiple` and `size` of a `select` and `defaultSelected` of an option, and calls `reset()` of a form after an action of the form. So no form that React draws can be made on a page of lumeki.

Since the unit `keep-the-forms-of-a-changing-page`, a changed attribute writes the state of a field as a Chromium does. A member that writes its attribute therefore gets that state for nothing more.

## What Changes

- **A member that gives an attribute writes it.** Setting `name`, `type`, `method`, `enctype`, `defaultValue` of an `input`, `value` of a `button` and of an option, `disabled`, `required`, `readOnly`, `multiple`, `noValidate`, `defaultChecked` and `defaultSelected` sets or removes the attribute, and the state of the field follows as when a test sets or removes that attribute.
- **`value` of a field without a text of its own writes the attribute `value`**: an `input` of the types hidden, submit, image, reset, button, checkbox and radio.
- **`defaultValue` of a `textarea` and `text` of an option set the text inside**, as setting `textContent` does, but that the one text that already holds the given text stays.
- **`rows` of a `textarea` and `size` of a `select` are numbers** that a test reads and sets, with the default and the limits of a browser.
- **`reset()` of a form** puts each field of the form into the state that the page gives it as it stands, and the attributes write a field again after it.
- A member takes the kind of value that its type names, as `value` and `checked` do today, and a value of another kind throws a `TypeError`.
- The answers are those of a Chromium 160. Sequences of changes that hold these members and `reset()` are held against its answers, which a file of the tests holds.

What this does not do:

- It does not give a field of a form by its name. `namedItem`, a name read from a form or from its `elements`, and the names of a form after a change stay as they are. A unit after this one holds them.
- It does not hold `length`, `add` and `remove` of a `select` and of its `options`, or an option under its place, such as `select[0]`. `remove` of a `select` that is called with `undefined` takes the `select` out of the page today, where a browser takes out its first option, and a place of a `select` reads as `undefined` and takes an assignment that changes nothing, both without an error.
- It adds no member that lumeki does not read today, but `rows`, `size` of a `select` and `reset()`: `size` of an `input`, `cols`, `maxLength`, `placeholder` and the like throw as before.
- It does not hold `value` and `defaultValue` of an `output`.
- `reset()` sends no event, and a click on a button of the type reset resets nothing. Both come with the unit of events, as `requestSubmit()` and `submit()` do. `cloneNode` and the members of the selection of a text come with their units.
- It does not take a value of another kind as a browser does. React hands `size` of a `select` on as a test wrote it, so `size="5"` in a test throws, and `size={5}` does not.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `forms`: the requirements on a field without a text of its own and on a value of another kind say that those members are set. Six requirements are added: on a member that writes its attribute, on the text inside a `textarea` and an option, on `rows` and `size` as they are read and as they are set, on `reset()`, and on sequences of changes that are held against a Chromium.
- `missing-parts`: the requirement "A change that is not held throws" no longer names a member of a field that stands in an attribute, and the scenario of "The types hold what is there" that fills a form sets `name` and is refused `form`.

## Impact

- `src/forms/elements/`: each member gets its setter, and a form gets `reset()`.
- `src/forms/`: the step that puts the fields of a form back into the state of the page.
- `test/`: the generator of the sequences makes the steps of this unit, and a second file holds the answers that a Chromium gave for them. No test starts a browser.
- `README.md` names the members that are set.
- A test that expected one of these members to throw gets the answer of a browser.
