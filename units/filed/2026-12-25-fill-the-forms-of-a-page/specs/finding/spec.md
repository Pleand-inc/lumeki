## ADDED Requirements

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
