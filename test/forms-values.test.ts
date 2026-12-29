import assert from "node:assert/strict";
import { test } from "node:test";

import {
  FormData,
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
  htmlOf,
  inputOf,
  inputsOf,
  typesThatAreNotHeld,
  typesWithoutATextOfTheirOwn,
} from "lumeki/test/fields";

const valuesThatFit = [
  { type: "text", value: "a", other: "b" },
  { type: "search", value: "a", other: "b" },
  { type: "tel", value: "010", other: "011" },
  { type: "url", value: "https://a.example/", other: "https://b.example/" },
  { type: "email", value: "a@b.example", other: "c@d.example" },
  { type: "password", value: "a", other: "b" },
  { type: "number", value: "1.5", other: "-2e3" },
  { type: "date", value: "2026-02-28", other: "2027-01-01" },
];

const fieldsOfText = valuesThatFit
  .map(({ type, value }) => `<input type="${type}" value="${value}">` as const)
  .join("");

test("forms: The value that the page gives", () => {
  const document = parse(
    `${fieldsOfText}<input><textarea>\nb&#13;&#10;c</textarea>` as const,
  );
  const fields = allIn(document, "input", HTMLInputElement);
  for (const [place, { value }] of valuesThatFit.entries()) {
    assert.equal(fields[place].value, value);
    assert.equal(fields[place].defaultValue, value);
  }
  assert.equal(fields.length, valuesThatFit.length + 1);
  assert.equal(fields[valuesThatFit.length].value, "");
  assert.equal(fields[valuesThatFit.length].defaultValue, "");
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  assert.equal(area.value, "b\nc");
  assert.equal(area.defaultValue, "b\r\nc");
});

test("forms: A value that a test sets", () => {
  const document = parse(
    `${fieldsOfText}<input value="a"><textarea>a</textarea>` as const,
  );
  const written = htmlOf(document);
  const fields = allIn(document, "input", HTMLInputElement);
  const withoutAType = { type: "no type", value: "a", other: "b" };
  for (const [place, { type, value, other }] of [
    ...valuesThatFit,
    withoutAType,
  ].entries()) {
    fields[place].value = other;
    assert.equal(fields[place].value, other, type);
    assert.equal(fields[place].defaultValue, value);
    assert.equal(fields[place].getAttribute("value"), value);
  }
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  area.value = "b";
  assert.equal(area.value, "b");
  assert.equal(area.defaultValue, "a");
  assert.equal(area.textContent, "a");
  assert.equal(htmlOf(document), written);
});

function valuesAfterSetting(html: string, values: string[]) {
  const field = inputOf(html);
  return values.map((value) => {
    field.value = value;
    return field.value;
  });
}

test("forms: A default value that changes before and after a value is set", () => {
  const document = parse('<input value="a"><textarea>a</textarea>');
  const field = firstIn(document, "input", HTMLInputElement);
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  const valuesNow = () =>
    [field, area].map(({ value, defaultValue }) => [value, defaultValue]);
  const changeTheDefault = (to: string) => {
    field.setAttribute("value", to);
    area.textContent = to;
  };
  changeTheDefault("b");
  assert.deepEqual(valuesNow(), [
    ["b", "b"],
    ["b", "b"],
  ]);
  field.value = "x";
  area.value = "x";
  assert.deepEqual(valuesNow(), [
    ["x", "b"],
    ["x", "b"],
  ]);
  changeTheDefault("c");
  assert.deepEqual(valuesNow(), [
    ["x", "c"],
    ["x", "c"],
  ]);
});

function betweenWhiteSpace(text: string) {
  return ` \t\f${text}\f\t ` as const;
}

test("forms: A value that is cleaned", () => {
  for (const html of [
    "<input>",
    '<input type="text">',
    '<input type="search">',
    '<input type="tel">',
    '<input type="password">',
  ])
    assert.deepEqual(
      valuesAfterSetting(html, ["a\nb", "a\r\nb"]),
      ["ab", "ab"],
      html,
    );
  assert.deepEqual(
    valuesAfterSetting('<input type="url">', [
      betweenWhiteSpace("https://a.exa\nmple/"),
    ]),
    ["https://a.example/"],
  );
  assert.deepEqual(
    valuesAfterSetting('<input type="email">', [betweenWhiteSpace("a@\nb")]),
    ["a@b"],
  );
  assert.deepEqual(
    valuesAfterSetting('<input type="email" multiple>', [
      ["a@b", "c@d"].map(betweenWhiteSpace).join(","),
      "a@\nb,c@\rd",
    ]),
    ["a@b,c@d", "a@b,c@d"],
  );
  assert.deepEqual(
    valuesAfterSetting('<input type="number">', ["abc", " 1", "1e3"]),
    ["", "", "1e3"],
  );
  assert.deepEqual(
    valuesAfterSetting('<input type="date">', ["2026-02-30", "2026-02-28"]),
    ["", "2026-02-28"],
  );
  const area = firstIn(parse("<textarea>"), "textarea", HTMLTextAreaElement);
  area.value = "a\r\nb\rc\nd";
  assert.equal(area.value, "a\nb\nc\nd");
});

