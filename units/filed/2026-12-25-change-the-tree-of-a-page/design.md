# Design

## Context

The parser hands a page over as one table of numbers, the rows of the nodes in the order of the document. `src/page.ts` reads the table, and a node is a small object that holds its tree and its row. Nothing changes the table, and 31 places of `src/` use that the rows stand in the order of the document or that what is inside a node lies between its row and its end.

Facts that were measured on 2026-12-25, on prototypes that were thrown away. Each row is the median of five runs, measured beside jsdom 31 in one run of the script. The machine was under a load of 27 to 340, so the ratios say more than the times.

| What | jsdom | lumeki as it is | Rows that can grow | Nodes that hold their links |
| --- | --- | --- | --- | --- |
| Parse 11,000 nodes and read each: CPU, memory | 1, 1 | 0.20, 0.07 | 0.22, 0.07 while unchanged | 0.23, 0.07 while unchanged |
| The same after one change | 1, 1 | does not apply | 0.28, 0.11 | 0.25, 0.12 |
| The same with every page as such nodes from the start | 1, 1 | does not apply | 0.27, 0.11 | 0.25, 0.12 |
| 1,000 elements put in and taken out, what stays each time | 381 bytes | does not apply | 475 kilobytes | 335 bytes |
| A load of changes with removals: CPU, memory | 1, 1 | does not apply | 0.32, 1.6 | 0.31, 0.16 |
| The same load with nothing removed: CPU, memory | 1, 1 | does not apply | 0.51, 0.28 | 0.49, 0.28 |

- "Rows that can grow" keeps a node as a row of arrays. A row is never used again, and a map holds each node object, so what a test takes out is never given back.
- The tests of lumeki ran on each prototype: 2,219 of 2,225 passed, and the 6 others are the scenario of `missing-parts` that expects a change to throw.
- One call across the border of WebAssembly took 4.1 to 5.0 nanoseconds through the wrapper of wasm-bindgen, and the same method of a JavaScript object 0.84. The measured test file called `appendChild` 1,722 times and `addEventListener` 4,152 times.
- React sets properties of its own on the nodes that it makes, and reads them from the target of an event.

## Goals / Non-Goals

Goals:

- A test changes the tree with the methods that React and the measured test use, and reads the tree as it stands.
- A page that no test changes holds the memory that it holds today, and reading it stays within the CPU time that the spec `parsing` requires.
- What is taken out is given back.

Non-Goals:

- Setting `innerHTML`, events, a window, focus, style: later units.
- Live lists.
- Each change that a browser has.

## The parts

| Part | What it does |
| --- | --- |
| `src/page.ts` | The questions that a page answers: the kind, the name, the parent, the siblings and the children of a node, its attributes and its text, what is inside it, and which of two nodes comes first |
| `src/page-of-a-table.ts` | Answers them from the table of the parser, as `Page` does today |
| `src/linked-node.ts` | A node of a changed page: its kind, its name or its text, its attributes, and its links to its parent, its siblings and its first and last child |
| `src/page-of-linked-nodes.ts` | Answers the questions from such nodes, and changes them: puts a node in, takes it out, sets an attribute and a text, makes an element and a text |
| `src/nodes/changes.ts` | What the DOM Standard asks before a change: the names it refuses, the insertions it refuses, the order of what `append` puts in |
| `src/nodes/nodes-of-a-page.ts` | Turns the page of a table into linked nodes at the first change, and keeps each node object that a test holds pointing at its node |

## Decisions

### A changed page is nodes that hold their own links

- After the first change, and for each node that a test makes, a node is an object with its links, its attributes and its text. There is no table and no map of such nodes: the document reaches its nodes through the links, and the runtime collects what nothing reaches.
- Reason: giving back what is taken out is then the work of the garbage collector. With rows, lumeki would have to know when no test holds a node any more before it uses the row again, which is a collector of its own, and a row that is used again too early turns a node that a test holds into another node.
- Rejected: rows that can grow, which never gave back (475 kilobytes for each 1,000 elements, 1.6 times the memory of jsdom on a load with removals).

### A page stays the table until its first change

- `parse` gives the table as today. The first change of a page makes linked nodes of each of its rows, once, and the page is asked through them from then on.
- Reason: most tests read a page and change nothing, and the table holds 11,000 nodes in 1.51 megabytes where linked nodes take 2.44. The code that reads the table exists and has its tests.
- What it costs: each of the 20 questions is answered twice, by the table and by the linked nodes. Each test of a scenario that reads runs on both kinds of page.
- Rejected: every page as linked nodes from the start. It is one way to answer in place of two, it keeps the requirement of the costs (0.25 of the CPU and 0.12 of the memory of jsdom), and it costs 0.9 megabytes more for a page of 11,000 nodes that nothing changes. It stays open as a later simplification: nothing that a test sees differs between the two.

