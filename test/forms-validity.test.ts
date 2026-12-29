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
  firstIn,
  inputOf,
  inputsOf,
  selectsOf,
} from "lumeki/test/fields";

type Field =
  | HTMLButtonElement
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

type Flag = keyof Field["validity"];

function isAField(element: Element): element is Field {
  return (
    element instanceof HTMLButtonElement ||
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

function fieldsOf(html: string) {
  return Array.from(
    parse(html).querySelectorAll("button, input, select, textarea"),
  ).filter(isAField);
}

function flagAfterEach(html: string, flag: Flag, values: string[]) {
  const field = inputOf(html);
  return values.map((value) => {
    field.value = value;
    assert.equal(field.validity.valid, !field.validity[flag], value);
    return field.validity[flag];
  });
}

const typesOfText = [
  "text",
  "search",
  "tel",
  "url",
  "email",
  "password",
  "number",
  "date",
];

test("forms: A required field of text without a value", () => {
  const fields = fieldsOf(
    `<textarea required></textarea>${typesOfText
      .map((type) => `<input type="${type}" required>` as const)
      .join("")}` as const,
  );
  assert.equal(fields.length, 9);
  for (const { validity } of fields)
    assert.deepEqual([validity.valueMissing, validity.valid], [true, false]);
});

test("forms: A required choice without a value", () => {
  const fields = fieldsOf(
    '<input type="checkbox" required><input type="file" required><select required></select><select required size="3"><option>a</option></select><select required><option value="">a</option><option>b</option></select><input type="radio" name="r" required><input type="radio" name="r">',
  );
  assert.deepEqual(
    fields.map((field) => field.validity.valueMissing),
    [true, true, true, true, true, true, true],
  );
});

test("forms: A required field with a value", () => {
  const document = parse(
    '<input required><textarea required></textarea><input type="checkbox" required><input type="radio" name="r" required><input type="radio" name="r"><select required><option value="">a</option><option>b</option></select>',
  );
  const [text, box, required, other] = allIn(
    document,
    "input",
    HTMLInputElement,
  );
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  const select = firstIn(document, "select", HTMLSelectElement);
  text.value = "a";
  area.value = "a";
  box.checked = true;
  other.checked = true;
  select.options[1].selected = true;
  for (const { validity } of [text, area, box, required, other, select])
    assert.deepEqual([validity.valueMissing, validity.valid], [false, true]);
});

test("forms: A required field that nobody can fill", () => {
  assert.deepEqual(
    fieldsOf(
      "<input required disabled><input required readonly><textarea required readonly></textarea><textarea required disabled></textarea>",
    ).map((field) => field.validity.valueMissing),
    [false, false, false, false],
  );
});

test("forms: A field that is not required", () => {
  const fields = fieldsOf(
    '<input><textarea></textarea><input type="checkbox"><input type="radio" name="r"><input type="file"><select><option value="">a</option></select>',
  );
  assert.equal(fields.length, 6);
  for (const { validity } of fields)
    assert.deepEqual([validity.valueMissing, validity.valid], [false, true]);
});

test("forms: A select whose selected option is no placeholder", () => {
  assert.deepEqual(
    selectsOf(
      '<select required><optgroup><option value="">a</option></optgroup></select><select required multiple><option value="" selected>a</option></select><select required size="2"><option value="" selected>a</option></select><select required><option>a</option><option value="" selected>b</option></select><select required><option value="c">a</option></select>',
    ).map((select) => select.validity.valueMissing),
    [false, false, false, false, false],
  );
});

test("forms: A mail address and a URL", () => {
  assert.deepEqual(
    flagAfterEach('<input type="email">', "typeMismatch", ["a@b", "a", ""]),
    [false, true, false],
  );
  assert.deepEqual(
    flagAfterEach('<input type="email" multiple>', "typeMismatch", [
      "a@b, c",
      "a@b,c@d",
    ]),
    [true, false],
  );
  assert.deepEqual(
    flagAfterEach('<input type="url">', "typeMismatch", [
      "https://a.example/",
      "a.example",
      "",
    ]),
    [false, true, false],
  );
});

test("forms: An address that is valid without its line break", () => {
  const field = inputOf('<input type="email" multiple pattern="a@b">');
  const flagsAfter = (value: string) => {
    field.value = value;
    const { typeMismatch, patternMismatch, valid } = field.validity;
    return { typeMismatch, patternMismatch, valid };
  };
  assert.deepEqual(flagsAfter("a@\nb"), {
    typeMismatch: false,
    patternMismatch: false,
    valid: true,
  });
  assert.deepEqual(flagsAfter("a\nb"), {
    typeMismatch: true,
    patternMismatch: true,
    valid: false,
  });
});

test("forms: A pattern", () => {
  for (const [type, value] of [
    ["text", "ab://c"],
    ["search", "ab://c"],
    ["url", "ab://c"],
    ["tel", "ab://c"],
    ["email", "ab:c@d"],
    ["password", "ab://c"],
  ])
    assert.deepEqual(
      flagAfterEach(
        `<input type="${type}" pattern="[a-z]+:">`,
        "patternMismatch",
        [value],
      ),
      [true],
      type,
    );
  assert.deepEqual(
    flagAfterEach('<input pattern="[0-9]{3}">', "patternMismatch", ["123", ""]),
    [false, false],
  );
  assert.deepEqual(
    flagAfterEach('<input pattern="[">', "patternMismatch", ["x"]),
    [false],
  );
  assert.deepEqual(
    flagAfterEach(
      String.raw`<input pattern="[\p{L}--[a-z]]">`,
      "patternMismatch",
      ["A", "a"],
    ),
    [false, true],
  );
  assert.deepEqual(
    flagAfterEach('<input type="number" pattern="x">', "patternMismatch", [
      "1",
    ]),
    [false],
  );
  assert.deepEqual(
    flagAfterEach(
      String.raw`<input type="email" multiple pattern="[^,]+@a\.example">`,
      "patternMismatch",
      ["x@a.example,y@a.example"],
    ),
    [false],
  );
});

function endsAfterEach(html: string, values: string[]) {
  const field = inputOf(html);
  return values.map((value) => {
    field.value = value;
    const { rangeOverflow, rangeUnderflow, valid } = field.validity;
    assert.equal(valid, !(rangeUnderflow || rangeOverflow), value);
    return [rangeUnderflow, rangeOverflow];
  });
}

test("forms: A number and a date outside their range", () => {
  const belowInsideAbove = [
    [true, false],
    [false, false],
    [false, true],
  ];
  assert.deepEqual(
    endsAfterEach('<input type="number" min="2" max="4">', ["1", "3", "5"]),
    belowInsideAbove,
  );
  assert.deepEqual(
    endsAfterEach('<input type="date" min="2026-01-10" max="2026-01-20">', [
      "2026-01-09",
      "2026-01-15",
      "2026-01-21",
    ]),
    belowInsideAbove,
  );
  assert.deepEqual(
    endsAfterEach('<input type="number" min="x" max="y">', ["5"]),
    [[false, false]],
  );
  assert.deepEqual(
    endsAfterEach('<input type="date" min="x" max="y">', ["2026-01-05"]),
    [[false, false]],
  );
  assert.deepEqual(
    endsAfterEach('<input type="number" min=" +2abc" max="4.x">', [
      "1",
      "3",
      "5",
    ]),
    belowInsideAbove,
  );
  assert.deepEqual(
    endsAfterEach('<input type="date" min="2026-01-10x">', ["2026-01-09"]),
    [[false, false]],
  );
  assert.deepEqual(endsAfterEach('<input type="number" min="2">', [""]), [
    [false, false],
  ]);
  assert.deepEqual(
    endsAfterEach('<input type="date" min="2026-01-10">', [""]),
    [[false, false]],
  );
});

test("forms: A number off its step", () => {
  assert.equal(
    inputOf('<input type="number" value="1.5">').validity.stepMismatch,
    false,
  );
  for (const [attributes, on, off] of [
    ['min="1" step="2"', "3", "4"],
    ['step="0.1"', "0.3", "0.35"],
    ["", "2", "1.5"],
    ['step="x"', "3", "1.5"],
    ['step="0"', "3", "1.5"],
    ['step="-2"', "3", "1.5"],
    ['min="x" step="2"', "4", "3"],
    ['step=" 2x"', "4", "3"],
    ['min="1" value="2" step="2"', "3", "4"],
  ])
    assert.deepEqual(
      flagAfterEach(`<input type="number" ${attributes}>`, "stepMismatch", [
        on,
        off,
      ]),
      [false, true],
      attributes,
    );
  assert.deepEqual(
    flagAfterEach('<input type="number" step="any">', "stepMismatch", ["0.3"]),
    [false],
  );
  assert.deepEqual(
    flagAfterEach('<input type="number" min="1" step="2">', "stepMismatch", [
      "",
    ]),
    [false],
  );
});

test("forms: A date off its step", () => {
  for (const [attributes, on, off] of [
    ['min="2026-01-01" step="7"', "2026-01-08", "2026-01-09"],
    ['value="2026-01-01" step="7"', "2026-01-08", "2026-01-09"],
    ['step="7"', "1970-01-08", "1970-01-09"],
  ])
    assert.deepEqual(
      flagAfterEach(`<input type="date" ${attributes}>`, "stepMismatch", [
        on,
        off,
      ]),
      [false, true],
      attributes,
    );
  assert.deepEqual(
    flagAfterEach('<input type="date">', "stepMismatch", ["2026-01-02"]),
    [false],
  );
});

test("forms: Flags that are never set", () => {
  const [long, short, number] = inputsOf(
    '<input maxlength="3"><input minlength="3"><input type="number">',
  );
  long.value = "abcde";
  short.value = "ab";
  number.value = "abc";
  const button = firstIn(parse("<button>"), "button", HTMLButtonElement);
  for (const { validity } of [long, short, number, button])
    assert.deepEqual(
      [
        validity.tooLong,
        validity.tooShort,
        validity.badInput,
        validity.customError,
        validity.valid,
      ],
      [false, false, false, false, true],
    );
});

function isEachChecked(html: string) {
  return fieldsOf(html).map((field) => field.willValidate);
}

test("forms: Fields that a browser does not check", () => {
  assert.deepEqual(
    isEachChecked(
      '<input disabled><select disabled></select><textarea disabled></textarea><button disabled></button><fieldset disabled><input></fieldset><input readonly><input type="checkbox" readonly><textarea readonly></textarea><input type="hidden"><datalist><input></datalist><button type="button"></button><button type="reset"></button><input type="reset"><input type="button">',
    ),
    Array.from({ length: 14 }, () => false),
  );
});

test("forms: Fields that a browser checks", () => {
  assert.deepEqual(
    isEachChecked(
      '<input><input type="checkbox"><input type="radio"><input type="file"><textarea></textarea><select></select><button></button><input type="submit"><input type="image"><select readonly></select>',
    ),
    Array.from({ length: 10 }, () => true),
  );
});

test("forms: A field in the legend of a disabled fieldset", () => {
  assert.deepEqual(
    isEachChecked(
      "<fieldset disabled><legend><input></legend><legend><input></legend><fieldset><legend><input></legend></fieldset></fieldset>",
    ),
    [true, false, false],
  );
});

test("forms: A field that is wrong and one that is not checked", () => {
  const document = parse(
    '<input required><textarea required></textarea><select required><option value="">a</option><option>b</option></select><input type="checkbox" required disabled><button></button>',
  );
  const [text, box] = allIn(document, "input", HTMLInputElement);
  const area = firstIn(document, "textarea", HTMLTextAreaElement);
  const select = firstIn(document, "select", HTMLSelectElement);
  const button = firstIn(document, "button", HTMLButtonElement);
  const answers = () =>
    [text, area, select, box, button].map((field) => field.checkValidity());
  assert.deepEqual(answers(), [false, false, false, true, true]);
  text.value = "a";
  area.value = "a";
  select.value = "b";
  assert.deepEqual(answers(), [true, true, true, true, true]);
});

test("forms: The fields of a form together", () => {
  const document = parse(
    '<form id="f" novalidate><input required><input required value="a"><fieldset></fieldset><output></output><object></object></form><input required form="f">',
  );
  const form = firstIn(document, "form", HTMLFormElement);
  const [inside, , after] = allIn(document, "input", HTMLInputElement);
  assert.equal(form.checkValidity(), false);
  inside.value = "b";
  assert.equal(form.checkValidity(), false);
  after.value = "c";
  assert.equal(form.checkValidity(), true);
});
