import assert from "node:assert/strict";
import { test } from "node:test";

import { HTMLInputElement, HTMLOptionElement, parse } from "lumeki";
import {
  allIn,
  assertIsNotHeld,
  htmlOf,
  inputsOf,
  optionsOf,
  placesOfTheSelected,
  selectsOf,
} from "lumeki/test/fields";

function checkedOf(fields: HTMLInputElement[]) {
  return fields.map((field) => field.checked);
}

test("forms: The boxes that the page gives", () => {
  const fields = inputsOf(
    '<input type="checkbox" checked><input type="checkbox"><input checked>',
  );
  assert.deepEqual(checkedOf(fields), [true, false, true]);
  assert.deepEqual(
    fields.map((field) => field.defaultChecked),
    [true, false, true],
  );
});

test("forms: A box that a test checks", () => {
  const document = parse(
    '<input type="checkbox"><input type="checkbox" checked>',
  );
  const written = htmlOf(document);
  const [unchecked, checked] = allIn(document, "input", HTMLInputElement);
  unchecked.checked = true;
  checked.checked = false;
  assert.deepEqual(checkedOf([unchecked, checked]), [true, false]);
  assert.deepEqual(
    [unchecked.defaultChecked, checked.defaultChecked],
    [false, true],
  );
  assert.equal(htmlOf(document), written);
});

test("forms: The radio buttons of one group", () => {
  const fields = inputsOf(
    '<form><input type="radio" name="a" checked><input type="radio" name="a"><input type="radio" name="a"><input type="radio" name="b" checked><input type="radio" checked></form><form><input type="radio" name="a" checked></form>',
  );
  assert.deepEqual(checkedOf(fields), [true, false, false, true, true, true]);
  fields[1].checked = true;
  assert.deepEqual(checkedOf(fields), [false, true, false, true, true, true]);
});

test("forms: Radio buttons outside every form", () => {
  const fields = inputsOf(
    '<input type="radio" name="a" checked><input type="radio" name="a">',
  );
  fields[1].checked = true;
  assert.deepEqual(checkedOf(fields), [false, true]);
});

test("forms: A radio button that is unchecked again", () => {
  const fields = inputsOf(
    '<input type="radio" name="a" checked><input type="radio" name="a">',
  );
  fields[1].checked = true;
  fields[1].checked = false;
  assert.deepEqual(checkedOf(fields), [false, false]);
});

test("forms: Several radio buttons that the page checks", () => {
  assert.deepEqual(
    checkedOf(
      inputsOf(
        '<input type="radio" name="a" checked><input type="radio" name="a"><input type="radio" name="a" checked>',
      ),
    ),
    [false, false, true],
  );
});

test("forms: A choice that a test clicks", () => {
  const [box, first, second] = inputsOf(
    '<input type="checkbox"><input type="radio" name="a" checked><input type="radio" name="a">',
  );
  box.click();
  assert.equal(box.checked, true);
  box.click();
  assert.equal(box.checked, false);
  for (const _ of ["once", "twice"]) {
    second.click();
    assert.deepEqual(checkedOf([first, second]), [false, true]);
  }
});

test("forms: A choice that is disabled", () => {
  const fields = inputsOf(
    '<input type="checkbox" disabled><fieldset disabled><input type="checkbox"></fieldset><input type="radio" name="a" disabled><input type="radio" name="a" checked>',
  );
  for (const field of fields.slice(0, 3)) field.click();
  assert.deepEqual(checkedOf(fields), [false, false, false, true]);
});

test("forms: A click on something else", () => {
  const document = parse(
    `<button></button><a href="/">a</a><label></label><select><option>a</option></select><p></p>${[
      "text",
      "submit",
      "image",
      "reset",
      "button",
      "file",
      "hidden",
    ]
      .map((type) => `<input type="${type}">` as const)
      .join("")}` as const,
  );
  for (const tag of ["button", "a", "label", "select", "option", "p"]) {
    const element = document.querySelector(tag);
    assert.ok(element);
    assertIsNotHeld(() => Reflect.get(element, "click"), ["click", `<${tag}>`]);
  }
  const fields = allIn(document, "input", HTMLInputElement);
  assert.equal(fields.length, 7);
  for (const field of fields)
    assertIsNotHeld(() => {
      field.click();
    }, ["click", `<input type="${field.type}">`]);
});

function selectedOf(html: string) {
  return selectsOf(html).map(placesOfTheSelected);
}