### The selectors and the forms ask the page and do not know its kind

- What they hold of a node is a value that the page understands: a row of the table, or a linked node. They ask the page for everything else.
- Reason: the selectors then keep their structure, and of the forms only the state of the fields changes, which is kept under that value.
- Two selectors change what they find, because a test can now make trees that the parser never gives: `:empty` passes over a text without data, and the selectors that end in `-of-type` compare the namespace with the name.

### A node object keeps its identity through the first change

- The first change gives each node object that exists its linked node in place of its row. The state of the fields moves with it.
- Reason: a test holds nodes across a change, and React finds its own properties on them.

### The tree is changed in TypeScript

- The linked nodes and each change are TypeScript. The parser stays the only Rust, and this unit does not change it.
- Reason: a node has to be an object of JavaScript, since a test and React set properties on it and compare it by identity. A tree in Rust would be reached across the border of WebAssembly at each call, 5 times the cost of a call in JavaScript, and its memory would be given back by lumeki and not by the runtime.

### Lists stay copies

- `children`, `childNodes`, `attributes`, `classList`, and the `elements` and `options` of a form are made at each read and do not follow a later change.
- Reason: they are so today, and neither React nor the measured test keeps one across a change. A live list holds on to the node that it was read from and is asked through it at each use.
- What it costs: a test that keeps a list across a change reads the old one. A browser gives the new one.

### A part of the document that was taken out throws

- `documentElement`, `head` and `body` throw an error that names the part when a test took it out. A browser gives `null`.
- Reason: the types say that the three are elements, as the types of a browser do, and a value that breaks its type fails later and elsewhere.

### What stays refused says so by name

- A change that this unit does not hold throws the error of `missing-parts` with the name of the member, as today. Its message no longer says that lumeki changes no document.

### A page counts as changed from the first node that a test makes

- `createElement`, `createElementNS` and `createTextNode` turn the page into linked nodes, also when the node is put nowhere.
- Reason: a node that a test makes is a linked node of that document, and a document that held the table beside linked nodes would answer each question in a third way.
- What it costs: a test that makes a node and never puts it in pays for a changed page. The scenario "A node that is made and put nowhere" bounds it.

### A refusal follows the DOM Standard, also where the tree does not stay

- A call with one node checks before it changes, and a refusal leaves the tree as it was. `append` with more than one node or text takes each node out of its parent first, as the standard does, so a refusal leaves those nodes outside the tree that they stood in.
- Reason: the proposal promises the tree that a browser gives. jsdom does the same.
- Rejected: leaving the tree as it was in each case, which is simpler to say and differs from a browser where a test can see it.

### A value that is no text is made a text

- `setAttribute`, `createTextNode` and the setters of `textContent` and `nodeValue` make a text of a number, and the two setters take `undefined` as `null`, as a browser does.
- Reason: React and code of an app give numbers to these. The members of the spec `forms` go on refusing a value of another kind, since a wrong kind there is a mistake of a test.

### The state of a field is read anew

- After a change the state of a field is what the spec `forms` gives for the tree and the attributes as they stand, with what a test set on the field kept. A browser keeps a state of its own through a change.
- Reason: a state that follows each insertion belongs to the unit of the forms on a changing page, with `reset` and the names of a form. Until then one rule says what a test gets, and the proposal names the cases where it differs from a browser.
- What it costs: what a browser keeps true of several fields together does not hold through a change of the tree or of an attribute, against what the spec `forms` says of a page. The build and its review showed it: `selectedIndex` is -1 after the chosen option was taken out, where jsdom gives 0; two options stay selected after `multiple` was removed; two radio buttons stay checked after one was given the name of the other.
- The form object itself fixes the names and the places of its fields when it is first reached, and a field that is put in, taken out or renamed later does not change them. `elements` is read anew each time and follows.
- Rejected: a rule at reading that makes the choices agree. It needs to tell an option that was taken out from a `selectedIndex` that a test set to -1, which is the state that a browser keeps, and that unit builds it.

### What a form holds for the names of its fields goes with it

- A form and each list of fields make the object that refuses the names of their fields for themselves. No module keeps such objects.
- Reason: a module kept one for each set of names that was ever read, which was a fixed cost on a page that does not change, and grew without an end on one that does: 89 megabytes after one form was given 1,000 fields with `elements` read after each.
- What it costs: a read of `elements` of a form of 10 fields took 9.2 to 9.8 microseconds where it took 3.4.

