import assert from "node:assert/strict";

import {
  type Document,
  type Element,
  HTMLFormElement,
  HTMLInputElement,
  HTMLOptionElement,
  HTMLSelectElement,
  parse,
} from "lumeki";

export const typesWithoutATextOfTheirOwn = [
  "hidden",
  "submit",
  "image",
  "reset",
  "button",
  "checkbox",
  "radio",
];

export const typesThatAreNotHeld = [
  "month",
  "week",
  "time",
  "datetime-local",
  "range",
  "color",
];

interface Holder {
  querySelectorAll: (selector: string) => Iterable<Element>;
}

type ClassOf<Kind> = abstract new (...values: never[]) => Kind;

export function allIn<Kind extends Element>(
  holder: Holder,
  selector: string,
  Class: ClassOf<Kind>,
) {
  const found = Array.from(holder.querySelectorAll(selector));
  assert.ok(found.length > 0, `nothing is found by ${selector}`);
  return found.map((each) => {
    assert.ok(each instanceof Class, `${selector} finds another class`);
    return each;
  });
}

export function firstIn<Kind extends Element>(
  holder: Holder,
  selector: string,
  Class: ClassOf<Kind>,
) {
  return allIn(holder, selector, Class)[0];
}

export function inputsOf(html: string) {
  return allIn(parse(html), "input", HTMLInputElement);
}

export function inputOf(html: string) {
  return inputsOf(html)[0];
}

export function selectsOf(html: string) {
  return allIn(parse(html), "select", HTMLSelectElement);
}

export function optionsOf(html: string) {
  return allIn(parse(html), "option", HTMLOptionElement);
}

export function formOf(html: string) {
  return firstIn(parse(html), "form", HTMLFormElement);
}

function asUnknown(value: unknown) {
  return value;
}

export function memberOf(holder: object, member: string) {
  return asUnknown(Reflect.get(holder, member));
}

export function called(holder: object, member: string, given: unknown[]) {
  const method = memberOf(holder, member);
  assert.ok(typeof method === "function", `${member} is no method`);
  return asUnknown(Reflect.apply(method, holder, given));
}

export function htmlOf(document: Document) {
  const html = document.documentElement?.outerHTML;
  assert.ok(html);
  return html;
}

export function placesOfTheSelected(select: HTMLSelectElement) {
  return Array.from(select.options)
    .filter((option) => option.selected)
    .map((option) => option.index);
}

export function assertChangesNoDocument(change: () => void, member: string) {
  assert.throws(change, (error) => {
    assert.ok(error instanceof TypeError);
    assert.match(error.message, /^lumeki does not change a document through/u);
    assert.ok(error.message.includes(member), error.message);
    return true;
  });
}

export function assertIsRefused(change: () => unknown, name: string) {
  assert.throws(change, (error) => {
    assert.ok(error instanceof DOMException);
    assert.equal(error.name, name);
    return true;
  });
}

export function assertIsNotHeld(read: () => unknown, parts: string[]) {
  assert.throws(read, (error) => {
    assert.ok(error instanceof Error);
    assert.equal(error.name, "NotHeldError");
    for (const part of parts)
      assert.ok(error.message.includes(part), error.message);
    return true;
  });
}
