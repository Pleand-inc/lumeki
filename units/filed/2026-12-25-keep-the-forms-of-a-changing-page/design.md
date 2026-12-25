# Design

## Context

The unit `fill-the-forms-of-a-page` gave a field its state on a page that `parse` gave: `src/forms/` works the state out from the tree and the attributes at each read, and holds what a test set in three maps, of values, of checked fields and of selected options. The unit `change-the-tree-of-a-page` let a test change the tree, and left the state read anew after a change: the spec `changing` says that what holds of several fields together is not kept through a change.

Facts that were measured on 2026-12-25, with scripts that are not part of the repository.

- 6,000 sequences of up to 12 steps, 2,000 for each of three seeds, on four pages of fields. A step makes a node, puts one in or takes one out, sets or removes an attribute, sets or adds a text, sets `value`, `checked`, `selected` or `selectedIndex`, or clicks. After each step `value` and `checked` of each `input`, `value` of each `textarea`, `value` and `selectedIndex` of each `select`, `selected` of each option, the form of each field and the entries of each form were read.
- The same answers as a Chromium 160 (the headless shell 160.0.8195.19) in each read of a sequence: lumeki in 4,479, jsdom 31.3.0 in 4,844, and a model of the steps of the HTML Standard of 21 December 2026, of 473 lines, in 5,807.
- Where lumeki differs, by what the read is about: radio buttons 784, options 737, values 22, entries or validity alone 12, the form of a field 0.
- Where jsdom differs from Chromium: entries or validity alone 519, radio buttons 353, options 223, the form of a field 171, values 14.
- 34 rules were read from the Standard, each with its sentences. 31 of them depend on what happened before, so no read of the tree as it stands answers them.
- Where Chromium answers otherwise than the model of the Standard, in 62 scenarios that were asked of it one by one: setting `selected` of an option to the state that it has does nothing, where the Standard marks the option as written; a radio button that another one unchecked counts as written; of several checked radio buttons or selected options that one part brings, the last stays, where the model keeps the first; a disabled option that is put in does not make the `select` choose; `size` makes it choose only when the number changes; the attribute `disabled` of an `optgroup` makes it choose.
- More that the same Chromium answered, in 43 more scenarios: setting `checked` to the state that the field has counts as written; `multiple` of an email that comes or goes leaves the value as set, also where it cleaned nothing; a radio button that the page left unchecked beside a later checked one counts as unchecked by another; in a part that stands in no document, a radio button without a form unchecks the others when it is checked, and not when it is put in, renamed or given the type; a form that stands in no document holds a group as one in a document does.
- A page that no test changed is held against jsdom by the spec `forms`. One place was met where that Chromium answers otherwise on such a page: it takes a line break out of an address of an email with `multiple`, and the spec leaves it there.
- An `input` that goes from text to month, week, time or a local date and time with the value `x`, and to text again, has the empty value in that Chromium, one through range has `50`, and one through color `#000000`: the value is cleaned by rules of types that lumeki does not hold.
- The levels of design that this change touches are the code and the architecture: who owns the state of a field, and which change writes it. The domain read is the HTML Standard on forms.

## Goals / Non-Goals

Goals:

- A page of fields that a test changed answers as a Chromium does, in the reads that the sequences make.
- A page that no test changed costs what it costs today.

Non-Goals:

- A member that lumeki does not hold today.
- The names of the fields of a form after a test reached it, and a form that only the parser of a browser ties to a field.

## The parts

- `src/forms/state.ts` holds, for a field, its state and whether something wrote it.
- A module of `src/forms/` for each kind of state holds the steps that a change calls: a type that changed, an attribute that came or went, a radio button that came into a group, a `select` that chooses anew.
- `src/page-of-linked-nodes.ts` calls the steps where it puts a node in, takes one out, and sets or removes an attribute.

## Decisions

### A changed page is held against Chromium

- The answer of lumeki after a change is the one that Chromium gives. Where lumeki gives another one, the file of the sequences names the sequence and the reason.
- Reason: the specs say of a field that it answers as in a browser, and a test of a screen is written to tell what a person meets in one. One reference leaves no case in which two disagree.
- Rejected: the HTML Standard where Chromium leaves it. The model of it is a reading, and it differs from Chromium in 193 of the 6,000 sequences.
- Rejected: jsdom. It differs from Chromium in 1,156 of the 6,000 sequences.
- Cost: a test that passed with jsdom on an answer that Chromium does not give gets another answer.

### A choice, an option and a value are states that named steps write

