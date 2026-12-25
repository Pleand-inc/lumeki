# Design

## Context

`src/forms/values.ts` cleans the value of an `input` for its type. For an email with `multiple` it splits the text at the commas and takes the ASCII whitespace off both ends of each address (`addressesIn`), which is the cleaning of the HTML Standard and leaves a line break inside an address. For each other type that loses line breaks it takes them out first (`withoutLineBreaks`).

Facts that were found on 2026-12-25.

- A Chromium 160 (the headless shell 160.0.8195.19) gives `lm` for an email with `multiple` whose attribute `value` is `l`, a line feed and `m`. The sequence 1440 of `test/answers-of-chromium-to-members-that-write.jsonl` holds that answer beside the one of lumeki, with its reason.
- The code of the three engines, as it was read: Blink removes the characters of a line break from the proposed value and then splits it (`third_party/blink/renderer/core/html/forms/email_input_type.cc`), WebKit does the same (`Source/WebCore/html/EmailInputType.cpp`), and Gecko strips the carriage returns and the line feeds before it splits (`dom/html/HTMLInputElement.cpp`).
- The Standard, section 4.10.5.1.5: with `multiple` the cleaning is "Split on commas the element's value, strip leading and trailing ASCII whitespace from each resulting token", with no step for a line break.
- The test of the web platform for the email (`html/semantics/forms/the-input-element/email.html`) holds no case of a line break with `multiple`.
- jsdom 31.3.0 keeps the line break (`lib/jsdom/living/helpers/form-controls.js`).

## Goals / Non-Goals

Goals:

- The value of an email with `multiple` is the one of a browser where the Standard and the browsers differ.

Non-Goals:

- Another cleaning, the validity of an address, and the value of jsdom.

## The parts

- `cleaned` of `src/forms/values.ts` takes the line breaks out of the text of an email with `multiple` before it splits it.

## Decisions

### The browsers are followed where the Standard differs from them

- An email with `multiple` loses its line breaks, then each address loses the ASCII whitespace at both ends.
- Reason: the package takes the place of a browser in a test, and the three engines agree. The requirement said "as the Standard says", and held the Standard against the browsers in this one place.
- The sentence of the requirement keeps the Standard as what the cleaning is, and names this place as the one where a browser is followed, so that a reader who knows the Standard finds the difference.
- Not chosen: keeping the Standard. A test would hold a value that no browser gives.
- Not chosen: following jsdom, which keeps the Standard here.

### The comparison with jsdom leaves the value out

- The random forms of `test/random-forms.ts` make no email with `multiple` whose attribute `value`, or the value that the form sets, holds a line break.
- Reason: `test/forms-beside-jsdom.test.ts` holds the answers of lumeki against those of jsdom over those forms, and the generator can write `multiple`, the type email and the text `a`, a line feed and `b` on one field. There the two differ from now on, as the Standard and the browsers do. The comparison leaves out each other known difference in its generator too.

### The line breaks go before the split

- The text loses its line breaks first, and is then split at the commas.
- Reason: the three engines do it in that order. For a line break at the end of an address the order changes nothing, because the whitespace at both ends goes in each order.

### The scenario of `multiple` that goes with a line break stays

- The scenario "Multiple goes from a mail with a line break inside an address" of the requirement "The attribute multiple of a mail cleans its value and sets it" stays as it is, and its test no longer expects the line break before `multiple` goes.
- Reason: what the scenario says still holds. It showed the one value that the going of `multiple` cleaned further, and such a value holds no line break now, so it shows nothing more that the scenarios beside it do not. This unit does not change that requirement.

### The sequence that named the difference is held against the Chromium

- The line of the sequence 1440 in the second file of answers loses the answer of lumeki and the reason.
- Reason: the test of that file expects the answer of the Chromium for each line without a reason, so the sequence now fails when the line break comes back.

## The questions of the levels

- Code, the responsibility of a module: `values.ts` owns the cleaning of a value, and the change stays in its function `cleaned`. `addressesIn`, which the validity uses on a value that is already cleaned, stays as it is.
- Code, values from outside: the value that a test sets and the attribute of the page. Both go through `cleaned`.
- Code, the combined path: the two scenarios set and read the value through the members of a field.

## Risks / Trade-offs

- A test that relied on the line break gets another value. In the repository those are the test of the scenario "A value that is cleaned", the test of the scenario "Multiple goes from a mail with a line break inside an address", and the comparison with jsdom over random forms.
- The answer is that of one version of one browser, and the two other engines were read and not run.

## Scenario review

Searched 1 requirement with 6 scenarios. The run returned 16 clauses, 7 of them not shown or shown in part, and 1 behavior. The answers of the scenarios that the table names were asked of the Chromium 160.

Ended: 2026-12-25T13:55:49Z

Cut:

- Reworded: "A value that is cleaned" names the address with a line break that a test sets in an email with `multiple`, with both characters of a line break and two addresses, and gives it without them.
- Reworded: "A default value that is cleaned" gives the email with `multiple` a line feed inside its second address.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| "SHALL be the default value until a test sets it", for an attribute that changes before the set | | "A default value that changes before and after a value is set" |
| "and from then on the value that was set", for an attribute and a text that change after the set | | The same scenario |
| "without the ASCII whitespace at both ends for url and email", for a tab and a form feed | | "A value that is cleaned" |
| "with each address without the ASCII whitespace at both ends", for the outer ends, a tab and a form feed | | "A value that is cleaned" |
| "with one line feed for each line break of a `textarea`", for a default value with a carriage return | | "A default value that is cleaned", with the carriage returns as references, which the parser keeps |
| "The cleaning is that of the Standard", for an `input` without a type | The requirement now: "An `input` without a type and one with a type that the Standard does not know SHALL be cleaned as a text" | "A value that is cleaned" |
| Behavior: the flags of an email with `multiple` try an address with the line break that `value` no longer holds | The proposal: "`a@`, a line feed and `b` is now tried as `a@b`". The requirement "The flags of a mail with multiple read its cleaned value" is added for it | "An address that is valid without its line break" |

Asked:

- none

Dropped:

- The clause "A change of the type of an `input` SHALL change both as the requirements … say": the scenarios of the two requirements that it names show it.

Not searched: the requirement and the scenarios that the sorting wrote, and the scenarios that it reworded.

## How it is tested

- The scenarios of the delta that are new or change have their tests in `test/forms-values.test.ts` and `test/forms-validity.test.ts`.
- The sequences of the second file of answers run in the scenario "The fields of a page after many changes with the members that write" of the main spec.
