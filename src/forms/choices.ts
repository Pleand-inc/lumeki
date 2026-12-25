import { isDisabled } from "lumeki/src/forms/disabled";
import { has, isInputOf, rootOf, typeOfAnInput } from "lumeki/src/forms/kinds";
import { formOf } from "lumeki/src/forms/owners";
import { NotHeldError } from "lumeki/src/not-held-error";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

export function groupOf(page: Page, radio: Row) {
  const name = page.attributeOf(radio, "name");
  if (name === undefined || name === "") return [radio];
  const form = formOf(page, radio);
  const isOfTheGroup = (row: Row) =>
    isInputOf(page, row, ["radio"]) &&
    page.attributeOf(row, "name") === name &&
    formOf(page, row) === form;
  const root = rootOf(page, radio);
  const inside = page.rowsInside(root, isOfTheGroup);
  return isOfTheGroup(root) ? [root, ...inside] : inside;
}

function isCheckedByThePage(page: Page, row: Row) {
  if (!has(page, row, "checked")) return false;
  return (
    typeOfAnInput(page, row) !== "radio" ||
    groupOf(page, row).findLast((each) => has(page, each, "checked")) === row
  );
}

export function isChecked(page: Page, row: Row) {
  return page.fields.checked.get(row) ?? isCheckedByThePage(page, row);
}

export function setChecked(page: Page, row: Row, checked: boolean) {
  if (checked && typeOfAnInput(page, row) === "radio")
    for (const each of groupOf(page, row)) page.fields.checked.set(each, false);
  page.fields.checked.set(row, checked);
}

export function click(page: Page, row: Row) {
  const type = typeOfAnInput(page, row);
  if (type !== "checkbox" && type !== "radio")
    throw new NotHeldError(`click of <input type="${type}">`);
  if (isDisabled(page, row)) return;
  setChecked(page, row, type === "radio" || !isChecked(page, row));
}