- Whether a field is checked, whether an option is selected and the value of an `input` are held for each field, with whether something wrote them. A change of the page calls the step that the Standard names for it, and no read works a state out from the tree.
- Reason: 31 of the 34 rules depend on what happened before, such as which radio button was put in last.
- Rejected: working the state out at each read and mending the cases. Each of the 1,521 sequences is a case, and the rules that explain them are steps.

### The states are written when a page becomes nodes

- A page that `parse` gave is read from its table as today, with the three maps of what a test set. When the first change turns it into nodes, each `input` and each option gets its state, from what the table gave and from the maps, and a `textarea` whose value a test set keeps that value. A `textarea` that no test wrote holds no state: its value is the texts of its children at each read.
- The state of a field of a page of nodes stands on its node, and not in a map of the page by the node. Reason: a map by the node kept its entries after the nodes were collected, and the test of the memory that a page of forms keeps failed with 142 KB where its limit is 100.
- Reason: a page that no test changes pays nothing, and a page has no history before its first change: what the parser built is what the steps give for a tree that was put in at once.
- Cost: the first change of a page reads each field once more.

### One place calls the steps

- The page of linked nodes calls the steps in the four places where it changes the tree or an attribute. `innerHTML`, `append`, `remove` and the others reach the steps through them.
- Reason: a way to change the tree that is added later cannot leave the steps out.
- The steps run after the tree stands as the change leaves it, for each field of the part in the order of the tree. Reason: the group of a radio button and the options of a `select` are read from the tree as it stands.

### What Chromium does beside the Standard is named

- Each place where the answers follow Chromium and no sentence of the Standard is a sentence of the spec `forms` of its own, with its scenario: a set of `selected` to the state that the option has, which does nothing for an option of a `select` and writes the state of an option of none, the attribute `selected` that goes from an option that is not selected, a radio button that another one unchecked, the last of several that one part brings, a disabled option that is put in, the number of `size`, and the `disabled` of an `optgroup`.

### The steps run on the tree as a change leaves it

- A change of the tree is one step for the fields: the groups and the forms are read before it and after it, and not while it goes.
- While a form that holds a checked radio button which names it is taken out, Chromium leaves that button without a form for a moment, and it unchecks the others without a form then. lumeki does not: 2 of the 6,000 sequences end otherwise for it, and the file of the answers names both with this reason.
- Reason: the moment is how Chromium takes a part out, node by node, and no sentence of the Standard. Following it would have each change of the tree run the steps for each node in the order of Chromium.
- Reason: a reader who knows the Standard would take each for a fault.

### The sequences are a test, and a browser is not

- The generator of the sequences is a file of the tests, and the answers of Chromium for them are a file beside it, which names the version of the browser. A script of the repository writes that file again with a Chromium that the person who runs it has. No test starts a browser.
- Reason: the tests of lumeki run where no browser is, which is what lumeki is for. A scenario holds one case, and the sequences hold the cases that nobody thought of.
- A sequence in which lumeki answers otherwise stands in the file with its reason, and the test holds lumeki to its own answer there, so that the list cannot grow unseen.
- No sequence sets `innerHTML`. In a trial of 10,000 sequences with one such set each, which the repository does not keep, lumeki answered otherwise where the parser of Chromium ties the new fields to a form, which the spec `forms` leaves out, and in two sequences on an option that the set took out of its `select`. One of the two is the set of `selected` to the state that the option has, which the spec now holds. The cause of the other was not looked for.

### A field that leaves a type that is not held is refused

- Setting the attribute `type` of a month, a week, a time, a local date and time, a range or a color to another type throws. Setting such a type on a field does not.
- Reason: the value after that change comes from the rules of those types, which lumeki does not hold, and the spec `missing-parts` has a test never pass because lumeki lacks a part.
- Rejected: keeping the value that the field had. It is `x` where a browser has the empty text.
- Rejected: holding the rules of the six types here. `value` of those types throws today, and holding them is a unit of its own.

### The members come in a unit after this one

- This unit adds no member of a field or of a form.
- Reason: a member that writes, such as `defaultChecked` or `reset()`, calls the steps of this unit. With the steps in place, each member is a line that calls one.

## The units after this one

- The members of a field and of a form that write: `defaultValue`, `defaultChecked`, `defaultSelected`, `name`, `type`, `multiple`, `size`, `rows`, `value` of a field without a text of its own, `reset()`, `namedItem`, and the names of a form after a change.
- `requestSubmit()`, `submit()` and the events of a field belong to the unit of events.

## The questions of the levels