### A value that JavaScript refuses to make a text of is refused before the change

- The text of a value is made before the node is changed, and a symbol throws a `TypeError` as an object without a prototype does. A browser refuses both.

### A name with a prefix is not held

- `createElementNS` with a name such as `svg:rect` throws the error of a part that is not held. A browser gives the element `rect` with the prefix `svg`.
- Reason: lumeki holds no prefix of an element, and an element whose name held the colon would be found by no selector that a browser finds it with. React gives names without a prefix.

### The content of a template is a fragment of the page

- Putting `content` of a template into the page moves its children in, as the standard says of a fragment. Its `ownerDocument` stays the document of the page, where a browser gives it a document of its own.
- Reason: a test sees the children arrive in either case, and lumeki has one document for a page.

### A form that a test made is a form

- `new FormData` takes a `form` that `createElement` gave. The spec `forms` refused each form that `parse` did not give, when `parse` was the only way to a form.

### The types of a call follow what it gives

- `createElement` has, for TypeScript, the class of its tag where the package exports one, and `appendChild`, `insertBefore` and `removeChild` the type of what they were given, as the types of TypeScript for the DOM have it.
- Reason: unlike a type that a test names for what a selector finds, these are true of each call. A test that was written for jsdom reads `value` of `createElement("input")` without `instanceof`.

### Changes and reads in turn are bounded loosely

- On the prototype, 300 turns of a change and five reads on a page of 11,000 nodes took 0.70 and 0.91 of the CPU time of jsdom in two runs, and on the code of this unit 0.8 to 1.3 in four runs on a busy machine. The scenario asks for less than twice.
- Reason: a ratio that near to 1 fails on a busy machine without a fault, and the bound is there to catch a read that makes the whole page anew after each change, which would cost many times as much.

## The units after this one

Each is proposed by itself: setting `innerHTML`, for which the parser parses a part of a page; the forms on a changing page, with the states of radios and options; events; a window; focus and selection; the least of style and layout.

## The questions of the levels

| Question | Answer |
| --- | --- |
| Which module owns the rule? | `changes.ts` owns what the DOM Standard refuses. The page of linked nodes owns the links, and no other module sets one |
| What is taken from outside, and what happens on a value that fails? | The names and the values that a test gives. A name that the standard refuses throws the error of the standard. A value that is no text is made a text, as a browser does |
| How far does a failure reach? | A change that is refused leaves the tree as it was. The checks run before the first link is set |
| What does a caller of before see? | The same values on a page that it does not change. `setAttribute`, `remove`, `append`, `appendChild`, `insertBefore`, `removeChild` and the setters of `textContent` and `nodeValue` no longer throw |

## Risks / Trade-offs

- [The two kinds of page answer one question differently] → Each test of a scenario of `reading`, `finding` and `forms` runs once on the table and once on linked nodes, and the scenario "A page after many changes" compares with jsdom after each change.
- [jsdom differs from the DOM Standard in a change] → Where the comparison finds one, the scenario follows the standard, and the test names the case that it leaves out of the comparison with its reason.
- [The first change of a large page costs the making of each node] → 11,000 nodes took 6 milliseconds more than reading alone. A test that changes a page of that size pays it once.
- [A node that a test holds keeps the whole subtree that it is in] → As in a browser.
- [Which radio and which option is chosen is read from the attributes each time] → After nodes are added it can differ from a browser, which keeps a state. The proposal names it as not settled here.

## Scenario review

One run searched 10 requirements with 38 scenarios, the 8 of `changing` and the 2 of `missing-parts`. It returned 58 clauses, 22 of them not shown in full or in part, and 14 behaviors.

A second run searched the three requirements of `changing` whose sentences the build changed: "A test makes nodes", "Reading follows the tree as it stands" and "A page costs less than it costs with jsdom, changed or not". It returned 32 clauses, 6 of them not shown in full or in part, and 5 behaviors.

Ended: 2026-12-25T02:57:06Z

A third run searched "Text is set" and "Reading follows the tree as it stands", whose sentences a review of the built code changed. It returned 21 clauses, 7 of them shown in part, and 2 behaviors.

Ended: 2026-12-25T03:33:32Z

Ended: 2026-12-25T04:12:49Z

Cut:

