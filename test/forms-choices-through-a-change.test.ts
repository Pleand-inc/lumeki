import assert from "node:assert/strict";
import { test } from "node:test";

import { HTMLFormElement, HTMLInputElement, parse } from "lumeki";
import { allIn, firstIn, inputsOf } from "lumeki/test/fields";
import { madeIn, putBefore, radioMadeIn } from "lumeki/test/made-elements";

const radio = '<input type="radio" name="r">';
const checkedRadio = '<input type="radio" name="r" checked>';
const checked = { checked: "" };

function pageOf(html: string) {
  const document = parse(html);
  return { document, inputs: allIn(document, "input", HTMLInputElement) };
}

function partWithTwo(attributes: Record<string, string>) {
  const document = parse("");
  const part = madeIn(document, "div");
  const inputs = [
    radioMadeIn(document, attributes),
    radioMadeIn(document, attributes),
  ];
  for (const input of inputs) part.append(input);
  return { document, part, inputs };
}

function assertAreChecked(
  inputs: readonly HTMLInputElement[],
  expected: readonly boolean[],
) {
  assert.deepEqual(
    inputs.map((input) => input.checked),
    expected,
  );
}

test("forms: Radio buttons of a part that stands in no document", () => {
  const { inputs } = partWithTwo({});
  inputs[0].checked = true;
  assertAreChecked(inputs, [true, false]);
  inputs[1].checked = true;
  assertAreChecked(inputs, [false, true]);
});

test("forms: Radio buttons without a name", () => {
  const inputs = inputsOf(
    '<form><input type="radio"><input type="radio"><input type="radio" name=""><input type="radio" name=""></form>',
  );
  for (const input of inputs) input.checked = true;
  assertAreChecked(inputs, [true, true, true, true]);
});

test("forms: A box that no test wrote, and one that a test wrote", () => {
  const [box] = inputsOf('<input type="checkbox">');
  box.setAttribute("checked", "");
  assert.equal(box.checked, true);
  box.removeAttribute("checked");
  assert.equal(box.checked, false);
  box.checked = false;
  box.setAttribute("checked", "");
  assert.equal(box.checked, false);
});

test("forms: A box that a test checked or clicked", () => {
  const [set, clicked] = inputsOf(
    '<input type="checkbox" checked><input type="checkbox">',
  );
  set.checked = true;
  set.removeAttribute("checked");
  clicked.click();
  clicked.click();
  clicked.setAttribute("checked", "");
  assertAreChecked([set, clicked], [true, false]);
});

test("forms: The first radio button of a group gets the attribute", () => {
  const inputs = inputsOf(radio + checkedRadio);
  inputs[0].setAttribute("checked", "");
  assertAreChecked(inputs, [true, false]);
  inputs[1].setAttribute("checked", "checked");
  assertAreChecked(inputs, [true, false]);
});

test("forms: A radio button that another one unchecked", () => {
  const inputs = inputsOf(radio + checkedRadio);
  inputs[0].checked = true;
  assertAreChecked(inputs, [true, false]);
  inputs[1].removeAttribute("checked");
  assertAreChecked(inputs, [true, false]);
  inputs[1].setAttribute("checked", "");
  assertAreChecked(inputs, [true, false]);
});

test("forms: A radio button that the page left unchecked", () => {
  const inputs = inputsOf(checkedRadio + checkedRadio);
  inputs[0].removeAttribute("checked");
  assertAreChecked(inputs, [false, true]);
  inputs[0].setAttribute("checked", "");
  assertAreChecked(inputs, [false, true]);
});

test("forms: A radio button that was never checked", () => {
  const inputs = inputsOf(radio + radio);
  inputs[0].checked = true;
  inputs[1].setAttribute("checked", "");
  assertAreChecked(inputs, [false, true]);
});

test("forms: The attribute in a part that stands in no document", () => {
  const { inputs } = partWithTwo({});
  inputs[0].checked = true;
  inputs[1].setAttribute("checked", "");
  assertAreChecked(inputs, [false, true]);
});

test("forms: A radio button that is put in", () => {
  const page = `<form>${radio}${checkedRadio}</form>` as const;
  const withTheAttribute = pageOf(page);
  const marked = radioMadeIn(withTheAttribute.document, checked);
  putBefore(withTheAttribute.inputs[0], marked);
  assertAreChecked([marked, ...withTheAttribute.inputs], [true, false, false]);

  const setByATest = pageOf(page);
  const set = radioMadeIn(setByATest.document);
  set.checked = true;
  putBefore(setByATest.inputs[0], set);
  assertAreChecked([set, ...setByATest.inputs], [true, false, false]);

  const unchecked = pageOf(page);
  const plain = radioMadeIn(unchecked.document);
  putBefore(unchecked.inputs[0], plain);
  assertAreChecked([plain, ...unchecked.inputs], [false, false, true]);
});

test("forms: A part with two checked radio buttons", () => {
  const { document, part, inputs } = partWithTwo(checked);
  assertAreChecked(inputs, [true, true]);
  document.body.append(part);
  assertAreChecked(inputs, [false, true]);
});

test("forms: A form that stands in no document", () => {
  const document = parse("");
  const form = madeIn(document, "form");
  const inputs = [
    radioMadeIn(document, checked),
    radioMadeIn(document, checked),
  ];
  for (const input of inputs) form.append(input);
  assertAreChecked(inputs, [false, true]);

  const another = partWithTwo(checked);
  madeIn(another.document, "form").append(another.part);
  assertAreChecked(another.inputs, [false, true]);
});

