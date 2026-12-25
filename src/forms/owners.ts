import {
  elementsAround,
  isInputOf,
  isTag,
  rootOf,
} from "lumeki/src/forms/kinds";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

const tagsWithAForm = new Set([
  "button",
  "fieldset",
  "input",
  "object",
  "output",
  "select",
  "textarea",
]);

function formNamed(page: Page, root: Row, id: string) {
  const first = page.firstRowInside(
    root,
    (row) => page.isElement(row) && page.attributeOf(row, "id") === id,
  );
  return first !== undefined && isTag(page, first, "form") ? first : undefined;
}

export function formOf(page: Page, row: Row) {
  const named = page.attributeOf(row, "form");
  const root = rootOf(page, row);
  return named !== undefined && page.kindOf(root) === "document"
    ? formNamed(page, root, named)
    : elementsAround(page, row).find((around) => isTag(page, around, "form"));
}

export function selectAround(page: Page, row: Row) {
  let around = page.parentOf(row);
  while (around !== undefined && !isTag(page, around, "select"))
    around = page.parentOf(around);
  return around;
}

export function formOfAnOption(page: Page, option: Row) {
  const select = selectAround(page, option);
  return select === undefined ? undefined : formOf(page, select);
}

export function ownedBy(page: Page, form: Row) {
  return page.rowsInside(
    rootOf(page, form),
    (row) =>
      page.kindOf(row) === "html" &&
      tagsWithAForm.has(page.nameOf(row)) &&
      formOf(page, row) === form,
  );
}

export function fieldsOf(page: Page, form: Row) {
  return ownedBy(page, form).filter((row) => !isInputOf(page, row, ["image"]));
}

const tagsWithAValue = ["button", "input", "select", "textarea"];

function hasAValue(page: Page, row: Row) {
  return tagsWithAValue.includes(page.nameOf(row));
}

export function checkedFieldsOf(page: Page, form: Row) {
  return fieldsOf(page, form).filter((row) => hasAValue(page, row));
}

export function sentFieldsOf(page: Page, form: Row) {
  return ownedBy(page, form).filter((row) => hasAValue(page, row));
}