test("forms: A default value that is cleaned", () => {
  const fields = inputsOf(
    `<input type="number" value="abc"><input type="date" value="x">${[
      "text",
      "search",
      "tel",
      "password",
    ]
      .map((type) => `<input type="${type}" value="a&#10;b">` as const)
      .join(
        "",
      )}<input type="url" value=" a&#10;b "><input type="email" value=" a&#10;b "><input type="email" multiple value=" a@b , c@&#10;d ">` as const,
  );
  assert.deepEqual(
    fields.map((field) => field.value),
    ["", "", "ab", "ab", "ab", "ab", "ab", "ab", "a@b,c@d"],
  );
  assert.deepEqual(
    fields.map((field) => field.defaultValue),
    [
      "abc",
      "x",
      "a\nb",
      "a\nb",
      "a\nb",
      "a\nb",
      " a\nb ",
      " a\nb ",
      " a@b , c@\nd ",
    ],
  );
  const area = firstIn(
    parse("<textarea>a&#13;&#10;b&#13;c</textarea>"),
    "textarea",
    HTMLTextAreaElement,
  );
  assert.deepEqual([area.value, area.defaultValue], ["a\nb\nc", "a\r\nb\rc"]);
});

test("forms: An element inside a textarea", () => {
  const document = parse("<textarea>one</textarea>");
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  const inside = document.createElement("div");
  inside.textContent = "inside";
  area.append(inside);
  assert.deepEqual([area.value, area.defaultValue], ["one", "one"]);
  area.append(" two");
  assert.deepEqual([area.value, area.defaultValue], ["one two", "one two"]);
});

test("forms: A type that the Standard does not know", () => {
  const fields = inputsOf(
    '<input type="TEXT" value="a"><input type="whatever" value="b">',
  );
  assert.deepEqual(
    fields.map((field) => field.value),
    ["a", "b"],
  );
  for (const field of fields) {
    field.value = "c\nd";
    assert.equal(field.value, "cd");
  }
});

function assertRefusesTheKind(change: () => unknown, member: string) {
  assert.throws(change, (error) => {
    assert.ok(error instanceof TypeError);
    assert.ok(error.message.startsWith(member), error.message);
    return true;
  });
}

test("forms: A value of another kind", () => {
  const document = parse(
    '<input value="a"><textarea>a</textarea><input type="checkbox"><select><option>a</option><option selected>b</option></select>',
  );
  const [text, box] = allIn(document, "input", HTMLInputElement);
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  const select = firstIn(document, "select", HTMLSelectElement);
  const [first] = select.options;
  for (const [holder, member, value, name] of [
    [text, "value", null, "value of <input>"],
    [text, "value", 5, "value of <input>"],
    [area, "value", null, "value of <textarea>"],
    [area, "value", 5, "value of <textarea>"],
    [select, "value", null, "value of <select>"],
    [box, "checked", "yes", "checked of <input>"],
    [first, "selected", "yes", "selected of <option>"],
    [select, "selectedIndex", "1", "selectedIndex of <select>"],
  ] as const)
    assertRefusesTheKind(() => Reflect.set(holder, member, value), name);
  assert.deepEqual(
    [text.value, area.value, box.checked, first.selected],
    ["a", "a", false, false],
  );
  assert.deepEqual([select.value, select.selectedIndex], ["b", 1]);
});

test("forms: Null for a choice, an option and a place", () => {
  const document = parse(
    '<input type="checkbox" checked><select><option>a</option><option selected>b</option></select>',
  );
  const written = htmlOf(document);
  const box = firstIn(document, "input", HTMLInputElement);
  const select = firstIn(document, "select", HTMLSelectElement);
  const [, second] = select.options;
  for (const [holder, member, name] of [
    [box, "checked", "checked of <input>"],
    [second, "selected", "selected of <option>"],
    [select, "selectedIndex", "selectedIndex of <select>"],
  ] as const)
    assertRefusesTheKind(() => Reflect.set(holder, member, null), name);
  assert.deepEqual(
    [box.checked, second.selected, select.selectedIndex],
    [true, true, 1],
  );
  assert.equal(htmlOf(document), written);
});

const membersThatWriteTheirKind = [
  {
    refused: [null, 5],
    members: {
      "input[name=text]": ["name", "type", "defaultValue"],
      textarea: ["defaultValue"],
      "input[type=hidden]": ["value"],
      button: ["value"],
      option: ["value", "text"],
      form: ["method", "enctype"],
    },
  },
  {
    refused: ["yes", null],
    members: {
      "input[name=text]": ["disabled", "required", "readOnly", "multiple"],
      "input[type=checkbox]": ["defaultChecked"],
      option: ["defaultSelected"],
      form: ["noValidate"],
    },
  },
  {
    refused: ["5", null],
    members: { textarea: ["rows"], select: ["size"] },
  },
];