test("forms: A name or a type in a part that stands in no document", () => {
  for (const { attributes, name, to } of [
    { attributes: { name: "q" }, name: "name", to: "r" },
    { attributes: { type: "checkbox" }, name: "type", to: "radio" },
  ]) {
    const document = parse("");
    const inputs = [
      radioMadeIn(document, { ...checked, ...attributes }),
      radioMadeIn(document, checked),
    ];
    madeIn(document, "div").append(...inputs);
    inputs[0].setAttribute(name, to);
    assertAreChecked(inputs, [true, true]);
  }
});

test("forms: A name that brings a radio button into a group", () => {
  const inputs = inputsOf(
    `<form><input type="radio" name="q" checked>${checkedRadio}</form>`,
  );
  for (const name of ["r", "q"]) {
    inputs[0].setAttribute("name", name);
    assertAreChecked(inputs, [true, false]);
  }
});

test("forms: A name where there was none", () => {
  const inputs = inputsOf(
    `<form><input type="radio" checked>${checkedRadio}</form>`,
  );
  inputs[0].setAttribute("name", "r");
  assertAreChecked(inputs, [true, false]);
  inputs[0].removeAttribute("name");
  assertAreChecked(inputs, [true, false]);
});

test("forms: A form that a radio button gets", () => {
  const page =
    `<form>${checkedRadio}</form><form id="g">${checkedRadio}</form>` as const;
  const named = inputsOf(page);
  named[0].setAttribute("form", "g");
  assertAreChecked(named, [true, false]);

  const moved = inputsOf(page);
  putBefore(moved[1], moved[0]);
  assertAreChecked(moved, [true, false]);
});

test("forms: A form that comes or goes elsewhere", () => {
  const coming = pageOf(
    `<input type="radio" name="r" form="g" checked><form>${checkedRadio}</form>`,
  );
  assertAreChecked(coming.inputs, [true, true]);
  firstIn(coming.document, "form", HTMLFormElement).setAttribute("id", "g");
  assertAreChecked(coming.inputs, [true, false]);

  const going = pageOf(
    `<input type="radio" name="r" form="g">${checkedRadio}<form id="g"></form>`,
  );
  going.inputs[0].checked = true;
  assertAreChecked(going.inputs, [true, true]);
  firstIn(going.document, "form", HTMLFormElement).remove();
  assertAreChecked(going.inputs, [true, false]);
});

test("forms: A form that is taken out with its radio buttons", () => {
  const { document, inputs } = pageOf(
    `<form><input type="radio" name="r" form="g" checked>${checkedRadio}</form><form id="g"></form>`,
  );
  assertAreChecked(inputs, [true, true]);
  const form = firstIn(document, "form", HTMLFormElement);
  form.remove();
  assert.equal(inputs[0].form, form);
  assertAreChecked(inputs, [true, false]);
});

test("forms: A box that becomes a radio button", () => {
  const inputs = inputsOf(
    `<form><input type="checkbox" name="r" checked>${checkedRadio}</form>`,
  );
  for (const type of ["radio", "checkbox"]) {
    inputs[0].setAttribute("type", type);
    assertAreChecked(inputs, [true, false]);
  }
});

test("forms: The checked one leaves", () => {
  const page = `<form>${checkedRadio}${checkedRadio}</form>` as const;
  const { document, inputs } = pageOf(page);
  inputs[1].remove();
  assertAreChecked(inputs, [false, true]);
  firstIn(document, "form", HTMLFormElement).append(inputs[1]);
  assertAreChecked(inputs, [false, true]);

  const renamed = inputsOf(page);
  renamed[1].removeAttribute("name");
  assertAreChecked(renamed, [false, true]);
  renamed[1].setAttribute("name", "r");
  assertAreChecked(renamed, [false, true]);
});

test("forms: The checked one becomes a box", () => {
  const inputs = inputsOf(`<form>${checkedRadio}${radio}</form>`);
  inputs[0].setAttribute("type", "checkbox");
  assertAreChecked(inputs, [true, false]);
});

test("forms: The checked one gets another form", () => {
  const inputs = inputsOf(
    `<form>${checkedRadio}${checkedRadio}</form><form id="g"></form>`,
  );
  inputs[1].setAttribute("form", "g");
  assertAreChecked(inputs, [false, true]);
});

test("forms: A box that a test checked moves and changes its type", () => {
  const { document, inputs } = pageOf(
    '<form><input type="checkbox"></form><form></form>',
  );
  const [box] = inputs;
  box.checked = true;
  allIn(document, "form", HTMLFormElement)[1].append(box);
  assert.equal(box.checked, true);
  for (const type of ["text", "checkbox"]) {
    box.setAttribute("type", type);
    assert.equal(box.checked, true, type);
  }
});

test("forms: An unchecked one moves", () => {
  const page = `<form>${checkedRadio}${checkedRadio}</form>` as const;
  const { document, inputs } = pageOf(page);
  firstIn(document, "form", HTMLFormElement).append(inputs[0]);
  assertAreChecked(inputs, [false, true]);

  const renamed = inputsOf(page);
  for (const name of ["q", "r"]) {
    renamed[0].setAttribute("name", name);
    assertAreChecked(renamed, [false, true]);
  }

  const putBack = inputsOf(page);
  putBack[0].remove();
  assertAreChecked(putBack, [false, true]);
  putBefore(putBack[1], putBack[0]);
  assertAreChecked(putBack, [false, true]);
});

test("forms: A part with two checked radio buttons is taken out", () => {
  const { document, inputs } = pageOf(
    `<form><div><input type="radio" name="r" form="g" checked>${checkedRadio}</div></form><form id="g"></form>`,
  );
  assertAreChecked(inputs, [true, true]);
  document.querySelector("div")?.remove();
  assertAreChecked(inputs, [true, true]);
});