- Code, the responsibility of a module: a module of `src/forms/` owns one kind of state and its steps. The page calls, and knows no rule of a field.
- Code, values from outside: the file of the answers is read by the test through a schema.
- Architecture, who owns the data: the page of linked nodes owns the state of its fields. A field that stands in no document has its state too, since a test makes a field before it puts it in.
- Architecture, partial failure: a step throws nothing. A change that the DOM refuses throws before the tree changes, and no step has run then.

## Risks / Trade-offs

- A change costs more: each node that is put in or taken out is looked at for fields. The scenarios of the spec `changing` on what a change costs beside jsdom stay and have to pass.
- The answers are those of one version of one browser. A later version may answer otherwise, and the file of the answers is then written again.
- The sequences read what their generator reads. A rule that no sequence and no scenario reaches is not held.
- The sequences of the measure held steps that lumeki refuses today, such as `reset()`. The generator of the tests makes the steps that this unit holds.

## Scenario review

Searched: 13 requirements and 74 scenarios, of the four modified requirements the sentences and the scenarios that differ from the main specs. The run returned 78 clauses, 25 of them not shown, 17 of those in part, and 7 behaviors. Each behavior was asked of the Chromium 160 before it was sorted.

Ended: 2026-12-25T08:21:02Z

A second run searched the three requirements whose sentences changed after the build, "An option is selected as in a browser", "The attribute selected writes an option that no test wrote" and "A choice keeps its state through every other change": 31 clauses, 4 of them not shown, 2 of those in part, and 2 behaviors.

Ended: 2026-12-25T10:52:06Z

Cut:

- Reworded: the three requirements of the spec `forms` on a value, a choice and an option say that each is a state and name the requirements that write it at a change. Each scenario that the main spec holds stays under its name, word for word, which a script compared.
- Written: "An element inside a textarea" under "A field of text has the value of a browser", for the clause that the default value of a `textarea` is the texts that are its children.
- Written: "An option that is set to the state that it has" under "An option is selected as in a browser", for the clause that such a set does nothing.
- Split: what a change of the type does to a value is two requirements, "A type without a text of its own takes the value into the attribute" and "A change of the type cleans the value".
- Split: what makes a `select` choose anew is two requirements, one on its options and one on `multiple` and `size`.
- Taken out: a requirement "An option keeps its state through every other change". Its one behavior that no other requirement held, a `select` of three lines that loses its selected option, is a scenario of "A select chooses anew when its options change", and the rest is the clause "and in no other way" of "An option is selected as in a browser".
- Reworded: the scenario "A radio button that is put in before a checked one" of the spec `changing` gives the answer of a browser, under its name.
- Written: "The fields of a page after many changes" under "Reading follows the tree as it stands" of the spec `changing`.
- Written: "A size that gives the number that the select had", for the clause that `size` makes a `select` choose when its number changes.
- Reworded after the build: "An option is selected as in a browser" said that setting `selected` to the state that the option has does nothing. It says so of an option of a `select`, and that such a set writes the state of an option of no `select`. Written: the scenario "An option of no select that is set to the state that it has".
- Reworded after the build: "The attribute selected writes an option that no test wrote" said that the `select` chooses anew when the attribute goes. It says so of an option that is selected, and that nothing changes for one that is not. Written: the scenario "The attribute goes from an option that is not selected".
- Reworded after the build: "A choice keeps its state through every other change" said that a checked radio button that is taken out unchecks none. It leaves out the one that gets another form by that, which "A checked radio button that comes into a group unchecks the others" holds. Written under that requirement: the scenario "A form that is taken out with its radio buttons".
- Reworded after the build: the scenario "Each type that is not held" of "A field that leaves a type that is not held is refused" has the name "A field of each type that is not held changes its type", since a scenario of the main spec `forms` has the first name.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| `defaultValue` of a `textarea` that holds an element | | "An element inside a textarea" reads `defaultValue` too |
| A click writes the state of a choice; the attribute that goes from a box that a test checked | | "A box that a test checked or clicked" |
| A group is the radio buttons of one tree | | "Radio buttons of a part that stands in no document" |
| The name of a group is not empty | | "Radio buttons without a name" |
| `value` of a `select` writes the state, and the `select` does not choose anew after it | | "A value that no option has" |
| Choosing anew beside a disabled first option, and in a `select` with `multiple` | | "A select that chooses anew beside a disabled option, and one with multiple" |
| A change of an option in no other way: an attribute `selected` that is there | "setting an attribute `selected` that is there SHALL change no state" | "An attribute that is there" |
| Each type without a text of its own from a field of text, and not hidden alone | | "Each type without a text of its own", each on a field of its own |
| The empty text for a field without the attribute `value` | | "A box without the attribute value becomes a text" |
| The cleaning after the attribute `type` was removed | | "A type that is removed" |
| The cleaning after `multiple` went, and for a value that no test set | | "Multiple goes from a mail with a line break inside an address", "A mail that no test set" |
| A name that is set where there was none | | "A name where there was none" |
| The checked one that is given another type | | "The checked one becomes a box" |
| An unchecked one that is taken out and put back | | "An unchecked one moves", on its third page |
| An option that a test chose by `selectedIndex` | | "An option whose state a test wrote", in its third `select` |
| The attribute `disabled` of an `optgroup` that goes | | "A group that is no longer disabled" |
| A `size` that is no number | | "A size that gives the number that the select had", with `x` |
| A value that goes through a month, a range or a color and comes back as it was | The requirement "A field that leaves a type that is not held is refused", for the purpose of the spec `missing-parts` | "Each type that is not held", "A text that becomes a range" |
| A mail that no test set gets its spaces back when `multiple` goes | "SHALL count from then on as set by a test" | "A mail that no test set", "A mail whose value needs no cleaning" |
| A radio button that the page left unchecked is checked by its attribute | "A radio button that the page itself left unchecked beside a later one with `checked` counts as unchecked by another" | "A radio button that the page left unchecked" |
| The attribute does not check a radio button beside one that a test checked | "and one that was never checked does not" | "A radio button that was never checked" |
| Two checked radio buttons of a form that stands in no document stay checked | "put into a document or into a form" | "A form that stands in no document" |
| A write to an option in a `datalist` reaches the options of the `select` | "SHALL change no option of the `select`" | "A write to an option in a datalist" |
| Second run: a `select` chooses anew "with none selected", and otherwise nothing changes | | "A select that chooses anew with an option selected" |
| Second run: a change of the page writes the state of an option "in no other way" | | "A change of the page that writes no state" |
| Second run: an unchecked radio button becomes checked when the checked one of its group gets another form by its attribute `form` | "A radio button that is not checked stays so when the checked one leaves its group" of the proposal | The sentence names "given another form"; "The checked one gets another form" |
| Second run: a checkbox that a test checked is unchecked again when it is moved or its type changes | "Whether an `input` is checked stays through a change of the page" of the proposal | The sentence on an `input` that is no radio button; "A box that a test checked moves and changes its type" |

