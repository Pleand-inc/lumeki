import {
  array,
  boolean,
  constantFrom,
  oneof,
  option,
  record,
  tuple,
} from "fast-check";

const texts = [
  "",
  "a",
  "ab://c",
  " a@b ",
  "a@b",
  "a@b, c@d",
  "https://a.example/",
  "1",
  "1.5",
  "-2e3",
  "3",
  "abc",
  "2026-02-28",
  "2026-01-15",
  "2026-02-30",
  "a\nb",
] as const;

const name = option(constantFrom("a", "b"));

type Written = Record<string, string | boolean | null>;

function written(attributes: Written) {
  return Object.entries(attributes)
    .filter(([, value]) => value !== null && value !== false)
    .map(([attribute, value]) =>
      value === true
        ? (` ${attribute}` as const)
        : (` ${attribute}="${String(value)}"` as const),
    )
    .join("");
}

function change(member: string, to: unknown) {
  return to === null
    ? ""
    : (` data-member="${member}" data-to='${JSON.stringify(to)}'` as const);
}

const fieldsOfText = record({
  attributes: record({
    type: constantFrom(
      "text",
      "search",
      "tel",
      "url",
      "email",
      "password",
      "number",
      "date",
      "whatever",
    ),
    multiple: boolean(),
    name,
    value: option(constantFrom(...texts)),
    required: boolean(),
    disabled: boolean(),
    readonly: boolean(),
    pattern: option(constantFrom("[a-z]+", "[0-9]{3}", "[", "a|b")),
    min: option(constantFrom("2", "x", "2026-01-10")),
    max: option(constantFrom("4", "2026-01-20")),
    step: option(constantFrom("2", "0.1", "any", "x", "7")),
  }),
  set: option(constantFrom(...texts)),
})
  .filter(
    ({ attributes: { type, multiple, value }, set }) =>
      !(type === "email" && multiple && [value, set].includes("a\nb")),
  )
  .map(
    ({ attributes, set }) =>
      `<input${written(attributes)}${change("value", set)}>` as const,
  );

const choices = record({
  attributes: record({
    type: constantFrom("checkbox", "radio"),
    name,
    value: option(constantFrom("", "v")),
    checked: boolean(),
    required: boolean(),
    disabled: boolean(),
  }),
  set: option(boolean()),
}).map(
  ({ attributes, set }) =>
    `<input${written(attributes)}${change("checked", set)}>` as const,
);

const fieldsWithoutATextOfTheirOwn = record({
  type: constantFrom("hidden", "submit", "reset", "button", "file"),
  name,
  value: option(constantFrom("v")),
  required: boolean(),
  disabled: boolean(),
}).map((attributes) => `<input${written(attributes)}>` as const);

const areas = record({
  attributes: record({
    name,
    required: boolean(),
    disabled: boolean(),
    readonly: boolean(),
  }),
  text: constantFrom("", "a", "a\nb", "\na"),
  set: option(constantFrom("", "b", "c\r\nd")),
}).map(
  ({ attributes, text, set }) =>
    `<textarea${written(attributes)}${change("value", set)}>${text}</textarea>` as const,
);

const options = record({
  attributes: record({
    value: option(constantFrom("")),
    selected: boolean(),
  }),
  text: constantFrom("o", " p  q "),
  set: option(boolean()),
});

const selects = record({
  attributes: record({
    name,
    required: boolean(),
    disabled: boolean(),
    multiple: boolean(),
    size: option(constantFrom("1", "3")),
  }),
  options: array(options, { maxLength: 4 }),
  set: option(
    constantFrom(
      { member: "value", to: "o0" },
      { member: "value", to: "p q 1" },
      { member: "value", to: "x" },
      { member: "selectedIndex", to: 1 },
      { member: "selectedIndex", to: 9 },
    ),
  ),
}).map(
  ({ attributes, options: inside, set }) =>
    `<select${written(attributes)}${set === null ? "" : change(set.member, set.to)}>${inside
      .map(
        (each, place) =>
          `<option${written(each.attributes)}${change("selected", each.set)}>${each.text}${String(place)}</option>` as const,
      )
      .join("")}</select>` as const,
);

const fields = tuple(
  oneof(fieldsOfText, choices, fieldsWithoutATextOfTheirOwn, areas, selects),
  boolean(),
).map(([field, isInADisabledFieldset]) =>
  isInADisabledFieldset
    ? (`<fieldset disabled>${field}</fieldset>` as const)
    : field,
);

export const forms = array(fields, { minLength: 1, maxLength: 6 }).map(
  (inside) => `<form>${inside.join("")}</form>` as const,
);
