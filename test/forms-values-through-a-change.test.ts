import assert from "node:assert/strict";
import { test } from "node:test";

import type { HTMLInputElement } from "lumeki";
import {
  assertIsNotHeld,
  inputOf,
  typesThatAreNotHeld,
  typesWithoutATextOfTheirOwn,
} from "lumeki/test/fields";

type AttributeOfTheValue = "type" | "value";

function valueAfter(
  field: HTMLInputElement,
  attribute: AttributeOfTheValue,
  to: string,
) {
  field.setAttribute(attribute, to);
  return field.value;
}

function attributeValueOf(field: HTMLInputElement) {
  return field.getAttribute("value");
}

test("forms: A text that becomes a hidden field and a text again", () => {
  const field = inputOf('<input value="1">');
  field.value = "x";
  assert.equal(field.value, "x");
  assert.equal(attributeValueOf(field), "1");
  assert.equal(valueAfter(field, "type", "hidden"), "x");
  assert.equal(attributeValueOf(field), "x");
  assert.equal(valueAfter(field, "type", "text"), "x");
  assert.equal(valueAfter(field, "value", "z"), "z");
});

test("forms: Each type without a text of its own", () => {
  for (const type of typesWithoutATextOfTheirOwn) {
    const field = inputOf('<input value="1">');
    field.value = "x";
    assert.equal(valueAfter(field, "type", type), "x", type);
    assert.equal(attributeValueOf(field), "x", type);
  }
});

test("forms: An empty value", () => {
  const field = inputOf('<input value="1">');
  field.value = "";
  assert.equal(valueAfter(field, "type", "hidden"), "1");
  assert.equal(valueAfter(field, "type", "text"), "1");
  assert.equal(attributeValueOf(field), "1");
});

test("forms: A field of files and a text again", () => {
  const field = inputOf('<input value="1">');
  field.value = "x";
  assert.equal(valueAfter(field, "type", "file"), "");
  assert.equal(valueAfter(field, "type", "text"), "1");
});

test("forms: A box without the attribute value becomes a text", () => {
  assert.equal(
    valueAfter(inputOf('<input type="checkbox">'), "type", "text"),
    "",
  );
});

test("forms: A number that becomes a hidden field and a text", () => {
  const field = inputOf('<input type="number" value="abc">');
  assert.equal(valueAfter(field, "type", "hidden"), "abc");
  assert.equal(valueAfter(field, "type", "text"), "abc");
});

test("forms: A value that a test set", () => {
  const field = inputOf('<input type="text">');
  field.value = "abc";
  assert.equal(valueAfter(field, "type", "number"), "");
  assert.equal(valueAfter(field, "type", "text"), "");
  const another = inputOf('<input type="text">');
  another.value = " x ";
  assert.equal(valueAfter(another, "type", "email"), "x");
  assert.equal(valueAfter(another, "type", "text"), "x");
});

test("forms: A value that no test set", () => {
  const field = inputOf('<input type="number" value="abc">');
  assert.equal(valueAfter(field, "type", "text"), "");
  assert.equal(valueAfter(field, "value", "abc"), "abc");
});

test("forms: A type that is removed", () => {
  const field = inputOf('<input type="hidden" value="a\nb">');
  field.removeAttribute("type");
  assert.equal(field.value, "ab");
});

test("forms: A mail that gets and loses multiple", () => {
  const field = inputOf('<input type="email">');
  field.value = "a@b.c , d@e.f";
  assert.equal(field.value, "a@b.c , d@e.f");
  field.setAttribute("multiple", "");
  assert.equal(field.value, "a@b.c,d@e.f");
  field.removeAttribute("multiple");
  assert.equal(field.value, "a@b.c,d@e.f");
});

test("forms: A mail that no test set", () => {
  const field = inputOf('<input type="email" value="a@b.c , d@e.f">');
  field.setAttribute("multiple", "");
  assert.equal(field.value, "a@b.c,d@e.f");
  field.removeAttribute("multiple");
  assert.equal(field.value, "a@b.c,d@e.f");
  assert.equal(valueAfter(field, "value", "z"), "a@b.c,d@e.f");
});

test("forms: A mail whose value needs no cleaning", () => {
  const field = inputOf('<input type="email" value="a@b.c">');
  field.setAttribute("multiple", "");
  assert.equal(field.value, "a@b.c");
  assert.equal(valueAfter(field, "value", "z"), "a@b.c");
});

test("forms: Multiple goes from a mail with a line break inside an address", () => {
  const field = inputOf('<input type="email" multiple>');
  field.value = "a@\nb.c";
  assert.equal(field.value, "a@\nb.c");
  field.removeAttribute("multiple");
  assert.equal(field.value, "a@b.c");
});

test("forms: A field of each type that is not held changes its type", () => {
  for (const type of typesThatAreNotHeld) {
    const named = `<input type="${type}">` as const;
    const field = inputOf(named);
    field.setAttribute("type", type);
    for (const leave of [
      () => {
        field.setAttribute("type", "text");
      },
      () => {
        field.removeAttribute("type");
      },
    ]) {
      assertIsNotHeld(leave, [named]);
      assert.equal(field.getAttribute("type"), type);
    }
  }
});

test("forms: A text that becomes a range", () => {
  const field = inputOf('<input type="text">');
  field.value = "x";
  field.setAttribute("type", "range");
  assertIsNotHeld(() => {
    field.setAttribute("type", "text");
  }, ['<input type="range">']);
  assert.equal(field.getAttribute("type"), "range");
});
