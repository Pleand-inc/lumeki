import assert from "node:assert/strict";
import { test } from "node:test";

import { HTMLSelectElement, HTMLTextAreaElement, parse } from "lumeki";
import {
  allIn,
  firstIn,
  optionsOf,
  placesOfTheSelected,
  selectsOf,
} from "lumeki/test/fields";

function areaOf(html: string) {
  return firstIn(parse(html), "textarea", HTMLTextAreaElement);
}

function dataInside({ childNodes }: HTMLTextAreaElement) {
  return Array.from(childNodes, ({ nodeName, nodeValue }) => [
    nodeName,
    nodeValue,
  ]);
}

test("forms: The default value of a textarea", () => {
  const area = areaOf("<textarea>one</textarea>");
  area.defaultValue = "two";
  assert.deepEqual(dataInside(area), [["#text", "two"]]);
  assert.equal(area.value, "two");
  area.defaultValue = "a\r\nb";
  assert.equal(area.defaultValue, "a\r\nb");
  assert.equal(area.value, "a\nb");
  area.defaultValue = "";
  assert.deepEqual(dataInside(area), []);
});

test("forms: The default value of a textarea that a test wrote", () => {
  const area = areaOf("<textarea>one</textarea>");
  area.value = "typed";
  area.defaultValue = "two";
  assert.deepEqual(
    [area.value, area.defaultValue, area.textContent],
    ["typed", "two", "two"],
  );
});

test("forms: The default value of a textarea with other children", () => {
  const document = parse("<textarea>one</textarea><!--comment-->");
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  const comment = area.nextSibling;
  assert.ok(comment);
  area.append(document.createElement("i"));
  area.appendChild(comment);
  const kept = area.firstChild;
  assert.equal(area.childNodes.length, 3);
  area.defaultValue = "one";
  assert.deepEqual(dataInside(area), [["#text", "one"]]);
  assert.notEqual(area.firstChild, kept);
});

test("forms: A text that the element holds already", () => {
  const document = parse("<textarea>one</textarea><textarea></textarea>");
  const [area, empty] = allIn(document, "textarea", HTMLTextAreaElement);
  const [option] = optionsOf("<option>A</option>");
  const kept = [area.firstChild, option.firstChild];
  area.defaultValue = "one";
  option.text = "A";
  assert.ok(area.firstChild === kept[0]);
  assert.ok(option.firstChild === kept[1]);
  empty.append(document.createTextNode(""));
  assert.equal(empty.childNodes.length, 1);
  empty.defaultValue = "";
  assert.equal(empty.childNodes.length, 0);
});

test("forms: The text of an option", () => {
  const [first, second] = optionsOf(
    '<select><option value="a">A</option><option>B</option></select>',
  );
  first.text = "  x  y ";
  assert.deepEqual(
    [first.textContent, first.text, first.value],
    ["  x  y ", "x y", "a"],
  );
  second.append(second.ownerDocument.createElement("i"));
  second.text = "<i>&";
  assert.equal(second.childNodes.length, 1);
  assert.equal(second.children.length, 0);
  assert.deepEqual([second.text, second.value], ["<i>&", "<i>&"]);
});

test("forms: The empty text of an option", () => {
  const [option] = optionsOf("<option>A</option>");
  option.text = "";
  assert.equal(option.childNodes.length, 0);
  assert.deepEqual([option.text, option.value], ["", ""]);
});

function areaAndSelect() {
  const document = parse("<textarea></textarea><select></select>");
  return {
    area: firstIn(document, "textarea", HTMLTextAreaElement),
    select: firstIn(document, "select", HTMLSelectElement),
  };
}

test("forms: The number that the attribute gives", () => {
  const { area, select } = areaAndSelect();
  assert.deepEqual([area.rows, select.size], [2, 0]);
  for (const [text, rows, size] of [
    ["5", 5, 5],
    [" +5x", 5, 5],
    ["1.9", 1, 1],
    ["2147483647", 2_147_483_647, 2_147_483_647],
    ["0", 2, 0],
    ["", 2, 0],
    ["x", 2, 0],
    ["-1", 2, 0],
    ["2147483648", 2, 0],
  ] as const) {
    area.setAttribute("rows", text);
    select.setAttribute("size", text);
    assert.deepEqual([area.rows, select.size], [rows, size], text);
  }
});

function attributesAfterSetting(lines: HTMLSelectElement["size"]) {
  const { area, select } = areaAndSelect();
  area.rows = lines;
  select.size = lines;
  return [area.getAttribute("rows"), select.getAttribute("size")];
}

test("forms: A number that is set", () => {
  assert.deepEqual(
    [5, 1.9, 4_294_967_297, 2_147_483_647].map(attributesAfterSetting),
    [
      ["5", "5"],
      ["1", "1"],
      ["1", "1"],
      ["2147483647", "2147483647"],
    ],
  );
});

test("forms: A number that is set and has no place", () => {
  for (const lines of [
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    2_147_483_648,
  ])
    assert.deepEqual(attributesAfterSetting(lines), ["2", "0"], String(lines));
});

test("forms: A size that is set lets the select choose anew", () => {
  const [select] = selectsOf("<select><option>1<option>2<option>3</select>");
  select.selectedIndex = -1;
  select.size = 0;
  assert.deepEqual(placesOfTheSelected(select), []);
  select.size = 3;
  assert.deepEqual(placesOfTheSelected(select), []);
  select.size = 1;
  assert.deepEqual(placesOfTheSelected(select), [0]);
});
