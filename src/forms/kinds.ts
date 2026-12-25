import { NotHeldError } from "lumeki/src/not-held-error";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import { lowerCased } from "lumeki/src/words";

const waysOfAValue = {
  hidden: "its attribute",
  text: "a text",
  search: "a text",
  tel: "a text",
  url: "a text",
  email: "a text",
  password: "a text",
  date: "a text",
  number: "a text",
  month: "not held",
  week: "not held",
  time: "not held",
  "datetime-local": "not held",
  range: "not held",
  color: "not held",
  checkbox: "its attribute or on",
  radio: "its attribute or on",
  file: "files",
  submit: "its attribute",
  image: "its attribute",
  reset: "its attribute",
  button: "its attribute",
} as const;

export type TypeOfAnInput = keyof typeof waysOfAValue;

function isTypeOfAnInput(written: string): written is TypeOfAnInput {
  return Object.hasOwn(waysOfAValue, written);
}

export function isTag(page: Page, row: Row, tag: string) {
  return page.kindOf(row) === "html" && page.nameOf(row) === tag;
}

export function has(page: Page, row: Row, attribute: string) {
  return page.attributeOf(row, attribute) !== undefined;
}

export function typeNamed(written: string | undefined) {
  const name = lowerCased(written ?? "");
  return isTypeOfAnInput(name) ? name : "text";
}

export function typeOfAnInput(page: Page, row: Row) {
  return typeNamed(page.attributeOf(row, "type"));
}

export function isATypeOfText(type: TypeOfAnInput) {
  return waysOfAValue[type] === "a text";
}

export function takesTheValueIntoItsAttribute(type: TypeOfAnInput) {
  const way = waysOfAValue[type];
  return way === "its attribute" || way === "its attribute or on";
}

export function wayOfTheValue(page: Page, row: Row) {
  return waysOfAValue[typeOfAnInput(page, row)];
}

export function isInputOf(page: Page, row: Row, types: readonly string[]) {
  return isTag(page, row, "input") && types.includes(typeOfAnInput(page, row));
}

export function refuseATypeThatIsNotHeld(page: Page, row: Row, part: string) {
  if (!isTag(page, row, "input")) return;
  const type = typeOfAnInput(page, row);
  if (waysOfAValue[type] === "not held")
    throw new NotHeldError(`${part} <input type="${type}">`);
}

export function refuseToLeaveATypeThatIsNotHeld(
  page: Page,
  row: Row,
  written: string | undefined,
) {
  if (
    isTag(page, row, "input") &&
    typeNamed(written) !== typeOfAnInput(page, row)
  )
    refuseATypeThatIsNotHeld(page, row, "another type of");
}

const typesOfAButton = ["submit", "reset", "button"] as const;

export function typeOfAButton(page: Page, row: Row) {
  const written = lowerCased(page.attributeOf(row, "type") ?? "");
  const known = typesOfAButton.find((type) => type === written);
  if (known !== undefined) return known;
  return has(page, row, "command") || has(page, row, "commandfor")
    ? ("button" as const)
    : ("submit" as const);
}

const typesOfAnInputThatIsAButton = ["submit", "image", "reset", "button"];

export function isAButton(page: Page, row: Row) {
  return (
    isTag(page, row, "button") ||
    isInputOf(page, row, typesOfAnInputThatIsAButton)
  );
}

export function isASubmitButton(page: Page, row: Row) {
  return isTag(page, row, "button")
    ? typeOfAButton(page, row) === "submit"
    : isInputOf(page, row, ["submit", "image"]);
}

export function rootOf(page: Page, row: Row) {
  let root = row;
  for (
    let parent = page.parentOf(root);
    parent !== undefined;
    parent = page.parentOf(root)
  )
    root = parent;
  return root;
}

export function elementsAround(page: Page, row: Row) {
  return page.elementsFrom(row).slice(1);
}
