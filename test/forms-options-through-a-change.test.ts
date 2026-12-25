import assert from "node:assert/strict";
import { test } from "node:test";

import {
  type Element,
  HTMLOptGroupElement,
  type HTMLOptionElement,
  HTMLSelectElement,
  parse,
} from "lumeki";
import { allIn, placesOfTheSelected, selectsOf } from "lumeki/test/fields";
import { madeIn, putBefore } from "lumeki/test/made-elements";

const selected = { selected: "" };

function pageOf(html: string) {
  const document = parse(html);
  return { document, selects: allIn(document, "select", HTMLSelectElement) };
}

function assertAreSelected(
  select: HTMLSelectElement,
  places: ReturnType<typeof placesOfTheSelected>,
) {
  assert.deepEqual(placesOfTheSelected(select), places);
}

function groupAround(option: HTMLOptionElement) {
  const group = option.parentElement;
  assert.ok(group instanceof HTMLOptGroupElement);
  return group;
}

test("forms: An option that is set to the state that it has", () => {
  const [none, second] = selectsOf(
    "<select><option>1<option>2</select><select><option>1<option selected>2</select>",
  );
  none.selectedIndex = -1;
  none.options[1].selected = false;
  assertAreSelected(none, []);
  second.options[1].selected = true;
  second.options[1].removeAttribute("selected");
  assertAreSelected(second, [0]);
});

test("forms: A select that chooses anew with an option selected", () => {
  const [select] = selectsOf("<select><option>1<option>2<option>3</select>");
  select.options[1].selected = true;
  select.options[2].remove();
  assertAreSelected(select, [1]);
});

test("forms: A change of the page that writes no state", () => {
  const [select] = selectsOf("<select><option>1<option>2<option>3</select>");
  const [first, second] = Array.from(select.options);
  second.selected = true;
  first.setAttribute("value", "x");
  assertAreSelected(select, [1]);
  first.textContent = "y";
  assertAreSelected(select, [1]);
  select.setAttribute("name", "z");
  assertAreSelected(select, [1]);
});

test("forms: An option of no select that is set to the state that it has", () => {
  const document = parse("");
  const options = [madeIn(document, "option"), madeIn(document, "option")];
  options[0].selected = false;
  for (const option of options) option.setAttribute("selected", "");
  assert.deepEqual(
    options.map((option) => option.selected),
    [false, true],
  );
});

test("forms: A value that no option has", () => {
  const [select] = selectsOf("<select><option>1<option>2</select>");
  select.value = "2";
  assertAreSelected(select, [1]);
  select.value = "x";
  assertAreSelected(select, []);
});

test("forms: A select that chooses anew beside a disabled option, and one with multiple", () => {
  const [plain, several] = selectsOf(
    "<select><option disabled>1<option>2<option>3</select><select multiple><option selected>1<option>2</select>",
  );
  plain.options[2].selected = true;
  plain.options[2].selected = false;
  assertAreSelected(plain, [1]);
  several.options[0].selected = false;
  assertAreSelected(several, []);
});

test("forms: The first option gets the attribute", () => {
  const [select] = selectsOf("<select><option>1<option selected>2</select>");
  select.options[0].setAttribute("selected", "");
  assertAreSelected(select, [0]);
  select.options[0].removeAttribute("selected");
  assertAreSelected(select, [0]);
});

test("forms: The attribute goes from an option that is not selected", () => {
  const [select] = selectsOf(
    "<select><option selected>1<option selected>2</select>",
  );
  select.selectedIndex = -1;
  select.options[0].removeAttribute("selected");
  assertAreSelected(select, []);
});

test("forms: An option beside one that a test selected", () => {
  const [bySelected, byValue] = selectsOf(
    "<select><option>1<option>2<option>3</select><select><option>1<option>2</select>",
  );
  bySelected.options[1].selected = true;
  bySelected.options[2].setAttribute("selected", "");
  assertAreSelected(bySelected, [2]);
  byValue.value = "2";
  byValue.options[0].setAttribute("selected", "");
  assertAreSelected(byValue, [0]);
});

test("forms: A select with multiple", () => {
  const [select] = selectsOf("<select multiple><option>1<option>2</select>");
  select.options[0].selected = true;
  select.options[1].setAttribute("selected", "");
  assertAreSelected(select, [0, 1]);
  select.options[1].removeAttribute("selected");
  assertAreSelected(select, [0]);
});