Asked:

- None was asked apart. The six behaviors on a mail, on radio buttons and on an option in a `datalist` are answered by the decision "A changed page is held against Chromium", and the one on a type that is not held by the decision "A field that leaves a type that is not held is refused". Both stand for approval with the proposal.

Dropped:

- "A change of the type of an `input` SHALL change both as the requirements say": the scenarios of the two requirements that it names show it.
- "and in no other way" of a choice: the scenarios of "A choice keeps its state through every other change" show it.
- "the `select` SHALL choose anew" when the attribute `selected` comes, and when `multiple` comes: taken out of the sentences, since an option is selected at that moment and a `select` with `multiple` changes nothing when it chooses. "Multiple comes" shows that no option changes.
- A name that is removed as a way into a group, and "setting an attribute `checked` that is there": taken out of the sentences. A radio button without a name is in no group, and a field that nothing wrote has the state of its attribute.
- "for which the `select` is the nearest around them": "A select that a test puts into a select" of the spec `changing` shows it.
- A number with the value `abc` that becomes a hidden field and a text has the value `abc`: the sentence of "A type without a text of its own takes the value into the attribute" allows it, and the sentence that stood against it now speaks of a field of text that becomes a field of text of another type. "A number that becomes a hidden field and a text" shows it.

- Second run: "A change of the page SHALL write the state as the requirements … say" of an option, for the two requirements on a `select` that chooses anew: the scenarios of those two requirements show it.
- Second run: "unless it gets another form by that" of a checked radio button that is taken out: "A form that is taken out with its radio buttons" of "A checked radio button that comes into a group unchecks the others" shows it.

Not searched: the requirements "The attribute multiple of a mail cleans its value and sets it" and "A field that leaves a type that is not held is refused", the sentences that the review reworded, and the scenarios that it added, those of the second run among them.

## How it is tested

- Each scenario of the deltas has a test. The answers of the scenarios on a changed page were asked of the Chromium 160 one by one before they were written.
- The sequences run in the scenario "The fields of a page after many changes".
- The tests that exist stay and pass, but the test of the scenario "A radio button that is put in before a checked one", whose answer changes.
