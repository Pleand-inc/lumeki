import assert from "node:assert/strict";
import { test } from "node:test";

import { type Element, HTMLOptGroupElement, parse } from "lumeki";
import {
  assertIsNotHeld,
  firstIn,
  formOf,
  inputOf,
  inputsOf,
  memberOf,
  optionsOf,
  placesOfTheSelected,
  selectsOf,
  typesWithoutATextOfTheirOwn,
} from "lumeki/test/fields";

const pageWithEachField =
  '<form></form><input type="checkbox"><textarea></textarea><select><optgroup><option>1</option></optgroup></select><button></button><fieldset></fieldset>';

function elementOf(tag: string) {
  const element = parse(pageWithEachField).querySelector(tag);
  assert.ok(element, tag);
  return element;
}

function afterSetting(element: Element, member: string, to: unknown) {
  Reflect.set(element, member, to);
  return memberOf(element, member);
}

test("forms: A value that was set goes with the field into a field of text", () => {
  for (const type of typesWithoutATextOfTheirOwn) {
    const field = inputOf(`<input type="${type}" value="1">`);
    field.value = "2";
    field.type = "text";
    assert.equal(field.value, "2", type);
    field.setAttribute("value", "3");
    assert.equal(field.value, "3", type);
  }
});

const membersThatGiveTheirText = [
  ...["form", "input", "textarea", "select", "button", "fieldset"].map(
    (tag) => ({ tag, member: "name" }),
  ),
  { tag: "button", member: "value" },
  { tag: "option", member: "value" },
];

test("forms: A text is written as it stands", () => {
  for (const { tag, member } of membersThatGiveTheirText) {
    const element = elementOf(tag);
    for (const text of [" b ", ""]) {
      assert.equal(afterSetting(element, member, text), text, tag);
      assert.equal(element.getAttribute(member), text, tag);
    }
  }
});

const encodingWithoutAnother = "application/x-www-form-urlencoded";

const membersThatKnowTheirWords = [
  {
    tag: "input",
    member: "type",
    words: { EMAIL: "email", x: "text", "": "text" },
  },
  {
    tag: "button",
    member: "type",
    words: { RESET: "reset", x: "submit", "": "submit" },
  },
  {
    tag: "form",
    member: "method",
    words: { POST: "post", put: "get", "": "get" },
  },
  {
    tag: "form",
    member: "enctype",
    words: {
      "TEXT/PLAIN": "text/plain",
      x: encodingWithoutAnother,
      "": encodingWithoutAnother,
    },
  },
];

test("forms: A word that the member does not know", () => {
  for (const { tag, member, words } of membersThatKnowTheirWords) {
    const element = elementOf(tag);
    for (const [given, known] of Object.entries(words)) {
      assert.equal(afterSetting(element, member, given), known);
      assert.equal(element.getAttribute(member), given);
    }
  }
});

const membersThatTellOfAnAttribute = [
  {
    member: "disabled",
    attribute: "disabled",
    tags: [
      "input",
      "textarea",
      "select",
      "button",
      "fieldset",
      "option",
      "optgroup",
    ],
  },
  {
    member: "required",
    attribute: "required",
    tags: ["input", "textarea", "select"],
  },
  { member: "readOnly", attribute: "readonly", tags: ["input", "textarea"] },
  { member: "multiple", attribute: "multiple", tags: ["input", "select"] },
  { member: "noValidate", attribute: "novalidate", tags: ["form"] },
  { member: "defaultChecked", attribute: "checked", tags: ["input"] },
  { member: "defaultSelected", attribute: "selected", tags: ["option"] },
];

test("forms: A boolean sets and removes the attribute", () => {
  for (const { member, attribute, tags } of membersThatTellOfAnAttribute)
    for (const tag of tags) {
      const element = elementOf(tag);
      assert.equal(afterSetting(element, member, true), true, tag);
      assert.equal(element.getAttribute(attribute), "", `${member} of ${tag}`);
      assert.equal(afterSetting(element, member, false), false, tag);
      assert.equal(element.hasAttribute(attribute), false);
    }
});

test("forms: A boolean over an attribute with another text", () => {
  const box = inputOf(
    '<input type="checkbox" checked="no" multiple="false" disabled="0" required="no" readonly="no">',
  );
  const [option] = optionsOf('<option selected="no">');
  const form = formOf('<form novalidate="no">');
  box.multiple = true;
  box.disabled = true;
  box.required = true;
  box.readOnly = true;
  box.defaultChecked = true;
  option.defaultSelected = true;
  form.noValidate = true;
  assert.deepEqual(
    ["checked", "multiple", "disabled", "required", "readonly"].map((name) =>
      box.getAttribute(name),
    ),
    ["", "", "", "", ""],
  );
  assert.equal(option.getAttribute("selected"), "");
  assert.equal(form.getAttribute("novalidate"), "");
});