- Written: the spec `changing` with eight requirements, since it is new: "A test makes nodes", "A node is put in, moved and taken out", "Attributes are set and removed", "Text is set", "Reading follows the tree as it stands", "What a test holds stays what it was", "What is taken out is given back" and "A page that was changed costs less than it costs with jsdom".
- Split: "What is taken out is given back" stated the giving back and the costs beside jsdom. The costs became the requirement "A page that was changed costs less than it costs with jsdom" with the scenarios "A load of changes beside jsdom" and "A page of 11,000 nodes after one change".
- Taken out: the sentence "A page that no test changed SHALL cost what the spec `parsing` requires" of that requirement. The spec `parsing` requires it already, and no scenario of `changing` showed it.
- Renamed and reworded: "A change of the document throws" of `missing-parts` is "A change that is not held throws". Its two scenarios stay under their names, and "An assignment and a call" names members that stay refused.
- Reworded: "The types hold what is there" of `missing-parts` names the spec `changing` beside `forms`. Its six scenarios of the main spec stay under their names.
- Written: the scenario "A test that changes the tree" under that requirement, for the new clause.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| `createElementNS` for an element of HTML | | "An element of each kind and a text" names the namespace of HTML with the name `P` |
| The class of the tag for another tag than `input`, and for `createElementNS` | | "An element of each tag that has a class of its own" |
| A refused name given to `createElementNS` | | "A name that the standard refuses" |
| `new FormData` refuses a form that a test made | "also a form that a test made" of "Reading follows the tree as it stands", and the requirement "A button that cannot send a form is refused" of `forms`, which the unit modifies | "A form that a test makes" of `changing`, "A form that a test made" of `forms` |
| A node that is only made turns the page into its second kind | "changing it once or making one node for it", which allows it and bounds its cost | "A node that is made and put nowhere" |
| What `append` and `remove` return | | "Several nodes and texts at once", "A node that is taken out" |
| The content of a template that is put in is refused as a node of another document | "A fragment that is put in SHALL give its children, in their order, and be left empty" | "The content of a template" |
| A refused `append` of several nodes leaves them in place | The sentence on `append` of more than one node or text | "Several nodes of which one is refused" |
| `removeAttribute` with a name in capitals | | "A name in capitals and a value that is no text" |
| `textContent` of a fragment and `null` for it; `textContent` of a text, `nodeValue` of a comment, and `null` for each; a doctype, and `nodeValue` of the document and of a fragment | | "The text of an element and of a fragment", "The data of a text and of a comment", "A node that holds no text of its own" |
| A number or `undefined` for `textContent` throws | "A value that is no text SHALL be taken as the text that JavaScript makes of it, and `undefined` as `null`" | "A value that is no text" |
| "each member and each selector that reads" named more than the scenarios | The requirement lists what follows the tree: the relations, `textContent`, `innerHTML`, `outerHTML`, the attributes, the selectors, `getElementById`, `getElementsByTagName`, `getElementsByClassName`, `title`, the form of a field and the fields of a form | "A page after many changes" compares `innerHTML` and the two lists |
| `documentElement` and `head` that were taken out | | "A part of the document that was taken out" |
| A new radio button with `checked` takes the check from the one that stood there, as in jsdom, against the proposal | "The state of a field SHALL be what the spec `forms` gives for the tree and the attributes as they stand" | "A radio button that is put in before a checked one" |
| The `value` of a field whose `type` a test changed after it set the value differs from a browser | The same sentence. The proposal names the case among what this unit does not settle | "A radio button that is put in before a checked one" shows the rule |
| The same object for a node that the test made | | "A node that a test made" |
| The state `checked`, `selected` and `selectedIndex` that a test set | | "A node held before the first change" |
| The copies `attributes`, `classList`, `elements` and `options`; a kept `dataset` does not follow | "A list or a `dataset` that a test read SHALL stay the copy". The proposal names `dataset` among the copies | "Lists and a dataset read before a change" |
| A list that is out is given back while a test holds one of its items | "that no test reaches by holding it or a node of the tree that it is in" | "An item held while its list is out" |
| A page that nothing changes costs more than today | "A page that no test changed SHALL hold less than a tenth of the memory that jsdom holds for it" | "A page of 11,000 nodes that nothing changes" |
| Each read after a change goes through the whole page again | "Changing a page and reading it in turn SHALL take less than one and a half times the CPU time that it takes with jsdom", which the build later made "less than twice" | "Changes and reads in turn" |
| "unless the spec `changing` holds that change" | | "A change that is held" of `missing-parts` |
| "The state of a field that the spec `forms` lets a test set is no part of the document" | | "The state of a field" of `missing-parts` |
| `remove(0)` of a `select` takes the `select` out | "`remove` of a `select` that is given a number SHALL take out the option at that place" | "An option that a select takes out" |
| No other type for what `closest` finds | | "A test that names a type for what it finds" names `closest` |
| Setting `textContent` and `nodeValue` of a text, a comment and a fragment, and `null` | | "A test that changes the tree" |
| `createElement("input").value` and `appendChild(item).getAttribute` are refused by TypeScript | "`createElement` SHALL give, for TypeScript, the class of the tag", and the same sentence on `appendChild`, `insertBefore` and `removeChild` | "What a call that changes the tree gives" |
| Second run: the class of a made node for a tag without a class of its own, for an element of SVG and of MathML and for a text | | "An element of each kind and a text" compares the constructors |
| Second run: `content` of a `template` that a test made throws or is `null` | "`content` of a `template` that a test made SHALL be one empty fragment, the same at each read, that takes nodes" | "A template that a test makes" |
| Second run: "in the order of the tree as it stands" for two elements of one id and two titles, after one was put in and taken out | | "The first of two with one id and of two titles" |
| Second run: the state of a field for a value, an option and a `textarea`, after an attribute or the content changed, and "with what a test set on the field kept" | | "The state of a field after its attributes and its content change" |
| Second run: `document.body` goes on throwing after the body was put back or a new one put in | "`documentElement`, `head` and `body` SHALL be the part that the tree holds as it stands" | "A part of the document that is put back" |
| Second run: the attribute `form` of a field is passed over | "A field SHALL have the form that the spec `forms` gives it for the tree and the attributes as they stand" | "A field whose attribute form is set" |
| Second run: a page that is changed and read in turn holds more memory than with jsdom | "and the page SHALL hold less than half of the memory after it" | "Changes and reads in turn" |
| Third run: a fragment set to the empty text and to `null`; `nodeValue` of a comment, `null` and `undefined` for each of the two members of a text and of a comment | | "The text of an element and of a fragment", "The data of a text and of a comment", "A value that is no text" |
| Third run: the order of two nodes without a common root, asked from the second one | | "Nodes that are in no document" asks from both |
| Third run: `documentElement` where the tree holds it; `head`; the first of two of one name | | "A part of the document that is put back", "An element of the name body that is no body of the document", "The first of two bodies, and a frameset" |
| Third run: a field that stands in no document keeps the form that its attribute `form` names | "A field that stands in no document SHALL have the form around it, whatever its attribute `form` says" | "A field with the attribute form that stands in no document" |
| Third run: `document.body` of a page of frames throws after a change, against the spec `reading` | "for `body` the first that is a `body` or a `frameset` of HTML" | "The first of two bodies, and a frameset" |

