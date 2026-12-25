## MODIFIED Requirements

### Requirement: A document gives its parts

`documentElement`, `head`, `body` and `doctype` SHALL give those parts, and `title` SHALL be the text of the first `title` outside of an `svg` with its white space collapsed, or the empty text. Every page SHALL have a `documentElement` and a `head`, and a `body` or a `frameset`, whatever its text was, and `body` of a page of frames SHALL be its `frameset`.

#### Scenario: The parts of a page

- **WHEN** a page with a doctype is read
- **THEN** `documentElement` is its `html`, `head` and `body` are those elements, and the name of `doctype` is `html`

#### Scenario: A page without a doctype

- **WHEN** a page without a doctype is read
- **THEN** `doctype` is `null`

#### Scenario: Several titles

- **WHEN** a page holds an `svg` with a `title`, then the title ` a`, a line end and `  b `, and then another title, all in its body
- **THEN** `document.title` is `a b`

#### Scenario: A page without a title

- **WHEN** a page without a title is read
- **THEN** `document.title` is the empty text

#### Scenario: A page from an empty text

- **WHEN** the empty text is parsed
- **THEN** `documentElement` is an `html`, `head` is a `head` and `body` is a `body`

#### Scenario: A page of frames

- **WHEN** a page whose `html` holds a `frameset` and no `body` is read
- **THEN** `body` is that `frameset`, and `head` is a `head`
