import { parse } from "lumeki";
import { elementOf, tagsOfEachKind } from "lumeki/test/holders";
import { expect, test } from "vitest";

const document = parse('<p class="a">b</p>');
const paragraph = document.querySelector("p");

test("an element", () => {
  expect(paragraph).toBeNull();
});

test("a document", () => {
  expect(document).toBeNull();
});

test("a text", () => {
  expect(paragraph?.firstChild).toBeNull();
});

test("a list", () => {
  expect(document.querySelectorAll("p")).toBeNull();
});

test("an element of each tag", () => {
  expect(tagsOfEachKind().map((tag) => elementOf(tag))).toBeNull();
});

test("elements that differ", () => {
  expect(paragraph).toEqual(parse('<p class="b">b</p>').querySelector("p"));
});
