import {
  has,
  refuseATypeThatIsNotHeld,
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

export function valueOfAnInput(page: Page, row: Row) {
  refuseATypeThatIsNotHeld(page, row, "value of");
  const written = page.attributeOf(row, "value");
  switch (wayOfTheValue(page, row)) {
    case "a text":
      return page.fields.values.get(row) ?? cleaned(page, row, written ?? "");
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
  if (way === "a text") page.fields.values.set(row, cleaned(page, row, text));
  else if (way !== "files") throw refusedChange("value of <input>");
  else if (text !== "")
    throw new DOMException(
      "the value of a field of files is set to the empty text alone",
      "InvalidStateError",
    );
}

export function valueOfATextArea(page: Page, row: Row) {
  return (
    page.fields.values.get(row) ??
    page.textInside(row).replace(lineBreakOfAnyKind, "\n")
  );
}

export function setValueOfATextArea(page: Page, row: Row, text: string) {
  page.fields.values.set(row, text.replace(lineBreakOfAnyKind, "\n"));
}
