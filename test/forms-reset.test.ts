import assert from "node:assert/strict";
import { test } from "node:test";

import {
  HTMLFormElement,
  HTMLInputElement,
  HTMLSelectElement,
  HTMLTextAreaElement,
  parse,
} from "lumeki";
import {
  allIn,
  called,
  firstIn,
  placesOfTheSelected,
} from "lumeki/test/fields";

function pageOf(html: string) {
  const document = parse(html);
  return { document, form: firstIn(document, "form", HTMLFormElement) };
}

function inputsIn(html: string) {
  const { form } = pageOf(html);
  return { form, inputs: allIn(form, "input", HTMLInputElement) };
}

function selectsIn(html: string) {
  const { form } = pageOf(html);
  return { form, selects: allIn(form, "select", HTMLSelectElement) };
}

function checkedOf(inputs: HTMLInputElement[]) {
  return inputs.map((input) => input.checked);
}

test("forms: The fields of text of a form", () => {
  const { form } = pageOf(
    '<form><input value="1"><input type="number" value="abc"><input type="email" multiple value="a@b , c@d"><textarea>one</textarea></form>',
  );
  const written = form.outerHTML;
  const [text, number, mail] = allIn(form, "input", HTMLInputElement);
  const area = firstIn(form, "textarea", HTMLTextAreaElement);
  text.value = "typed";
  number.value = "7";
  mail.value = "x@y";
  area.value = "typed";
  assert.deepEqual(
    [text.value, number.value, mail.value, area.value],
    ["typed", "7", "x@y", "typed"],
  );
  assert.equal(called(form, "reset", []), undefined);
  assert.deepEqual(
    [text.value, number.value, mail.value, area.value],
    ["1", "", "a@b,c@d", "one"],
  );
  assert.equal(form.outerHTML, written);
});

test("forms: The attributes write again after a reset", () => {
  const { form } = pageOf(
    '<form><input value="1"><textarea>one</textarea><input type="checkbox"><select><option>1<option>2<option>3</select></form>',
  );
  const [text, box] = allIn(form, "input", HTMLInputElement);
  const area = firstIn(form, "textarea", HTMLTextAreaElement);
  const select = firstIn(form, "select", HTMLSelectElement);
  text.value = "typed";
  area.value = "typed";
  box.checked = true;
  select.options[1].selected = true;
  form.reset();
  text.setAttribute("value", "2");
  area.append("!");
  box.setAttribute("checked", "");
  select.options[2].setAttribute("selected", "");
  assert.deepEqual([text.value, area.value], ["2", "one!"]);
  assert.equal(box.checked, true);
  assert.equal(select.selectedIndex, 2);
});

test("forms: Boxes and radio buttons of a form", () => {
  const { form, inputs } = inputsIn(
    '<form><input type="checkbox" checked><input type="checkbox"><input type="radio" name="r" checked><input type="radio" name="r"><input type="radio" name="r"></form>',
  );
  inputs[0].checked = false;
  inputs[1].checked = true;
  inputs[4].checked = true;
  assert.deepEqual(checkedOf(inputs), [false, true, false, false, true]);
  form.reset();
  assert.deepEqual(checkedOf(inputs), [true, false, true, false, false]);
});

const groupWithTwoAttributes =
  '<form><input type="radio" name="r" checked><input type="radio" name="r"><input type="radio" name="r" checked></form>';

test("forms: A group in which two radio buttons have the attribute", () => {
  const { form, inputs } = inputsIn(groupWithTwoAttributes);
  inputs[1].checked = true;
  form.reset();
  assert.deepEqual(checkedOf(inputs), [false, false, true]);
  inputs[1].setAttribute("checked", "");
  assert.deepEqual(checkedOf(inputs), [false, true, false]);
});

test("forms: A choice of an input that is no box", () => {
  const { form, inputs } = inputsIn(
    '<form><input type="image"><input type="submit" checked></form>',
  );
  inputs[0].checked = true;
  inputs[1].checked = false;
  form.reset();
  assert.deepEqual(checkedOf(inputs), [false, true]);
});

test("forms: A reset of a select without multiple", () => {
  const { form, selects } = selectsIn(
    '<form><select><option value="a"><option value="b" selected><option value="c"></select></form>',
  );
  const [select] = selects;
  select.value = "c";
  form.reset();
  assert.equal(select.selectedIndex, 1);
  select.selectedIndex = -1;
  form.reset();
  assert.equal(select.selectedIndex, 1);
  select.options[1].removeAttribute("selected");
  assert.equal(select.selectedIndex, 0);
});

test("forms: A select that names two options, or none that can be chosen", () => {
  const { form, selects } = selectsIn(
    '<form><select><option selected>1<option>2<option selected>3</select><select size="3"><option>1<option>2</select><select><option disabled>1<option disabled>2</select></form>',
  );
  for (const select of selects) select.options[1].selected = true;
  assert.deepEqual(selects.map(placesOfTheSelected), [[1], [1], [1]]);
  form.reset();
  assert.deepEqual(selects.map(placesOfTheSelected), [[2], [], []]);
});

test("forms: A reset of a select with multiple", () => {
  const { form, selects } = selectsIn(
    "<form><select multiple><option selected>1<option>2<option selected>3</select></form>",
  );
  const [select] = selects;
  select.options[0].selected = false;
  select.options[1].selected = true;
  form.reset();
  assert.deepEqual(placesOfTheSelected(select), [0, 2]);
});

test("forms: Whose fields a form resets", () => {
  const { document, form } = pageOf(
    '<input id="before" form="f" value="1"><form id="f"><input id="inside" value="1"><input id="of-another" form="g" value="1"><fieldset disabled><input id="disabled" value="1"></fieldset></form><form id="g"></form><input id="of-none" value="1">',
  );
  const inputs = allIn(document, "input", HTMLInputElement);
  for (const input of inputs) input.value = "typed";
  form.reset();
  assert.deepEqual(
    inputs.map(({ id, value }) => [id, value]),
    [
      ["before", "1"],
      ["inside", "1"],
      ["of-another", "typed"],
      ["disabled", "1"],
      ["of-none", "typed"],
    ],
  );
});

test("forms: A radio button that the reset left unchecked beside a later one", () => {
  const { form, inputs } = inputsIn(groupWithTwoAttributes);
  for (const step of [
    () => {
      form.reset();
    },
    () => {
      inputs[0].removeAttribute("checked");
    },
    () => {
      inputs[0].setAttribute("checked", "");
    },
  ]) {
    step();
    assert.deepEqual(checkedOf(inputs), [false, false, true]);
  }
});

test("forms: A form that names a handler", () => {
  const { document, form } = pageOf(
    "<title>page</title><form onreset=\"document.title = 'reset'\"></form>",
  );
  form.reset();
  assert.equal(document.title, "page");
});

test("forms: A form in no document", () => {
  const { form } = pageOf(
    '<form><input value="1"><select><option>1<option>2</select></form>',
  );
  const text = firstIn(form, "input", HTMLInputElement);
  const select = firstIn(form, "select", HTMLSelectElement);
  text.value = "typed";
  select.options[1].selected = true;
  form.remove();
  assert.deepEqual([text.value, select.selectedIndex], ["typed", 1]);
  form.reset();
  assert.deepEqual([text.value, select.selectedIndex], ["1", 0]);
});
