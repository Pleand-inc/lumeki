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
  return page.fields.checked.get(row)?.state ?? isCheckedByThePage(page, row);
}

function uncheckTheOthersOf(page: Page, row: Row) {
  if (typeOfAnInput(page, row) !== "radio") return;
  for (const each of groupOf(page, row))
    if (each !== row && isChecked(page, each))
      page.fields.checked.set(each, { state: false, isWritten: true });
}

export function setChecked(page: Page, row: Row, checked: boolean) {
  const wasChecked = isChecked(page, row);
  page.fields.checked.set(row, { state: checked, isWritten: true });
  if (checked && !wasChecked) uncheckTheOthersOf(page, row);
}

export function click(page: Page, row: Row) {
  const type = typeOfAnInput(page, row);
  if (type !== "checkbox" && type !== "radio")
    throw new NotHeldError(`click of <input type="${type}">`);
  if (isDisabled(page, row)) return;
  setChecked(page, row, type === "radio" || !isChecked(page, row));
}

export function followTheAttributeChecked(page: Page, input: Row) {
  if (page.fields.checked.get(input)?.isWritten === true) return;
  const checked = has(page, input, "checked");
  page.fields.checked.set(input, { state: checked, isWritten: false });
  if (checked) uncheckTheOthersOf(page, input);
}

function groupThatAnInputIsIn(page: Page, input: Row) {
  const name = page.attributeOf(input, "name") ?? "";
  if (name === "" || typeOfAnInput(page, input) !== "radio") return undefined;
  const root = rootOf(page, input);
  const around =
    formOf(page, input) ??
    (page.kindOf(root) === "document" ? root : undefined);
  return around === undefined ? undefined : { name, around };
}

export function checkedInputsBeforeAChange(page: Page, inputs: readonly Row[]) {
  return inputs
    .filter((input) => isChecked(page, input))
    .map((input) => ({ input, group: groupThatAnInputIsIn(page, input) }));
}

export type CheckedInputBeforeAChange = ReturnType<
  typeof checkedInputsBeforeAChange
>[0];

function comesIntoAGroup(
  page: Page,
  { input, group }: CheckedInputBeforeAChange,
) {
  const now = groupThatAnInputIsIn(page, input);
  return (
    now !== undefined &&
    (now.name !== group?.name || now.around !== group.around)
  );
}

export function bringIntoTheirGroups(
  page: Page,
  before: readonly CheckedInputBeforeAChange[],
) {
  for (const each of before.toReversed())
    if (isChecked(page, each.input) && comesIntoAGroup(page, each))
      uncheckTheOthersOf(page, each.input);
}
