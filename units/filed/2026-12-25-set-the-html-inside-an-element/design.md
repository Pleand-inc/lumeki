# Design

## Context

`parse` reads a whole page: the parser, `html5ever` 0.40.1 with the tree of `scraper` 0.29.0, builds a document and writes it as one table of numbers. The unit `change-the-tree-of-a-page` let a test change the tree, and left the setter of `innerHTML` throwing, because a text that is set stands in a place: the same `<tr>` is a row in a `table` and nothing in a `div`.

Facts that were measured on 2026-12-25, on a prototype that was thrown away. It added one function to the parser, which reads a text as a fragment for a context, and a setter that puts the nodes of the table that it gives in place of the children.

- The cases of `html5lib-tests` that hold a fragment: 192 of 192 gave the expected tree. None of them is marked for scripting.
- 100 texts in each of 44 contexts, 4,400 sets, compared with jsdom 31 and with a Chromium 160 without scripting: the prototype gave what Chromium gave in 4,322 and what jsdom gave in 4,152. jsdom differs from Chromium in a `select`, where it drops most tags, in a `noscript`, which it reads as plain text, and in quirks mode, which it ignores for a fragment.
- Where the prototype differed from Chromium: HTML inside an `annotation-xml` in the text, which `parse` reads wrongly today; a processing instruction, which becomes a comment; and a NUL in a `textarea` and a `title`, where jsdom gives what the prototype gives.
- Costs beside jsdom, the median of five processes, as the share of what jsdom took. The machine was under a load of about 30, so the shares say more than the times.

| Work | CPU time | Memory held |
| --- | --- | --- |
| One set of 1,000 nodes | 0.34 | 0.10 |
| One set of 11,000 nodes | 0.25 | 0.19 |
| 300 sets of 30 nodes in turn, a `querySelector` after each | 0.26 | 0.015 after them |
| Finding an element of a page of 11,000 nodes and setting 30 nodes into it, as the first change of the page | 2.4 | 0.17 |
| The same on a page that was changed before | 0.94 | 0.17 |
| A set of 30 nodes alone, on that page changed before, 300 times, in three runs | 0.26 to 0.43 | not measured |
| A set of 30 nodes as the first change of a small page | 0.23 | 0.009 |

- The compiled parser grew from 604,070 to 607,512 bytes on the prototype, and to 608,991 as built, with the place read from a text.

## Goals / Non-Goals

Goals:

- A test sets `innerHTML` of an element and gets the nodes that a browser without scripting makes of the text in that place.
- A set costs less than with jsdom, and what it takes out is given back.

Non-goals:

- `outerHTML`, `insertAdjacentHTML`, `DOMParser` and `createContextualFragment`.
- What `parse` reads wrongly today.
- The forms on a changing page.

## The parts

- `parser/src/lib.rs` gets a second function beside `parse`. It reads a text as a fragment for a place, and gives the table that `page.rs` writes, with the fragment as its root.
- `src/parser.ts` calls it as it calls `parse`, with the same care for the memory of the parser.
- `src/nodes/changes.ts` gets the change: it makes the text, asks the parser, makes linked nodes of the table with the code that turns a page into nodes, and puts them in place of the children with the links that the other changes set.
- `src/nodes/element.ts` gets the setter.

## Decisions

### The parser reads the part of a page

- The text of a set is read by the parser that reads a page, with the algorithm of the HTML Standard for a fragment, which `html5ever` holds. No code in TypeScript reads HTML.
- Reason: what a place makes of a text is the larger part of that algorithm, and the parser holds it already. 192 of the 192 cases of `html5lib-tests` passed on the prototype.
- Rejected: parsing the text as a page and taking what its body holds. A `<tr>` in a body is dropped, so a set into a `table` would give nothing.

### The nodes come back as the table of a page

- The parser writes the fragment as it writes a page, and the code that turns a page into nodes makes the nodes of it. A set adds no second way from the parser to the tree.
- What it costs: a set reads the text twice, into the tree of the parser and into the table. It took 0.25 to 0.34 of the CPU time of jsdom so.

### The place counts with four things

