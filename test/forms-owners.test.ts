import assert from "node:assert/strict";
import { test } from "node:test";

import {
  type Element,
  HTMLButtonElement,
  HTMLFormElement,
  HTMLInputElement,
  HTMLSelectElement,
  HTMLTextAreaElement,
  parse,
} from "lumeki";
import {
  allIn,
  assertIsNotHeld,
  firstIn,
  formOf,
  inputsOf,
  memberOf,
} from "lumeki/test/fields";

const tagsThatTellTheirForm = [
  "button",
  "fieldset",
  "input",
  "object",
  "output",
  "select",
  "textarea",
];

function formOfEach(document: Element | ReturnType<typeof parse>) {
  return (selector: string) => {
    const found = document.querySelector(selector);
    assert.ok(found, selector);
    return memberOf(found, "form");
  };
}

test("forms: The form around a field", () => {
  const document = parse(
    `<form><div>${tagsThatTellTheirForm
      .map((tag) => `<${tag}></${tag}>` as const)
      .join(
        "",
      )}<select id="s"><option id="o">a</option></select></div></form><input id="outside"><option id="lone">b</option>` as const,
  );
  const form = firstIn(document, "form", HTMLFormElement);
  for (const selector of [...tagsThatTellTheirForm, "#o"])
    assert.equal(formOfEach(document)(`form ${selector}`), form, selector);
  assert.equal(formOfEach(document)("#outside"), null);
  assert.equal(formOfEach(document)("#lone"), null);
});

test("forms: The form that a field names", () => {
  const document = parse(
    '<form id="f"></form><input form="f" id="outside"><form id="g"><input form="f" id="inside"><input form="p" id="to-a-paragraph"><input form="twice" id="to-two"><input form="none" id="to-nothing"></form><p id="p"></p><p id="twice"></p><form id="twice"></form>',
  );
  const named = firstIn(document, "#f", HTMLFormElement);
  const form = formOfEach(document);
  assert.equal(form("#outside"), named);
  assert.equal(form("#inside"), named);
  assert.equal(form("#to-a-paragraph"), null);
  assert.equal(form("#to-two"), null);
  assert.equal(form("#to-nothing"), null);
});

test("forms: A form that only the parser ties to its fields", () => {
  const [field] = inputsOf(
    "<table><form><tr><td><input></td></tr></form></table>",
  );
  assert.equal(field.form, null);
});

const formWithFieldsOfEachKind =
  '<input form="f" id="before"><form id="f"><fieldset id="1"><input id="2"></fieldset><input type="image"><select id="3"><option>a</option></select><button id="4"></button><output id="5"></output><object id="6"></object><label></label><input form="g"></form><form id="g"></form><textarea form="f" id="7"></textarea>';

test("forms: The fields of a form", () => {
  const form = formOf(formWithFieldsOfEachKind);
  const { elements } = form;
  const ids = ["before", "1", "2", "3", "4", "5", "6", "7"];
  assert.deepEqual(
    Array.from(elements, ({ id }) => id),
    ids,
  );
  assert.deepEqual(
    ids.map((_, place) => elements[place].id),
    ids,
  );
  assert.equal(elements.length, 8);
  assert.equal(form.length, 8);
});

test("forms: A form without fields", () => {
  const form = formOf("<form><p>a</p></form>");
  assert.deepEqual(Array.from(form.elements), []);
  assert.equal(form.length, 0);
});

test("forms: The names of the fields of a form", () => {
  const form = formOf(
    '<form><input name="mail"><input id="code"><input name="method"></form>',
  );
  for (const name of ["mail", "code", "method"])
    assertIsNotHeld(() => Reflect.get(form, name), [name, "<form>"]);
  assertIsNotHeld(() => Reflect.get(form.elements, "mail"), ["mail"]);
});

test("forms: A form without a field of that name", () => {
  const form = formOf('<form><input name="mail"></form>');
  assert.equal(form.method, "get");
  assert.equal(Reflect.get(form, "whatever"), undefined);
});

function hasALength(value: object): value is ArrayLike<unknown> {
  return "length" in value;
}

test("forms: The places of the fields of a form", () => {
  const form = formOf("<form><input><textarea></textarea></form>");
  for (const place of ["0", "1"])
    assertIsNotHeld(() => Reflect.get(form, place), [place, "<form>"]);
  assert.equal(Reflect.get(form, "2"), undefined);
  assert.ok(hasALength(form));
  assertIsNotHeld(() => Array.from(form), ["0", "<form>"]);
});

const attributesAsMembers = [
  {
    member: "name",
    attribute: "name",
    tags: ["form", "input", "textarea", "select", "button", "fieldset"],
  },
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
];

function memberIn(
  html: string,
  { tag, member }: { tag: string; member: string },
) {
  const element = parse(html).querySelector(tag);
  assert.ok(element, html);
  return memberOf(element, member);
}

test("forms: Attributes that are there and missing", async (context) => {
  for (const { member, attribute, tags } of attributesAsMembers)
    for (const tag of tags)
      await context.test(`${member} of ${tag}`, () => {
        const isAText = member === "name";
        assert.equal(
          memberIn(`<${tag} ${attribute}="a b">`, { tag, member }),
          isAText ? "a b" : true,
        );
        assert.equal(
          memberIn(`<${tag}>`, { tag, member }),
          isAText ? "" : false,
        );
      });
});

test("forms: The type of an input", () => {
  assert.deepEqual(
    inputsOf('<input type="CHECKBOX"><input type="whatever"><input>').map(
      (field) => field.type,
    ),
    ["checkbox", "text", "text"],
  );
});

test("forms: The type of a button", () => {
  assert.deepEqual(
    allIn(
      parse(
        '<button></button><button type="SUBMIT"></button><button type="RESET"></button><button type="button"></button><button type="x"></button><button command="close"></button><button commandfor="a"></button>',
      ),
      "button",
      HTMLButtonElement,
    ).map((button) => button.type),
    ["submit", "submit", "reset", "button", "submit", "button", "button"],
  );
});

test("forms: The type of a select and of a textarea", () => {
  const document = parse(
    "<select></select><select multiple></select><textarea></textarea>",
  );
  assert.deepEqual(
    allIn(document, "select", HTMLSelectElement).map((select) => select.type),
    ["select-one", "select-multiple"],
  );
  assert.equal(
    firstIn(document, "textarea", HTMLTextAreaElement).type,
    "textarea",
  );
});

test("forms: How a form sends", () => {
  assert.deepEqual(
    allIn(
      parse(
        '<form></form><form method="POST" enctype="MULTIPART/FORM-DATA"></form><form method="dialog" enctype="text/plain"></form><form method="put" enctype="x"></form>',
      ),
      "form",
      HTMLFormElement,
    ).map((form) => [form.method, form.enctype]),
    [
      ["get", "application/x-www-form-urlencoded"],
      ["post", "multipart/form-data"],
      ["dialog", "text/plain"],
      ["get", "application/x-www-form-urlencoded"],
    ],
  );
  assert.ok(inputsOf("<input>")[0] instanceof HTMLInputElement);
});
