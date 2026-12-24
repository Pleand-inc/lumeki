import { isChecked } from "lumeki/src/forms/choices";
import { isADisabledOption, isDisabled } from "lumeki/src/forms/disabled";
import { has, isInputOf, isTag } from "lumeki/src/forms/kinds";
import { isSelected } from "lumeki/src/forms/options";
import { selectAround } from "lumeki/src/forms/owners";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import type { Test } from "lumeki/src/selectors/asked";

const tagsThatAreDisabledAsFields = ["button", "input", "select", "textarea"];

const tagsThatCanBeDisabled = new Set([
  ...tagsThatAreDisabledAsFields,
  "fieldset",
  "optgroup",
  "option",
]);

const typesThatAreNeverRequired = [
  "hidden",
  "range",
  "color",
  "submit",
  "image",
  "reset",
  "button",
];

const tagsThatCanBeRequired = ["input", "select", "textarea"];

function canBeDisabled(page: Page, row: Row) {
  return (
    page.kindOf(row) === "html" && tagsThatCanBeDisabled.has(page.nameOf(row))
  );
}

function isInADisabledSelect(page: Page, row: Row) {
  const select = selectAround(page, row);
  return select !== undefined && isDisabled(page, select);
}

function isDisabledByItsKind(page: Page, row: Row) {
  switch (page.nameOf(row)) {
    case "option":
      return isADisabledOption(page, row) || isInADisabledSelect(page, row);
    case "optgroup":
      return has(page, row, "disabled") || isInADisabledSelect(page, row);
    default:
      return isDisabled(page, row);
  }
}

function canBeRequired(page: Page, row: Row) {
  return (
    page.kindOf(row) === "html" &&
    tagsThatCanBeRequired.includes(page.nameOf(row))
  );
}

function isRequired(page: Page, row: Row) {
  return (
    has(page, row, "required") &&
    !isInputOf(page, row, typesThatAreNeverRequired)
  );
}

export const statesOfFields = new Map<string, Test>([
  [
    "checked",
    (row, { page }) =>
      isInputOf(page, row, ["checkbox", "radio"])
        ? isChecked(page, row)
        : isTag(page, row, "option") && isSelected(page, row),
  ],
  [
    "disabled",
    (row, { page }) =>
      canBeDisabled(page, row) && isDisabledByItsKind(page, row),
  ],
  [
    "enabled",
    (row, { page }) =>
      canBeDisabled(page, row) && !isDisabledByItsKind(page, row),
  ],
  [
    "required",
    (row, { page }) => canBeRequired(page, row) && isRequired(page, row),
  ],
  [
    "optional",
    (row, { page }) => canBeRequired(page, row) && !isRequired(page, row),
  ],
]);
