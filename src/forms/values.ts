import {
  has,
  isATypeOfText,
  refuseATypeThatIsNotHeld,
  takesTheValueIntoItsAttribute,
  type TypeOfAnInput,
  typeOfAnInput,
  wayOfTheValue,
} from "lumeki/src/forms/kinds";
import {
  isADate,
  isAFloatingPointNumber,
} from "lumeki/src/forms/numbers-and-dates";
import { refusedChange } from "lumeki/src/nodes/refused-change";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import type { PageOfLinkedNodes } from "lumeki/src/page-of-linked-nodes";

const lineBreaks = /[\n\r]/gu;

const whiteSpaceAtTheEnds = /^[\t\n\f\r ]+|[\t\n\f\r ]+$/gu;

const lineBreakOfAnyKind = /\r\n?/gu;

function withoutLineBreaks(text: string) {
  return text.replace(lineBreaks, "");
}

function withoutWhiteSpaceAtTheEnds(text: string) {
  return text.replace(whiteSpaceAtTheEnds, "");
}

function stripped(text: string) {
  return withoutWhiteSpaceAtTheEnds(withoutLineBreaks(text));
}

export function addressesIn(text: string) {
  return text.split(",").map(withoutWhiteSpaceAtTheEnds);
}

function onlyIf(isValid: (text: string) => boolean) {
  return (text: string) => (isValid(text) ? text : "");
}

const cleaners = new Map<TypeOfAnInput, (text: string) => string>([
  ["url", stripped],
  ["email", stripped],
  ["number", onlyIf(isAFloatingPointNumber)],
  ["date", onlyIf(isADate)],
]);

function cleaned(page: Page, row: Row, text: string) {
  const type = typeOfAnInput(page, row);
  if (type === "email" && has(page, row, "multiple"))
    return addressesIn(text).join(",");
  return (cleaners.get(type) ?? withoutLineBreaks)(text);
}

function defaultValueOf(page: Page, input: Row) {
  return cleaned(page, input, page.attributeOf(input, "value") ?? "");
}

export function valueOfAnInput(page: Page, row: Row) {
  refuseATypeThatIsNotHeld(page, row, "value of");
  const written = page.attributeOf(row, "value");
  switch (wayOfTheValue(page, row)) {
    case "a text":
      return page.fields.values.get(row)?.state ?? defaultValueOf(page, row);
    case "its attribute or on":
      return written ?? "on";
    case "files":
      return "";
    default:
      return written ?? "";
  }
}

export function setValueOfAnInput(page: Page, row: Row, text: string) {
  refuseATypeThatIsNotHeld(page, row, "value of");
  const way = wayOfTheValue(page, row);
  if (way === "a text")
    page.fields.values.set(row, {
      state: cleaned(page, row, text),
      isWritten: true,
    });
  else if (way !== "files") throw refusedChange("value of <input>");
  else if (text !== "")
    throw new DOMException(
      "the value of a field of files is set to the empty text alone",
      "InvalidStateError",
    );
}

export function takeTheDefaultValue(page: Page, input: Row) {
  page.fields.values.set(input, {
    state: defaultValueOf(page, input),
    isWritten: false,
  });
}

export function followTheAttributeValue(page: Page, input: Row) {
  if (
    wayOfTheValue(page, input) === "a text" &&
    page.fields.values.get(input)?.isWritten !== true
  )
    takeTheDefaultValue(page, input);
}

function cleanTheValue(page: Page, input: Row) {
  const held = page.fields.values.get(input);
  if (held === undefined) return;
  page.fields.values.set(input, {
    state: cleaned(page, input, held.state),
    isWritten: held.isWritten,
  });
}

export function followTheAttributeMultiple(page: Page, input: Row) {
  if (typeOfAnInput(page, input) === "email")
    setValueOfAnInput(page, input, valueOfAnInput(page, input));
}

export function followTheAttributeType(
  page: PageOfLinkedNodes,
  input: Row,
  before: TypeOfAnInput,
) {
  const type = typeOfAnInput(page, input);
  const wasAText = isATypeOfText(before);
  if (type === before) return;
  if (isATypeOfText(type)) {
    if (wasAText) cleanTheValue(page, input);
    else takeTheDefaultValue(page, input);
    return;
  }
  const value = wasAText ? page.fields.values.get(input)?.state : undefined;
  if (value && takesTheValueIntoItsAttribute(type))
    page.setAttribute(input, { name: "value", value });
}

export function textsOfATextArea(page: Page, area: Row) {
  return page
    .childrenOf(area)
    .filter((row) => page.kindOf(row) === "text")
    .map((row) => page.characterDataOf(row))
    .join("");
}

export function valueOfATextArea(page: Page, row: Row) {
  return (
    page.fields.values.get(row)?.state ??
    textsOfATextArea(page, row).replace(lineBreakOfAnyKind, "\n")
  );
}

export function setValueOfATextArea(page: Page, row: Row, text: string) {
  page.fields.values.set(row, {
    state: text.replace(lineBreakOfAnyKind, "\n"),
    isWritten: true,
  });
}