Asked:

- None was asked of a team member. The DOM Standard, the proposal and a measurement answered each behavior that no sentence spoke of, and the section Decisions holds each answer with its reason: the first node that is made, the refusal of `append`, a value that is no text, the state of a field, the content of a template, the types of a call, and the bound of changes and reads in turn.

Dropped:

- "A member of a field that a browser writes into an attribute is one", for `value` of a hidden field, of a checkbox, of a radio button and of a button: the scenario "Setting it" of the spec `forms` shows it.
- The CPU time of one change of a page of 11,000 nodes by itself, and of reading a changed page by itself: "A page of 11,000 nodes after one change" bounds the sum of parsing, changing and reading at half of jsdom, and the requirement now says so in those words.
- Second run: "A page counts as changed from the first node that a test makes for it" had no scenario. The sentence is gone: the requirement now bounds "changing it once or making one node for it" in one clause, which "A node that is made and put nowhere" shows.
- Second run: the sentence that what the spec `forms` says of a group and of a `select` together is not kept through a change. It requires nothing of the code: it takes a case out of what `forms` requires, and the unit of the forms on a changing page takes the sentence away.
- Second run: a page that no test changed takes more CPU time than today. The proposal now gives the measured 0.23 beside 0.20, and the spec `parsing` bounds that time at half of jsdom.

Not searched: each scenario and each sentence that the table Added names, and the delta of the spec `forms`.

## How it is tested

- Each scenario has a test of its name.
- "A page after many changes" makes its changes with a generator that is given a seed, as the comparisons over random pages of the specs `finding` and `forms` do.
- The scenarios of the costs measure in a process of their own, as those of `parsing` do, and run the collector before they read the memory.
- The tests of the scenarios that read run on both kinds of page: the files of tests are given a way to parse that changes the page once before the test reads.