test("forms: A member that writes, given a value of another kind", () => {
  const document = parse(
    '<form method="post"><input name="text" type="search" value="a"><textarea rows="3">a</textarea><input type="hidden" value="a"><button value="a"></button><input type="checkbox" checked><select size="1"><option>a</option><option selected>b</option></select></form>',
  );
  const written = htmlOf(document);
  for (const { refused, members } of membersThatWriteTheirKind)
    for (const [selector, names] of Object.entries(members)) {
      const element = document.querySelector(selector);
      assert.ok(element, selector);
      for (const name of names)
        for (const value of refused)
          assertRefusesTheKind(
            () => Reflect.set(element, name, value),
            `${name} of <${element.localName}>`,
          );
    }
  assert.equal(htmlOf(document), written);
  const text = firstIn(document, "input[name=text]", HTMLInputElement);
  const box = firstIn(document, "input[type=checkbox]", HTMLInputElement);
  const select = firstIn(document, "select", HTMLSelectElement);
  assert.deepEqual(
    [text.value, text.type, box.checked, select.selectedIndex],
    ["a", "search", true, 1],
  );
});

function answersOfEachType(attribute: string) {
  const document = parse(
    `${[...typesWithoutATextOfTheirOwn, "file"]
      .map((type) => `<input type="${type}" ${attribute}>` as const)
      .join("")}<button ${attribute}></button>` as const,
  );
  return {
    values: allIn(document, "input", HTMLInputElement).map(
      ({ value }) => value,
    ),
    defaults: allIn(document, "input", HTMLInputElement).map(
      ({ defaultValue }) => defaultValue,
    ),
    ofTheButton: firstIn(document, "button", HTMLButtonElement).value,
  };
}

function eachWith(answer: string) {
  return typesWithoutATextOfTheirOwn.map(() => answer);
}

test("forms: With the attribute and without it", () => {
  assert.deepEqual(answersOfEachType('value="a"'), {
    values: [...eachWith("a"), ""],
    defaults: [...eachWith("a"), "a"],
    ofTheButton: "a",
  });
  assert.deepEqual(answersOfEachType('value=""'), {
    values: [...eachWith(""), ""],
    defaults: [...eachWith(""), ""],
    ofTheButton: "",
  });
  assert.deepEqual(answersOfEachType(""), {
    values: ["", "", "", "", "", "on", "on", ""],
    defaults: [...eachWith(""), ""],
    ofTheButton: "",
  });
});

test("forms: Setting it", () => {
  for (const type of typesWithoutATextOfTheirOwn) {
    const field = inputOf(`<input type="${type}">`);
    for (const text of ["a", ""]) {
      field.value = text;
      assert.deepEqual(
        [field.getAttribute("value"), field.value, field.defaultValue],
        [text, text, text],
        type,
      );
      assert.equal(field.checked, false, type);
    }
  }
});

test("forms: Setting the value of a field of files", () => {
  const field = inputOf('<input type="file">');
  field.value = "";
  assert.equal(field.value, "");
  assert.throws(
    () => {
      field.value = "a";
    },
    (error) =>
      error instanceof DOMException && error.name === "InvalidStateError",
  );
});

test("forms: Each type that is not held", async (context) => {
  for (const type of typesThatAreNotHeld)
    await context.test(type, () => {
      const document = parse(
        `<form><input type="${type}" value="a"></form><input type="${type}">`,
      );
      const form = firstIn(document, "form", HTMLFormElement);
      const [field, withoutAValue] = allIn(document, "input", HTMLInputElement);
      const named = `<input type="${type}">` as const;
      for (const [member, use] of [
        ["value", () => field.value],
        [
          "value",
          () => {
            field.value = "b";
          },
        ],
        ["validity", () => field.validity],
        ["willValidate", () => field.willValidate],
        ["checkValidity", () => field.checkValidity()],
      ] as const)
        assertIsNotHeld(use, [member, named]);
      assertIsNotHeld(() => form.checkValidity(), [named]);
      assertIsNotHeld(() => new FormData(form), [named]);
      assert.equal(field.defaultValue, "a");
      assert.equal(withoutAValue.defaultValue, "");
    });
});

test("forms: Fields whose entries are not held", () => {
  assertIsNotHeld(
    () => new FormData(formOf('<form><input name="a" dirname="a.dir">')),
    ["dirname"],
  );
  assertIsNotHeld(
    () => new FormData(formOf('<form><textarea name="b" wrap="hard">')),
    ["wrap"],
  );
  assert.deepEqual(
    Array.from(
      new FormData(formOf('<form><input name="c" dirname="" value="1">')),
    ),
    [["c", "1"]],
  );
});
