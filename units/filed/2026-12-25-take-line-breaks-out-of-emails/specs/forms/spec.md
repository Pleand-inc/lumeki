## ADDED Requirements

### Requirement: The flags of a mail with multiple read its cleaned value

`typeMismatch` and `patternMismatch` of an email with `multiple` SHALL try each address of the value as `value` gives it, so that a line break that a test set inside an address is in none of them.

#### Scenario: An address that is valid without its line break

- **WHEN** a test sets `value` of `<input type="email" multiple pattern="a@b">` to `a@`, a line feed and `b`, and then to `a`, a line feed and `b`
- **THEN** `typeMismatch` and `patternMismatch` are `false` and `valid` is `true` after the first, and both flags are `true` after the second

## MODIFIED Requirements

### Requirement: A field of text has the value of a browser

`value` of a `textarea`, and of an `input` of the types text, search, tel, url, email, password, number and date, without a type or with one that the HTML Standard does not know, SHALL be the default value until a test sets it, and from then on the value that was set. A change of the type of an `input` SHALL change both as the requirements "A type without a text of its own takes the value into the attribute" and "A change of the type cleans the value" say. The default value is the attribute `value` of an `input`, or the empty text without it, and the texts that are children of a `textarea`, and `defaultValue` SHALL give it as it stands. Each value, the default one included, SHALL be cleaned for the type: without its line breaks for text, search, tel and password, without them and without the ASCII whitespace at both ends for url and email, without them and with each address without the ASCII whitespace at both ends for an email with `multiple`, as the empty text for a number that is no valid floating-point number and for a date that is no valid date, and with one line feed for each line break of a `textarea`. An `input` without a type and one with a type that the Standard does not know SHALL be cleaned as a text. The cleaning is that of the Standard, but that a line break inside an address of an email with `multiple`, which the Standard leaves, SHALL be taken out as a browser takes it out.

#### Scenario: The value that the page gives

- **WHEN** a page holds an `input` of each of the types text, search, tel, url, email, password, number and date with a value that fits the type, `<input>`, and a `textarea` whose text is a line feed, `b`, a carriage return with a line feed, and `c`
- **THEN** each `input` with the attribute gives it as `value` and as `defaultValue`, the one without gives the empty text for both, and the `textarea` gives `b` and `c` with one line feed between as `value`, and its text as `defaultValue`

#### Scenario: A value that a test sets

- **WHEN** a test sets `value` of an `input` of each of those types with a value, of `<input value="a">`, and of a `textarea` with a text, to another value that fits the type
- **THEN** `value` of each is what was set, `defaultValue` and the attribute or the text are what they were, and the HTML of the page is what it was

#### Scenario: A default value that changes before and after a value is set

- **WHEN** a test sets the attribute `value` of `<input value="a">` and the text of `<textarea>a</textarea>` to `b`, then `value` of both to `x`, and then the attribute and the text to `c`
- **THEN** `value` of both is `b`, then `x`, then `x`, and `defaultValue` of both is `b`, then `b`, then `c`

#### Scenario: A value that is cleaned

- **WHEN** a test sets a text with a line break in an `input` without a type and in a field of each of the types text, search, tel and password, a URL and a mail address with a line break inside and with a space, a tab and a form feed at both ends, and in an email with `multiple` first two addresses with a space, a tab and a form feed at both ends of each and then `a@`, a line feed, `b,c@`, a carriage return and `d`, `abc`, ` 1` and `1e3` in a number, `2026-02-30` and `2026-02-28` in a date, and a text with a carriage return, a line feed and both in a `textarea`
- **THEN** the first five hold the text without the break, the URL and the address stand without the break and the whitespace, the email with `multiple` holds the two addresses with a comma alone between them and then `a@b,c@d`, the number holds the empty text twice and then `1e3`, the date holds the empty text and then `2026-02-28`, and the `textarea` holds three line feeds

#### Scenario: A default value that is cleaned

- **WHEN** a page holds `<input type="number" value="abc">`, `<input type="date" value="x">`, a field of each of the types text, search, tel and password whose attribute has a line feed inside, a url and an email whose attribute has a line feed inside and spaces around, an email with `multiple` whose attribute holds two addresses with spaces around a comma and a line feed inside the second, and `<textarea>a&#13;&#10;b&#13;c</textarea>`
- **THEN** `value` of the first two is the empty text, that of the next four has no line feed, that of the url and of the email has neither the line feed nor the spaces, that of the email with `multiple` holds the two addresses without the spaces and without the line feed, that of the `textarea` is `a`, `b` and `c` with one line feed between each two, and `defaultValue` of each is the attribute, or the text with its carriage returns

#### Scenario: A type that the Standard does not know

- **WHEN** a page holds `<input type="TEXT" value="a">` and `<input type="whatever" value="b">`
- **THEN** their values are `a` and `b`, and a line break that a test sets is taken out of both

#### Scenario: An element inside a textarea

- **WHEN** a test appends to a `textarea` with the text `one` a `div` that holds the text `inside`, and then a text ` two`
- **THEN** `value` and `defaultValue` of the `textarea` are `one` after the first and `one two` after the second