- The kind and the name of the context, whether its document is in quirks mode, and whether a `form` stands around the context or is it. The Standard reads a fragment by these, and each changes a tree: `<tr>` in a `table` and in a `div`, `<p>a<table>` on a page in quirks mode, a `<form>` inside a `form`.
- The content of a `template` belongs to a document of its own in the Standard, which is never in quirks mode. lumeki holds no such document, so the change passes no quirks for what stands in the content of a `template`. The `template` itself belongs to its page, and is read with the mode of the page. A Chromium 160 reads the `template` itself without quirks; the Standard is followed, because the spec promises its tree.
- An element that a test took out of the content of a `template` is read as an element of the page. A browser goes on reading it without quirks, because the element keeps the document of the content. lumeki would need to remember where a node came from for a page in quirks mode alone.
- A `form` in the text of a set into a `template` is dropped as in another place: one `form` stays of two that are nested, and none where the `template` stands in a `form`. `parse` keeps both for the same text inside a `template`. The Standard keeps each in a set too: it ignores a `form` only while "the parser is not parsing template contents", and a parser is parsing them also when "the parser's fragment context element is a template element". The parser, a Chromium 160 and jsdom 31 look at the open elements alone, among which the `template` is not in a fragment. The tree of the parser is kept, as the spec `parsing` does where the parser differs, and the requirement names the difference. Rejected: passing no `form` for a `template`, which would mend one of the two cases and leave the set unlike both the Standard and a browser.
- An `annotation-xml` of MathML whose `encoding` is `text/html` or `application/xhtml+xml` holds HTML. The tree of `scraper` does not tell the parser so. The change passes such a context as the `foreignObject` of SVG, which the parser reads in the same way: both are a place of HTML inside foreign content, and the Standard reads a fragment in both as in a body.
- The attributes of the context are not passed. No other attribute of a context changes what the Standard reads.

### The place crosses to the parser as one text

- The function of the parser takes the text and the place, and the place is one text of words that the parser reads once into a type of its own.
- Reason: the functions of the parser take three arguments or fewer, and the place has four parts.

### Scripting stays off

- A set is read as `parse` reads a page: a `noscript` holds elements, and no script runs. A page and what is set into it are read in one way.

### What a set is compared with

- The Standard, by the fragments of `html5lib-tests`, and jsdom for the places where jsdom follows it.
- A `select` and a `noscript` are compared with what `parse` gives for the same text in the same place, because jsdom drops most tags in a `select` and reads a `noscript` as plain text, where the Standard as it stands and a browser without scripting keep them.
- A page in quirks mode is shown by its own scenario, because jsdom reads a fragment without quirks on every page.

### The text is made and read before the element is changed

- A value that JavaScript refuses to make a text of throws before the first child is taken out, and so does a text at which the parser fails. The element then holds what it held.
- `null` is the empty text, as the DOM Standard says of this setter alone. Another value is made a text as the unit before this one decided.

### A set is one change of the tree

- The children are taken out and the new nodes put in with the links of the other changes, so what the spec `changing` says of a node that is taken out, of what a test holds and of what is given back holds for a set without a rule of its own.
- A page that was not changed before turns into nodes at its first set, as at each first change.

### A node keeps texts of its own

- The nodes that are made of a table hold texts that do not keep the text of the whole table. The runtime cuts a long text out of a larger one by pointing into it, so one paragraph that a test held of a set of 60,000 elements kept the text of all of them: 20 such paragraphs held 10.9 megabytes.
- The same holds for a node that a test takes out of a page that `parse` gave, since both are made by the same code.

### What stays refused

- `outerHTML` and `insertAdjacentHTML` go on throwing the error that names them. They need the same reading with another context and another place for the nodes, and no test that was read uses them.

### The type of the setter

- `innerHTML` takes and gives a text, as the types of the DOM say. A test that sets `null` in TypeScript says so with a cast, as against a browser.

### The bounds of the costs

- A set of 1,000 nodes takes less than half of the CPU time of jsdom and leaves less than a quarter of the memory, where it was measured at 0.25 to 0.34 and at 0.10 to 0.19. Sets in turn leave less than a tenth, where 0.015 was measured.
- A small text is bounded by the time of jsdom and not by half of it: on a page of 11,000 nodes one of three runs came to 0.43.
- The 0.94 of the table is the search for the element by a selector, which takes about as long as with jsdom on a page of that size, and not the set.
- The bound of half holds for a page that was changed before. The first change of a page pays the turning of the page into nodes, which the requirement "A page costs less than it costs with jsdom, changed or not" bounds.

## The units after this one

Each is proposed by itself: the forms on a changing page, with the states of radios and options; events; a window; focus and selection; the least of style and layout.

## The questions of the levels

| Question | Answer |
| --- | --- |
| Which module owns the rule? | The parser owns how a text is read in a place. `changes.ts` owns which place a context is, and the taking out and putting in |
| What is taken from outside, and what happens on a value that fails? | The value that a test sets. `null` is the empty text, another value is made a text, and one of which JavaScript makes none throws a `TypeError` before the element changes |
| How far does a failure reach? | To the set alone. The element holds what it held, and the parser starts anew after a failure, as after a page at which it failed |
| What does a caller of before see? | The same values on each page. The setter of `innerHTML` no longer throws |

## Risks / Trade-offs

- The first set of a large page costs the turning of the page into nodes: 2.4 times the CPU time of jsdom for a small text on a page of 11,000 nodes, once. A test of a page of that size that sets one small text is slower than with jsdom.
- HTML inside an `annotation-xml`, and a `selectedcontent`, are read in the text of a set as wrongly as `parse` reads them. Mending them needs a tree of our own around that of `scraper`.
- A character that is half of a pair of UTF-16 becomes U+FFFD on the way to the parser, in a set as in `parse`. jsdom keeps it.
- A form object that a test reached before a set keeps the names of its fields of that moment, as after each other change. The unit of the forms on a changing page takes it.

