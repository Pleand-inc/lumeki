# Proposal

## Why

lumeki reads a page and cannot fill it in. A test that goes through an app as a person does types into a field, ticks a box and presses a button. For that it needs the value of each field, the form that a button belongs to, whether the form may be sent, and the names and values that it sends. Each of these throws today, as a part that lumeki does not hold.

Read on 2026-12-25 in a web app whose tests use jsdom 31.3.0:

- The helper with which its tests go through served pages sets `value` of a field, calls `click()` of a checkbox and of a radio button, reads `form` and `type` of a button and `elements`, `noValidate`, `method` and `enctype` of a form, calls `checkValidity()`, asks for `:disabled`, and makes `new FormData(form, button)`, which it sends with `fetch`.
- Its screens hold fields of the types hidden, text, search, tel, email, date, checkbox, radio and file, a `select`, and the attributes `required`, `pattern`, `minlength`, `maxlength`, `min`, `max`, `step`, `novalidate`, `form` and `formaction`.

## What Changes

A test fills in the fields of a page and gets what its form sends.

```ts
import { FormData, HTMLButtonElement, HTMLInputElement, parse } from "lumeki";

const document = parse(await response.text());
const mail = document.querySelector('input[name="mail"]');
const agreed = document.querySelector('input[name="agreed"]');
const button = document.querySelector("form button");

if (mail instanceof HTMLInputElement) mail.value = "a@b.example";
if (agreed instanceof HTMLInputElement) agreed.click();
if (button instanceof HTMLButtonElement && button.form?.checkValidity())
  await fetch(address, {
    method: "POST",
    body: new FormData(button.form, button),
  });
```

- A field has the state that the HTML Standard gives it beside the document: its value, whether it is checked, and whether an option is selected. The state starts from the attributes and the text of the page, and follows what a test sets. The HTML of the page stays what it was, as in a browser.
- `value` of an `input`, a `textarea` and a `select`, `checked` of a checkbox and of a radio button, `selected` of an option and `selectedIndex` of a `select` are read and set. `click()` ticks a checkbox and chooses a radio button.
- A field tells its form with `form`, and a form its fields with `elements`.
- `:checked`, `:disabled`, `:enabled`, `:required` and `:optional` find by that state.
- `willValidate`, `validity` and `checkValidity()` tell whether a browser would send the form: a required field that is empty, a mail or a URL that is none, a `pattern` that does not match, and a number or a date outside `min`, `max` and `step`.
- `new FormData(form, button)` holds the names and values that a browser sends when that button is pressed. It is a `FormData` of the runtime, so `fetch` takes it.
- The class of each kind of element that holds a member of its own is an export of the package, so `instanceof` tells TypeScript which members are there.

What this does not do:

- It fires no event: no `input`, `change`, `invalid`, `submit` and `formdata`, and `addEventListener` stays a part that is not held. `click()` of any element other than a checkbox and a radio button throws, since its effect would be an event, a sending or a move to another page.
- It sends nothing. `submit()`, `requestSubmit()` and `reset()` are not held: a test sends with `fetch`. An address is not resolved either, so `href` of a link and `action` of a form stay not held, and a test makes the address with `new URL(attribute, address)`.
- It holds no `input` of the types month, week, time, datetime-local, range and color. Their `value`, their validity and the `FormData` of a form that holds one throw the error that names the type.
- It changes no document, as before. A member that a browser writes into an attribute throws when it is set: `disabled`, `required`, `name`, and `value` of a hidden field, of a button and of a checkbox.
- `tooLong` and `tooShort` are never true, as in a browser for a value that a script sets. `setCustomValidity` is not held.
- A field of files holds no file, and the `FormData` of a form throws when a field of it has a `dirname` that is not empty.
- A form gives no field under its name. `form.mail` and `form.elements.mail` throw as parts that are not held, where a browser gives the field named `mail`, and so does a place of the form that holds a field, such as `form[0]`.
- A field whose form the parser alone knows, as for a form that stands right inside a `table`, has no form. jsdom gives none either, and a browser gives that form.
- It is not published.

## Capabilities

### New Capabilities

- `forms`: the state of the fields of a page, the form of a field, whether a form may be sent, and what it sends.

### Modified Capabilities

- `finding`: the selectors that go by the state of a field are held.
- `missing-parts`: the examples of a missing member and of a missing selector are parts that stay missing, the state of a field is no change of the document, and the classes of the elements are exports that the types know.

## Impact

- The package gets the exports `FormData` and a class for each kind of element with members of its own, such as `HTMLInputElement`. What a test of today imports stays as it is.
- `value` of a field and `:checked`, `:disabled` and `:enabled` no longer throw.
- The parser in Rust does not change.
