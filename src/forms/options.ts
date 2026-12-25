import { isADisabledOption } from "lumeki/src/forms/disabled";
import { has, isTag } from "lumeki/src/forms/kinds";
import { selectAround } from "lumeki/src/forms/owners";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import { wordsOf } from "lumeki/src/words";

const sizeOfASelect = /^[\t\n\f\r ]*\+?(\d+)/u;

export function optionsOf(page: Page, select: Row) {
  return page.rowsInside(
    select,
    (row) => isTag(page, row, "option") && selectAround(page, row) === select,
  );
}

function isInAScript(page: Page, text: Row) {
  const parent = page.parentOf(text);
  return (
    parent !== undefined &&
    page
      .elementsFrom(parent)
      .some(
        (around) =>
          page.nameOf(around) === "script" && page.kindOf(around) !== "mathml",
      )
  );
}

export function textOfAnOption(page: Page, option: Row) {
  return wordsOf(
    page
      .rowsInside(
        option,
        (row) => page.kindOf(row) === "text" && !isInAScript(page, row),
      )
      .map((row) => page.characterDataOf(row))
      .join(""),
  ).join(" ");
}

export function valueOfAnOption(page: Page, option: Row) {
  return page.attributeOf(option, "value") ?? textOfAnOption(page, option);
}

export function hasOneLine(page: Page, select: Row) {
  const size = sizeOfASelect.exec(page.attributeOf(select, "size") ?? "");
  return size === null || Number(size[1]) <= 1;
}

function firstThatIsNotDisabled(page: Page, options: Row[]) {
  return options
    .filter((option) => !isADisabledOption(page, option))
    .slice(0, 1);
}

function selectedByThePage(page: Page, select: Row) {
  const options = optionsOf(page, select);
  const named = options.filter((option) => has(page, option, "selected"));
  if (has(page, select, "multiple")) return named;
  if (named.length > 0) return named.slice(-1);
  return hasOneLine(page, select) ? firstThatIsNotDisabled(page, options) : [];
}

export function selectedIn(page: Page, select: Row) {
  const { selected } = page.fields;
  const options = optionsOf(page, select);
  return options.some((option) => selected.has(option))
    ? options.filter((option) => selected.get(option) === true)
    : selectedByThePage(page, select);
}

function writeTheSelectedOf(page: Page, select: Row, selected: Row[]) {
  for (const option of optionsOf(page, select))
    page.fields.selected.set(option, selected.includes(option));
}

export function selectOnly(page: Page, select: Row, option: Row | undefined) {
  writeTheSelectedOf(page, select, option === undefined ? [] : [option]);
}

function afterUnselecting(page: Page, select: Row, others: Row[]) {
  const isLeftEmpty =
    others.length === 0 &&
    !has(page, select, "multiple") &&
    hasOneLine(page, select);
  return isLeftEmpty
    ? firstThatIsNotDisabled(page, optionsOf(page, select))
    : others;
}

export function isSelected(page: Page, option: Row) {
  const select = selectAround(page, option);
  return select === undefined
    ? (page.fields.selected.get(option) ?? has(page, option, "selected"))
    : selectedIn(page, select).includes(option);
}

export function setSelected(page: Page, option: Row, chosen: boolean) {
  const select = selectAround(page, option);
  if (select === undefined) {
    page.fields.selected.set(option, chosen);
    return;
  }
  const others = selectedIn(page, select).filter((each) => each !== option);
  const kept = has(page, select, "multiple") ? others : [];
  writeTheSelectedOf(
    page,
    select,
    chosen ? [...kept, option] : afterUnselecting(page, select, others),
  );
}

export function placeholderOf(page: Page, select: Row) {
  if (has(page, select, "multiple") || !hasOneLine(page, select))
    return undefined;
  const first = optionsOf(page, select).at(0);
  return first !== undefined &&
    page.parentOf(first) === select &&
    valueOfAnOption(page, first) === ""
    ? first
    : undefined;
}