test("forms: The default value of an input", () => {
  const field = inputOf('<input value="1">');
  field.defaultValue = "2";
  assert.deepEqual([field.getAttribute("value"), field.value], ["2", "2"]);
  field.value = "typed";
  field.defaultValue = "3";
  assert.deepEqual(
    [field.getAttribute("value"), field.defaultValue, field.value],
    ["3", "3", "typed"],
  );
});

test("forms: A default value that is empty, and one that the type cleans", () => {
  const [text, number] = inputsOf('<input value="1"><input type="number">');
  text.defaultValue = "";
  assert.deepEqual([text.getAttribute("value"), text.value], ["", ""]);
  number.defaultValue = "abc";
  assert.deepEqual([number.getAttribute("value"), number.value], ["abc", ""]);
});

test("forms: The default value of an input that is no field of text", () => {
  for (const type of [
    ...typesWithoutATextOfTheirOwn,
    "file",
    "range",
    "color",
  ]) {
    const field = inputOf(`<input type="${type}">`);
    field.defaultValue = "5";
    assert.equal(field.getAttribute("value"), "5", type);
    if (typesWithoutATextOfTheirOwn.includes(type))
      assert.equal(field.value, "5", type);
    if (type === "file") assert.equal(field.value, "");
  }
});

test("forms: The default choice", () => {
  const box = inputOf('<input type="checkbox">');
  box.defaultChecked = true;
  assert.equal(box.checked, true);
  box.defaultChecked = false;
  assert.equal(box.checked, false);
  box.checked = false;
  box.defaultChecked = true;
  assert.equal(box.checked, false);
  assert.equal(box.hasAttribute("checked"), true);
});

test("forms: The default choice of an input that is no checkbox", () => {
  const [text, first, second] = inputsOf(
    '<input><input type="radio" name="r"><input type="radio" name="r" checked>',
  );
  text.defaultChecked = true;
  assert.equal(text.hasAttribute("checked"), true);
  assert.equal(text.checked, true);
  first.defaultChecked = true;
  assert.deepEqual([first.checked, second.checked], [true, false]);
});

test("forms: The default of an option", () => {
  const [select] = selectsOf("<select><option>1<option>2<option>3</select>");
  const [first, second, third] = Array.from(select.options);
  second.defaultSelected = true;
  assert.equal(select.selectedIndex, 1);
  third.selected = true;
  assert.equal(select.selectedIndex, 2);
  first.defaultSelected = true;
  assert.equal(select.selectedIndex, 0);
  second.defaultSelected = false;
  assert.equal(select.selectedIndex, 0);
  assert.equal(second.hasAttribute("selected"), false);
});

test("forms: A type that is set cleans the value", () => {
  const [number, hidden] = inputsOf("<input><input>");
  number.value = "typed";
  hidden.value = "typed";
  number.type = "number";
  hidden.type = "hidden";
  assert.equal(number.value, "");
  assert.equal(hidden.getAttribute("value"), "typed");
});

test("forms: A name that is set brings a radio button into a group", () => {
  const [first, second] = inputsOf(
    '<form><input type="radio" name="r" checked><input type="radio" name="q" checked></form>',
  );
  second.name = "r";
  assert.deepEqual([first.checked, second.checked], [false, true]);
});

test("forms: Multiple of a select that is set", () => {
  const [select] = selectsOf(
    "<select multiple><option>1<option>2<option>3</select>",
  );
  for (const option of select.options) option.selected = true;
  assert.deepEqual(placesOfTheSelected(select), [0, 1, 2]);
  select.multiple = false;
  assert.deepEqual(placesOfTheSelected(select), [0]);
});

test("forms: An option that is disabled lets its select choose anew", () => {
  const [kept, chosen] = selectsOf(
    "<select><option>1<option>2<option>3</select><select><optgroup><option>1</optgroup><option>2<option>3</select>",
  );
  kept.options[0].disabled = true;
  assert.deepEqual(placesOfTheSelected(kept), [0]);
  chosen.selectedIndex = -1;
  firstIn(chosen, "optgroup", HTMLOptGroupElement).disabled = true;
  assert.deepEqual(placesOfTheSelected(chosen), [1]);
});

test("forms: Multiple of an email that is set cleans its value", () => {
  const field = inputOf('<input type="email" value="a@b.c , d@e.f">');
  field.multiple = true;
  assert.equal(field.value, "a@b.c,d@e.f");
  assert.equal(field.getAttribute("value"), "a@b.c , d@e.f");
});

test("forms: A set that the attribute would refuse", () => {
  const field = inputOf('<input type="month">');
  for (const change of [
    () => {
      field.type = "text";
    },
    () => {
      field.setAttribute("type", "text");
    },
  ]) {
    assertIsNotHeld(change, ['another type of <input type="month">']);
    assert.equal(field.getAttribute("type"), "month");
  }
});
