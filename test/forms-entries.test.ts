import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";
import {
  type Element,
  FormData,
  HTMLFormElement,
  HTMLInputElement,
  parse,
} from "lumeki";
import { firstIn, formOf } from "lumeki/test/fields";

function entriesOf(data: FormData) {
  return Array.from(data, ([name, value]) => [
    name,
    typeof value === "string"
      ? value
      : { name: value.name, type: value.type, size: value.size },
  ]);
}

function asFormData(value: unknown) {
  assert.ok(value instanceof FormData);
  return value;
}

function made(form: unknown, submitter?: unknown) {
  return asFormData(Reflect.construct(FormData, [form, submitter]));
}

function entriesWith(form: HTMLFormElement, submitter: Element | null) {
  return entriesOf(made(form, submitter));
}

function submitterOf(form: HTMLFormElement, id: string) {
  const found = form.ownerDocument?.getElementById(id);
  assert.ok(found, id);
  return found;
}

test("forms: The fields of each kind", () => {
  const document = parse(
    '<form id="f"><input name="t" value="a"><textarea name="ta">x\ny</textarea><select name="s"><option>1</option><option selected>2</option></select><select name="m" multiple><option selected>1</option><option>2</option><option selected>3</option></select><input type="checkbox" name="c1" checked><input type="checkbox" name="c2"><input type="radio" name="r" value="1"><input type="radio" name="r" value="2" checked><input type="hidden" name="h" value="hv"><input type="file" name="file"></form><input form="f" name="after" value="z">',
  );
  const form = firstIn(document, "form", HTMLFormElement);
  firstIn(document, "[name=t]", HTMLInputElement).value = "set";
  const expected = [
    ["t", "set"],
    ["ta", "x\ny"],
    ["s", "2"],
    ["m", "1"],
    ["m", "3"],
    ["c1", "on"],
    ["r", "2"],
    ["h", "hv"],
    ["file", { name: "", type: "application/octet-stream", size: 0 }],
    ["after", "z"],
  ];
  assert.deepEqual(entriesOf(new FormData(form)), expected);
  assert.deepEqual(entriesOf(new FormData(form, null)), expected);
});

test("forms: Fields that are left out", () => {
  const form = formOf(
    `<form><input name="a" value="1" disabled><fieldset disabled><input name="b" value="1"></fieldset><datalist><input name="c" value="1"></datalist><input value="1"><input name="" value="1"><select name="d"><option selected disabled>1</option></select><fieldset name="e"></fieldset><output name="f">1</output><object name="g"></object><button name="h" value="1"></button>${[
      "reset",
      "button",
    ]
      .map((type) => `<button type="${type}" name="i" value="1"></button>`)
      .join("")}${["submit", "image", "reset", "button"]
      .map((type) => `<input type="${type}" name="j" value="1">`)
      .join("")}</form>` as const,
  );
  assert.equal(form.elements.length, 16);
  assert.deepEqual(entriesOf(new FormData(form)), []);
});

test("forms: The button that was pressed", () => {
  const form = formOf(
    '<form><button name="a" value="1" id="b1"></button><button name="b" id="b2"></button><input type="submit" name="c" value="2" id="b3"><input type="image" name="d" id="b4"><input type="image" id="b5"></form>',
  );
  assert.deepEqual(
    ["b1", "b2", "b3", "b4", "b5"].map((id) =>
      entriesWith(form, submitterOf(form, id)),
    ),
    [
      [["a", "1"]],
      [["b", ""]],
      [["c", "2"]],
      [
        ["d.x", "0"],
        ["d.y", "0"],
      ],
      [
        ["x", "0"],
        ["y", "0"],
      ],
    ],
  );
});

test("forms: A button that is disabled", () => {
  const form = formOf(
    '<form><input name="a" value="1"><button name="b" value="2" disabled id="b"></button></form>',
  );
  assert.deepEqual(entriesWith(form, submitterOf(form, "b")), [["a", "1"]]);
});

test("forms: The name of the encoding", () => {
  assert.deepEqual(
    entriesOf(
      new FormData(
        formOf(
          '<form><input type="hidden" name="_CHARSET_" value="x"><input type="text" name="_charset_" value="y"></form>',
        ),
      ),
    ),
    [
      ["_CHARSET_", "UTF-8"],
      ["_charset_", "y"],
    ],
  );
});

test("forms: What is no form", () => {
  const paragraph = parse("<p>").querySelector("p");
  const formOfJsdom = new JSDOM("<form>").window.document.querySelector("form");
  assert.ok(paragraph);
  assert.ok(formOfJsdom);
  for (const value of [paragraph, "a text", formOfJsdom])
    assert.throws(() => made(value), TypeError);
});

test("forms: What is no submit button", () => {
  const form = formOf(
    '<form><input id="a"><button type="button" id="b"></button><button type="reset" id="c"></button><input type="reset" id="d"></form>',
  );
  for (const id of ["a", "b", "c", "d"])
    assert.throws(() => made(form, submitterOf(form, id)), TypeError, id);
});

test("forms: The button of another form", () => {
  const form = formOf(
    '<form></form><form><button id="other"></button></form><button id="lone"></button>',
  );
  for (const id of ["other", "lone"])
    assert.throws(
      () => made(form, submitterOf(form, id)),
      (error) =>
        error instanceof DOMException && error.name === "NotFoundError",
      id,
    );
});

test("forms: A form that a test made", () => {
  const document = parse("");
  const form = document.createElement("form");
  assert.deepEqual(entriesOf(new FormData(form)), []);
  document.body.appendChild(form);
  assert.deepEqual(entriesOf(new FormData(form)), []);
});

test("forms: What fetch takes", async () => {
  const empty = new FormData();
  assert.deepEqual(Array.from(empty), []);
  assert.ok(empty instanceof globalThis.FormData);
  const data = new FormData(formOf('<form><input name="a" value="1"></form>'));
  data.append("b", "2");
  const request = new Request("http://lumeki.test/", {
    method: "POST",
    body: data,
  });
  assert.match(
    request.headers.get("content-type") ?? "",
    /^multipart\/form-data; boundary=/u,
  );
  assert.deepEqual(Array.from(await request.formData()), [
    ["a", "1"],
    ["b", "2"],
  ]);
});
