# Proposal

## Why

An email field with `multiple` whose value holds a line break inside an address gives another value in lumeki than in a browser. For `a@`, a line feed and `b`, a Chromium 160 gives `a@b`, and lumeki gives the text with its line feed. A test that reads such a value, or the validity that follows from it, passes or fails in lumeki where it would not in a browser.

lumeki keeps the line break because the HTML Standard does: its cleaning of an email with `multiple` splits the value at the commas and takes the ASCII whitespace off both ends of each address, and names no line break. The three engines take the line breaks out before they split, as their code was read on 2026-12-25: Blink (`EmailInputType::SanitizeValue`), WebKit (`EmailInputType::sanitizeValue`) and Gecko (`HTMLInputElement::SanitizeValue`).

The sequences of changes that the tests hold against the answers of a Chromium name this difference as the one sequence of 3,000 of the second file of answers that lumeki answers in another way.

## What Changes

- **An email with `multiple` loses its line breaks.** Its value, the default one included, is cleaned without its line breaks and then with each address without the ASCII whitespace at both ends. `a@`, a line feed and `b` becomes `a@b`.
- The sequence of the second file of answers that named this difference is held against the answer of the Chromium, as each other sequence of that file is.

What this does not do:

- It changes no other cleaning. An email without `multiple` and each other type are cleaned as before.
- It does not change which addresses are valid. `typeMismatch` and `patternMismatch` try each address of the cleaned value as before, so `a@`, a line feed and `b` is now tried as `a@b`.
- It does not follow jsdom, which keeps the line break as the Standard says (jsdom 31.3.0, `sanitizeValueByType`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `forms`: the requirement "A field of text has the value of a browser" says that an email with `multiple` loses its line breaks, where the Standard leaves one inside an address. Two of its scenarios show it, for a value that a test sets and for the default value. The requirement "The flags of a mail with multiple read its cleaned value" is added. It holds what the code does today, and no sentence held it.
## Impact

- `src/forms/values.ts`: the cleaning of an email with `multiple`.
- `test/forms-values.test.ts`, `test/forms-values-through-a-change.test.ts`, the second file of the answers of a Chromium, and `test/random-forms.ts`, whose forms are compared with jsdom and make no such value any more.
- A test that expected the line break to stay gets the value of a browser.