test("forms: An option whose state a test wrote", () => {
  const [unselected, byValue, byPlace] = selectsOf(
    "<select><option>1<option selected>2</select><select><option>1<option>2</select><select><option>1<option>2</select>",
  );
  unselected.options[1].selected = false;
  assertAreSelected(unselected, [0]);
  unselected.options[1].removeAttribute("selected");
  assertAreSelected(unselected, [0]);
  unselected.options[1].setAttribute("selected", "");
  assertAreSelected(unselected, [0]);
  byValue.value = "2";
  byPlace.selectedIndex = 1;
  for (const select of [byValue, byPlace]) {
    select.options[1].setAttribute("selected", "");
    assertAreSelected(select, [1]);
    select.options[1].removeAttribute("selected");
    assertAreSelected(select, [1]);
  }
});

test("forms: An attribute that is there", () => {
  const [select] = selectsOf(
    "<select><option>1<option selected>2<option>3</select>",
  );
  select.options[2].setAttribute("selected", "");
  assertAreSelected(select, [2]);
  select.options[1].setAttribute("selected", "selected");
  assertAreSelected(select, [2]);
});

test("forms: An option that is put before the chosen one", () => {
  const {
    document,
    selects: [filled, empty],
  } = pageOf("<select><option>1<option>2</select><select></select>");
  putBefore(filled.options[0], madeIn(document, "option"));
  assertAreSelected(filled, [1]);
  const first = madeIn(document, "option");
  empty.append(first);
  putBefore(first, madeIn(document, "option"));
  assertAreSelected(empty, [1]);
});

test("forms: A selected option that is put in", () => {
  const {
    document,
    selects: [marked, chosen, plain],
  } = pageOf(
    "<select><option>1<option selected>2</select><select><option>1<option>2</select><select><option>1<option selected>2</select>",
  );
  putBefore(marked.options[0], madeIn(document, "option", selected));
  assertAreSelected(marked, [0]);
  chosen.options[1].selected = true;
  chosen.append(madeIn(document, "option", selected));
  assertAreSelected(chosen, [2]);
  const set = madeIn(document, "option");
  set.selected = true;
  putBefore(plain.options[0], set);
  assertAreSelected(plain, [0]);
});

test("forms: A group with two selected options", () => {
  const {
    document,
    selects: [select],
  } = pageOf("<select><option>1<option selected>2</select>");
  const group = madeIn(document, "optgroup");
  group.append(
    madeIn(document, "option", selected),
    madeIn(document, "option", selected),
  );
  putBefore(select.options[0], group);
  assertAreSelected(select, [1]);
});

test("forms: An option that is put in where none is selected", () => {
  const {
    document,
    selects: [select],
  } = pageOf("<select><option>1<option>2</select>");
  select.value = "x";
  assertAreSelected(select, []);
  select.append(madeIn(document, "option", { disabled: "" }));
  assertAreSelected(select, []);
  select.append(madeIn(document, "option"));
  assertAreSelected(select, [0]);
});

test("forms: An option that is taken out", () => {
  const [chosen, none] = selectsOf(
    "<select><option>1<option>2</select><select><option>1<option>2</select>",
  );
  const option = chosen.options[1];
  option.selected = true;
  option.remove();
  assertAreSelected(chosen, [0]);
  assert.equal(option.selected, true);
  none.value = "x";
  none.options[1].remove();
  assertAreSelected(none, [0]);
});

test("forms: A select of three lines loses its selected option", () => {
  const [select] = selectsOf(
    '<select size="3"><option>1<option selected>2</select>',
  );
  select.options[1].remove();
  assertAreSelected(select, []);
});

test("forms: The chosen option goes and comes back", () => {
  const [select] = selectsOf("<select><option>1<option>2<option>3</select>");
  const [first, second] = Array.from(select.options);
  first.remove();
  assert.equal(second.selected, true);
  assertAreSelected(select, [0]);
  putBefore(second, first);
  assertAreSelected(select, [0]);
});

test("forms: A selected option goes from one select to another", () => {
  const [from, to] = selectsOf(
    "<select><option>1<option selected>2</select><select><option>3<option selected>4</select>",
  );
  putBefore(to.options[0], from.options[1]);
  assertAreSelected(from, [0]);
  assertAreSelected(to, [0]);
  assert.equal(to.value, "2");
});

