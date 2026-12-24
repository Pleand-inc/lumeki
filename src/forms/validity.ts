import { groupOf, isChecked } from "lumeki/src/forms/choices";
import { isDisabled } from "lumeki/src/forms/disabled";
import {
  elementsAround,
  has,
  isInputOf,
  isTag,
  refuseATypeThatIsNotHeld,
  typeOfAButton,
  typeOfAnInput,
  wayOfTheValue,
} from "lumeki/src/forms/kinds";
import {
  dateIn,
  isBelow,
  isOnAStep,
  numberAtTheStartOf,
  one,
  zero,
} from "lumeki/src/forms/numbers-and-dates";
import { placeholderOf, selectedIn } from "lumeki/src/forms/options";
import { checkedFieldsOf } from "lumeki/src/forms/owners";
import {
  addressesIn,
  valueOfAnInput,
  valueOfATextArea,
} from "lumeki/src/forms/values";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import { lowerCased } from "lumeki/src/words";

const mailAddress =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/u;

const typesWithAPattern = ["text", "search", "url", "tel", "email", "password"];

const readers = new Map([
  ["number", numberAtTheStartOf],
  ["date", dateIn],
]);

function canBeFilled(page: Page, row: Row) {
  return !isDisabled(page, row) && !has(page, row, "readonly");
}

function isRequiredAndEmpty(page: Page, row: Row, value: string) {
  return has(page, row, "required") && value === "" && canBeFilled(page, row);
}

function groupMissesAChoice(page: Page, radio: Row) {
  const group = groupOf(page, radio);
  return (
    group.some((each) => has(page, each, "required")) &&
    !group.some((each) => isChecked(page, each))
  );
}

function selectMissesAChoice(page: Page, select: Row) {
  if (!has(page, select, "required")) return false;
  const selected = selectedIn(page, select);
  return selected.every((option) => option === placeholderOf(page, select));
}

function inputMissesItsValue(page: Page, row: Row) {
  const type = typeOfAnInput(page, row);
  if (type === "radio") return groupMissesAChoice(page, row);
  if (type === "checkbox")
    return has(page, row, "required") && !isChecked(page, row);
  if (type === "file") return has(page, row, "required");
  return (
    wayOfTheValue(page, row) === "a text" &&
    isRequiredAndEmpty(page, row, valueOfAnInput(page, row))
  );
}

function missesItsValue(page: Page, row: Row) {
  switch (page.nameOf(row)) {
    case "input":
      return inputMissesItsValue(page, row);
    case "textarea":
      return isRequiredAndEmpty(page, row, valueOfATextArea(page, row));
    case "select":
      return selectMissesAChoice(page, row);
    default:
      return false;
  }
}

function addressesOf(page: Page, row: Row) {
  const value = valueOfAnInput(page, row);
  return has(page, row, "multiple") ? addressesIn(value) : [value];
}

function isOfAnotherType(page: Page, row: Row) {
  if (!isTag(page, row, "input")) return false;
  const type = typeOfAnInput(page, row);
  const value =
    type === "url" || type === "email" ? valueOfAnInput(page, row) : "";
  if (value === "") return false;
  return type === "url"
    ? !URL.canParse(value)
    : !addressesOf(page, row).every((address) => mailAddress.test(address));
}

function expressionOf(pattern: string) {
  try {
    return new RegExp(`^(?:${pattern})$`, new RegExp(pattern, "v").flags);
  } catch (error) {
    if (error instanceof SyntaxError) return undefined;
    throw error;
  }
}

function missesItsPattern(page: Page, row: Row) {
  if (!isInputOf(page, row, typesWithAPattern)) return false;
  const pattern = page.attributeOf(row, "pattern");
  const value = valueOfAnInput(page, row);
  const expression = pattern === undefined ? undefined : expressionOf(pattern);
  if (expression === undefined || value === "") return false;
  const values =
    typeOfAnInput(page, row) === "email" ? addressesOf(page, row) : [value];
  return !values.every((each) => expression.test(each));
}

function readerOf(page: Page, row: Row) {
  return isTag(page, row, "input")
    ? readers.get(typeOfAnInput(page, row))
    : undefined;
}

type EndOfARange = "min" | "max";

function isOutside(page: Page, row: Row, end: EndOfARange) {
  const read = readerOf(page, row);
  if (read === undefined) return false;
  const value = read(valueOfAnInput(page, row));
  const limit = read(page.attributeOf(row, end) ?? "");
  if (value === undefined || limit === undefined) return false;
  return end === "min" ? isBelow(value, limit) : isBelow(limit, value);
}

function stepOf(page: Page, row: Row) {
  const step = numberAtTheStartOf(page.attributeOf(row, "step") ?? "");
  return step !== undefined && step.digits > 0n ? step : one;
}

function isOffItsStep(page: Page, row: Row) {
  const read = readerOf(page, row);
  if (read === undefined) return false;
  const value = read(valueOfAnInput(page, row));
  const isAny = lowerCased(page.attributeOf(row, "step") ?? "") === "any";
  if (value === undefined || isAny) return false;
  const base =
    read(page.attributeOf(row, "min") ?? "") ??
    read(page.attributeOf(row, "value") ?? "") ??
    zero;
  return !isOnAStep(value, { base, step: stepOf(page, row) });
}

export function validityOf(page: Page, row: Row) {
  const patternMismatch = missesItsPattern(page, row);
  const rangeOverflow = isOutside(page, row, "max");
  const rangeUnderflow = isOutside(page, row, "min");
  const stepMismatch = isOffItsStep(page, row);
  const typeMismatch = isOfAnotherType(page, row);
  const valueMissing = missesItsValue(page, row);
  return Object.freeze({
    badInput: false,
    customError: false,
    patternMismatch,
    rangeOverflow,
    rangeUnderflow,
    stepMismatch,
    tooLong: false,
    tooShort: false,
    typeMismatch,
    valueMissing,
    valid: !(
      patternMismatch ||
      rangeOverflow ||
      rangeUnderflow ||
      stepMismatch ||
      typeMismatch ||
      valueMissing
    ),
  });
}

function isNeverChecked(page: Page, row: Row) {
  return isTag(page, row, "button")
    ? typeOfAButton(page, row) !== "submit"
    : isInputOf(page, row, ["hidden", "reset", "button"]);
}

const tagsThatCanBeReadOnly = ["input", "textarea"];

function isReadOnly(page: Page, row: Row) {
  return (
    tagsThatCanBeReadOnly.includes(page.nameOf(row)) &&
    has(page, row, "readonly")
  );
}

export function isCheckedByABrowser(page: Page, row: Row) {
  return !(
    isDisabled(page, row) ||
    isNeverChecked(page, row) ||
    isReadOnly(page, row) ||
    elementsAround(page, row).some((around) => isTag(page, around, "datalist"))
  );
}

export function passes(page: Page, row: Row) {
  return !isCheckedByABrowser(page, row) || validityOf(page, row).valid;
}

export function formPasses(page: Page, form: Row) {
  const fields = checkedFieldsOf(page, form);
  for (const row of fields)
    refuseATypeThatIsNotHeld(page, row, "checkValidity of a form with");
  return fields.every((row) => passes(page, row));
}
