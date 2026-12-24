# parsing

## Purpose

`parse` turns the HTML that a server answered into a document that a test reads.

## ADDED Requirements

### Requirement: The document is the one that a browser builds without scripts

`parse(html)` SHALL return the document that the HTML Standard builds from the text for a browser with scripting turned off. It SHALL return a document for every text, the empty one included, and SHALL throw a `TypeError` for a value that is no text. It SHALL differ from the Standard only where the parser does, which is `html5ever` 0.40.1 with the tree of `scraper` 0.29.0.

#### Scenario: The cases of html5lib-tests

- **WHEN** each case of the tree construction of `html5lib-tests` is parsed, at the commit that `html5ever` 0.40.1 names, that holds a whole document and is not marked for scripting
- **THEN** the tree is the one that the case gives, but for the cases that the test names one by one, each of which holds HTML inside `annotation-xml` of MathML or a `selectedcontent`

#### Scenario: Tags that the page leaves out

- **WHEN** `<title>t</title><p>a<p>b` is parsed
- **THEN** the document holds `html`, `head` with the title and `body` with two paragraphs beside each other

#### Scenario: The content for a browser without scripts

- **WHEN** a page holds `<noscript><p>a</p></noscript>` in its body
- **THEN** `noscript p` finds the paragraph

#### Scenario: A second body

- **WHEN** `<body class="a"><body class="b" id="c">` is parsed
- **THEN** the one `body` has the class `a` and the id `c`

#### Scenario: A template that declares a shadow root

- **WHEN** `<div><template shadowrootmode="open"><p>a</p></template>b</div>` is parsed
- **THEN** the `div` holds the `template` as an element, with the paragraph in its content, where a browser gives the `div` a shadow root

#### Scenario: An empty text

- **WHEN** the empty text is parsed
- **THEN** the document holds `html`, `head` and `body`, without a text

#### Scenario: Elements nested deep

- **WHEN** 2,000 elements are nested in one another
- **THEN** the document holds each of them, and its HTML and its text can be read

#### Scenario: A value that is no text

- **WHEN** `parse` is given a promise, `undefined` and a `Buffer`
- **THEN** each call throws a `TypeError` that says that `parse` takes a text

### Requirement: Parsing runs nothing and loads nothing

`parse` SHALL run no script and no handler of the page, and SHALL send no request and write nothing to the console.

#### Scenario: A page that would run and load

- **WHEN** a page holds a script that sets a global value, an image whose `onerror` sets another, a style sheet with an error, a frame, a picture and a style sheet at the address of a server that counts its requests
- **THEN** neither global value is set, the server counts none, and nothing was written to the console

### Requirement: Texts arrive as the page wrote them

Each text and each attribute SHALL hold the characters of the page, with its character references resolved and each line end as one line feed, also in a page that mixes characters of one, two and four bytes.

#### Scenario: Characters of several lengths

- **WHEN** `<p title="가 😀 &amp; &#x41;">나😀 &amp; é</p><p>끝</p>` is parsed
- **THEN** the title is `가 😀 & A`, the first text is `나😀 & é` and the second is `끝`

#### Scenario: Line ends

- **WHEN** a page holds a text and an attribute, each with a carriage return before a line feed and one that stands alone
- **THEN** both hold one line feed in each of the two places

### Requirement: A page costs less than half of what it costs with jsdom

Parsing a page and reading each of its nodes SHALL take less than half of the CPU time that jsdom takes, and the document SHALL hold less than half of the memory, for a small page and for a large one. A document that nothing refers to any more SHALL give its memory back.

#### Scenario: A page of 20 nodes and one of 11,000

- **WHEN** a process parses each of the two pages with lumeki and reads the kind and the name of each node, and another does the same with jsdom, one after the other, five times each
- **THEN** for each page the median of the CPU time and that of the memory a document holds are less than half of those of jsdom

#### Scenario: Pages that are dropped

- **WHEN** a process parses 100 pages of 12,000 nodes, keeps none and collects its garbage
- **THEN** it holds less than two of those pages take

### Requirement: A failure of the parser is an error that a test can catch

A failure inside the parser SHALL throw an error, SHALL not end the process, SHALL leave the next `parse` working, and SHALL leave each document that was given before as it was.

#### Scenario: A page after a failure

- **WHEN** a page is parsed, the parser fails at the next one, and a third is parsed after it
- **THEN** the second call throws an error that says that the parser failed, the third gives its document, and the texts of the first can still be read