test("forms: An option or a group that is disabled", () => {
  const [disabled, enabled, grouped] = selectsOf(
    "<select><option>1<option>2</select><select><option disabled>1<option>2</select><select><option>1<optgroup><option>2</optgroup></select>",
  );
  for (const select of [disabled, enabled, grouped]) select.selectedIndex = -1;
  disabled.options[0].setAttribute("disabled", "");
  assertAreSelected(disabled, [1]);
  enabled.options[0].removeAttribute("disabled");
  assertAreSelected(enabled, [0]);
  groupAround(grouped.options[1]).setAttribute("disabled", "");
  assertAreSelected(grouped, [0]);
});

test("forms: A group that is no longer disabled", () => {
  const [select] = selectsOf(
    "<select><optgroup disabled><option>1</optgroup><option disabled>2</select>",
  );
  assertAreSelected(select, []);
  groupAround(select.options[0]).removeAttribute("disabled");
  assertAreSelected(select, [0]);
});

test("forms: The chosen option is disabled", () => {
  const [plain, grouped] = selectsOf(
    "<select><option>1<option>2</select><select><optgroup><option>1</optgroup><option>2</select>",
  );
  plain.options[0].setAttribute("disabled", "");
  assertAreSelected(plain, [0]);
  groupAround(grouped.options[0]).setAttribute("disabled", "");
  assertAreSelected(grouped, [0]);
});

test("forms: Multiple goes", () => {
  for (const select of selectsOf(
    "<select multiple><option selected>1<option selected>2</select><select multiple><option>1<option>2</select>",
  )) {
    select.removeAttribute("multiple");
    assertAreSelected(select, [0]);
  }
});

test("forms: Multiple comes", () => {
  const [select] = selectsOf("<select><option>1<option>2</select>");
  select.setAttribute("multiple", "");
  assertAreSelected(select, [0]);
  select.options[1].selected = true;
  assertAreSelected(select, [0, 1]);
});

test("forms: The size changes", () => {
  const [tall, plain] = selectsOf(
    '<select size="3"><option>1<option>2</select><select><option>1<option>2</select>',
  );
  assertAreSelected(tall, []);
  tall.removeAttribute("size");
  assertAreSelected(tall, [0]);
  tall.setAttribute("size", "3");
  assertAreSelected(tall, [0]);
  plain.selectedIndex = -1;
  plain.setAttribute("size", "3");
  assertAreSelected(plain, []);
  plain.setAttribute("size", "1");
  assertAreSelected(plain, [0]);
});

test("forms: A size that gives the number that the select had", () => {
  const [select] = selectsOf("<select><option>1<option>2</select>");
  select.selectedIndex = -1;
  for (const size of ["0", "x"]) {
    select.setAttribute("size", size);
    assertAreSelected(select, []);
  }
});

test("forms: Options at each depth", () => {
  const page = "<select><option>1<option>2<option>3</select>";
  for (const { around, places, count } of [
    { around: ["optgroup", "optgroup"], places: [0], count: 3 },
    { around: ["datalist"], places: [0], count: 3 },
    { around: ["hr"], places: [0], count: 3 },
    { around: ["div"], places: [3], count: 4 },
  ]) {
    const {
      document,
      selects: [select],
    } = pageOf(page);
    select.append(
      around.reduceRight<Element>(
        (inside, tag) => {
          const element = madeIn(document, tag);
          element.append(inside);
          return element;
        },
        madeIn(document, "option", selected),
      ),
    );
    assert.equal(select.options.length, count, around.join(" "));
    assertAreSelected(select, places);
  }
  const {
    document,
    selects: [select],
  } = pageOf(page);
  select.options[1].append(madeIn(document, "option", selected));
  assert.equal(select.options.length, 3);
  assertAreSelected(select, [0]);
});

test("forms: A write to an option in a datalist", () => {
  const page = "<select><option>1<option>2</select>";
  for (const write of [
    (option: HTMLOptionElement) => {
      option.selected = true;
    },
    (option: HTMLOptionElement) => {
      option.setAttribute("selected", "");
    },
  ]) {
    const {
      document,
      selects: [select],
    } = pageOf(page);
    const list = madeIn(document, "datalist");
    const option = madeIn(document, "option");
    list.append(option);
    select.append(list);
    select.options[1].selected = true;
    write(option);
    assertAreSelected(select, [1]);
    assert.equal(option.selected, true);
  }
});
