import assert from "node:assert/strict";
import { test } from "node:test";

import { assert as assertForAll, property } from "fast-check";
import { JSDOM } from "jsdom";
import { FormData, HTMLFormElement, parse } from "lumeki";
import { firstIn, memberOf } from "lumeki/test/fields";
import { forms } from "lumeki/test/random-forms";
import { z } from "zod";

interface Found {
  getAttribute: (name: string) => string | null;
}

interface Asked {
  querySelectorAll: (selector: string) => Iterable<Found>;
}

const flags = [
  "valueMissing",
  "typeMismatch",
  "patternMismatch",
  "rangeUnderflow",
  "rangeOverflow",
  "stepMismatch",
  "tooLong",
  "tooShort",
  "badInput",
  "customError",
  "valid",
];

const membersOfATag = {
  input: ["value", "defaultValue", "checked", "type", "willValidate"],
  textarea: ["value", "defaultValue", "willValidate"],
  select: ["value", "selectedIndex", "type", "willValidate"],
  option: ["selected", "value", "index"],
};

function choosesAnewInJsdomAlone(option: Found, to: unknown) {
  return (
    option.getAttribute("data-member") === "selected" &&
    memberOf(option, "selected") === to
  );
}

function change(document: Asked) {
  for (const element of document.querySelectorAll("[data-member]")) {
    const to = z
      .unknown()
      .parse(JSON.parse(element.getAttribute("data-to") ?? ""));
    if (!choosesAnewInJsdomAlone(element, to))
      Reflect.set(element, element.getAttribute("data-member") ?? "", to);
  }
}

function flagsOf(field: Found) {
  const validity = memberOf(field, "validity");
  assert.ok(typeof validity === "object" && validity !== null);
  return flags.map((flag) => memberOf(validity, flag));
}

function answersOf(document: Asked) {
  return {
    members: Object.entries(membersOfATag).map(([tag, members]) =>
      Array.from(document.querySelectorAll(tag), (element) =>
        members.map((member) => memberOf(element, member)),
      ),
    ),
    flags: Array.from(
      document.querySelectorAll("input, textarea, select"),
      flagsOf,
    ),
  };
}

function entriesOf(data: Iterable<[string, unknown]>) {
  return Array.from(data, ([name, value]) => [
    name,
    typeof value === "string" ? value : "a file",
  ]);
}

function answersOfJsdom(html: string) {
  const { window } = new JSDOM(html);
  const form = window.document.querySelector("form");
  assert.ok(form);
  change(window.document);
  return {
    ...answersOf(window.document),
    passes: form.checkValidity(),
    entries: entriesOf(new window.FormData(form)),
  };
}

function answersOfLumeki(html: string) {
  const document = parse(html);
  const form = firstIn(document, "form", HTMLFormElement);
  change(document);
  return {
    ...answersOf(document),
    passes: form.checkValidity(),
    entries: entriesOf(new FormData(form)),
  };
}

test("the fields and the entries of random forms answer as those of jsdom", async () => {
  await assertForAll(
    property(forms, (html) => {
      assert.deepEqual(answersOfLumeki(html), answersOfJsdom(html), html);
    }),
    { numRuns: 300 },
  );
});
