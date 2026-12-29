## MODIFIED Requirements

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