test("forms: A select in which the page selects nothing", () => {
  assert.deepEqual(
    selectedOf(
      '<select><option disabled>1<optgroup disabled><option>2</optgroup><option>3</select><select><option disabled>1<option disabled>2</select><select size="3"><option>1<option>2</select><select size="1"><option>1<option>2</select><select size="0"><option>1<option>2</select><select size="x"><option>1<option>2</select>',
    ),
    [[2], [], [], [0], [0], [0]],
  );
});

test("forms: Several options that the page selects", () => {
  const options = "<option selected>1<option>2<option selected>3";
  const html =
    `<select>${options}</select><select size="3">${options}</select><select multiple>${options}</select>` as const;
  assert.deepEqual(selectedOf(html), [[2], [2], [0, 2]]);
  assert.deepEqual(
    optionsOf(html).map((option) => option.defaultSelected),
    [true, false, true, true, false, true, true, false, true],
  );
});

test("forms: An option that a test selects", () => {
  const [plain, tall, several] = selectsOf(
    '<select><option>1<option>2<option selected>3</select><select size="3"><option>1<option>2</select><select multiple><option selected>1<option>2<option>3</select>',
  );
  plain.options[0].selected = true;
  tall.options[0].selected = true;
  tall.options[1].selected = true;
  several.options[2].selected = true;
  assert.deepEqual([plain, tall, several].map(placesOfTheSelected), [
    [0],
    [1],
    [0, 2],
  ]);
});

test("forms: An option that a test unselects", () => {
  const [plain, tall, several] = selectsOf(
    '<select><option>1<option selected>2<option>3</select><select size="3"><option selected>1<option>2</select><select multiple><option selected>1<option selected>2</select>',
  );
  plain.options[2].selected = true;
  plain.options[2].selected = false;
  tall.options[0].selected = false;
  several.options[0].selected = false;
  assert.deepEqual([plain, tall, several].map(placesOfTheSelected), [
    [0],
    [],
    [1],
  ]);
  assert.deepEqual(
    [plain, tall, several].map((select) =>
      Array.from(select.options, (option) => option.defaultSelected),
    ),
    [
      [false, true, false],
      [true, false],
      [true, true],
    ],
  );
});

test("forms: An option outside a select", () => {
  const [option] = optionsOf("<option selected>a</option>");
  assert.equal(option.selected, true);
  option.selected = false;
  assert.equal(option.selected, false);
  assert.equal(option.defaultSelected, true);
});

test("forms: The options and the value that the page gives", () => {
  const [several, tall] = selectsOf(
    '<select multiple><option>a<optgroup><option selected>b<option selected>c</optgroup></select><select size="3"><option>d<option>e</select>',
  );
  assert.deepEqual(
    Array.from(several.options, (option) => option.value),
    ["a", "b", "c"],
  );
  assert.equal(several.options.length, 3);
  assert.ok(several.options[1] instanceof HTMLOptionElement);
  assert.deepEqual([several.value, several.selectedIndex], ["b", 1]);
  assert.deepEqual([tall.value, tall.selectedIndex], ["", -1]);
});

test("forms: A value and a place that a test sets", () => {
  const [select] = selectsOf("<select><option>a<option>b<option>b</select>");
  select.value = "b";
  assert.deepEqual(placesOfTheSelected(select), [1]);
  select.value = "x";
  assert.deepEqual(placesOfTheSelected(select), []);
  assert.deepEqual([select.value, select.selectedIndex], ["", -1]);
  select.selectedIndex = 0;
  assert.deepEqual(placesOfTheSelected(select), [0]);
  select.selectedIndex = 7;
  assert.deepEqual(placesOfTheSelected(select), []);
});

test("forms: A value and a place that a test sets where several are selected", () => {
  const options = "<option selected>1<option selected>2<option>3";
  const [byValue, byPlace] = selectsOf(
    `<select multiple>${options}</select><select multiple>${options}</select>`,
  );
  byValue.value = "3";
  byPlace.selectedIndex = 0;
  assert.deepEqual([byValue, byPlace].map(placesOfTheSelected), [[2], [0]]);
});

test("forms: The value of an option", () => {
  const options = optionsOf(
    '<select><option value="a">A</option><option> b \t\n c </option><optgroup><option>d</option></optgroup><option>e&nbsp;</option></select>',
  );
  assert.deepEqual(
    options.map((option) => option.value),
    ["a", "b c", "d", "e\u00A0"],
  );
  assert.equal(options[0].text, "A");
  assert.equal(options[2].index, 2);
});