## Scenario review

One run searched the 6 requirements and 25 scenarios of the two delta specs. It returned 33 clauses, 2 of them not shown, one with no scenario and one in part, and 3 behaviors.

A second run searched "The text of a set is read as a part of a page", "The value of a set is made a text before the element changes" and "Setting the HTML inside costs less than it costs with jsdom", whose sentences a review of the built code changed. It returned 26 clauses, 3 of them shown in part, and 1 behavior.

A third run searched "The text of a set is read as a part of a page", whose last sentence was changed to name the forms of a text that is set into a `template`. It returned 11 clauses, each of them shown, and 1 behavior, and beside them two sentences that disagreed.

Ended: 2026-12-25T04:49:08Z

Ended: 2026-12-25T05:35:37Z

Ended: 2026-12-25T05:45:33Z

Cut:

- Written: five requirements that the delta adds to the spec `changing`, since the setter is new: "The text of a set is read as a part of a page", "A set puts the nodes in place of what the element held", "The value of a set is made a text before the element changes", "A set runs nothing and loads nothing", "Setting the HTML inside costs less than it costs with jsdom".
- Split: "A set puts the nodes in place of what the element held" held three behaviors. What a value that is no text becomes, and that a set runs and loads nothing, each became a requirement of its own with its scenarios.
- Reworded: the two scenarios on a value that is no text carry "The HTML inside set to" in their names, because the requirement "Text is set" of the main spec holds scenarios of the names without it.
- Kept: the scenario "Fields of the new content and of the old" joins this unit with the state of the fields. It stays because the fields of a set come from the parser and not from `createElement`, which is another way into the state. Its name says both.
- Kept under their names: the four scenarios of the modified requirement "A change that is not held throws" of `missing-parts`. "An assignment and a call" lost `innerHTML`, and "A change that is held" got it.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| A child that a test holds loses its attributes, or a `template` its content, when `innerHTML` of its parent is set | "with its own children, its attributes and, where it is a `template`, its content". The DOM Standard takes a node out by its links alone | "The children of before and the new ones" |
| "read by the parser, before the element is changed" had no scenario, and a set at which the parser fails could throw nothing | "A text at which the parser fails SHALL throw the error that the spec `parsing` requires of a failure of the parser" | "A set at which the parser fails" |
| The bound of half was shown for a small page alone, and the proposal gave 0.94 for a large one | The requirement bounds a text of 1,000 nodes by half and a small text by the time of jsdom. The 0.94 was the search for the element, and the set alone was measured at 0.26 to 0.43 | "Sets on a page of 11,000 nodes" |
| A set as the first change of a small page takes more CPU time than with jsdom, against the proposal | "and also where the set is the first change of a small page" | "A set as the first change of a small page" |
| Second run: a small text on a small page that was changed before was shown by no scenario that names the size of its page | | "Sets in turn" names a small page |
| Second run: a held node keeps nothing of the text, shown for an id alone | | "One node held of each set" holds a text, a comment and an element with an attribute and a text |
| Second run: what a set as the first change pays was shown for a small page alone | "Parsing a page of 11,000 nodes, setting `innerHTML` of one of its elements as the first change of the page, and reading each of its nodes SHALL stay within what the requirement … bounds for a page that is changed once" | "A set as the first change of a page of 11,000 nodes", measured at 0.27 of the CPU time and 0.12 of the memory |
| Second run: a set of many more than 1,000 nodes takes more CPU time than with jsdom, against the proposal | "and to one of 11,000 nodes" | "One set of 11,000 nodes", measured at 0.20 and 0.17 |
| Third run: a set whose text holds a tag of the name of the element puts the attributes of that tag on the element, as `parse` does with a second `body` | "The set SHALL leave the attributes of the element as they were, also where the text holds a tag of the name of the element". The Standard puts them on a root of its own, which it drops | "A text that holds the tag of the element" |
| Third run: "reads the text as an element of HTML does" made a comment of a `<![CDATA[` in an `annotation-xml` that holds HTML, where the Standard makes a text | "SHALL read the tags of the text as an element of HTML does, and a `<![CDATA[` in it as the text that an element of MathML makes of it" | "An annotation-xml that holds HTML" sets a `<![CDATA[` too |

Asked:

- None was asked of a team member.

Dropped:

- none

Not searched: the sentences of the table above and the scenarios that it added: "A set at which the parser fails", "Sets on a page of 11,000 nodes", "A set as the first change of a small page", "One set of 11,000 nodes" and "A set as the first change of a page of 11,000 nodes".

## How it is tested

- Each scenario has a test of its name. The fragments of `html5lib-tests` are read by the reader of the cases that `parsing` uses, which leaves them out today.
- The texts beside jsdom are a fixed list in the test, set in both and compared node by node.
- The costs are measured as the costs of the unit before this one: in processes of their own, five times each, beside jsdom.
