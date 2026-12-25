import { isADisabledOption } from "lumeki/src/forms/disabled";
import { has, isTag } from "lumeki/src/forms/kinds";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import { wordsOf } from "lumeki/src/words";

const sizeOfASelect = /^[\t\n\f\r ]*\+?(\d+)/u;

const tagsThatKeepAnOptionFromASelect = ["option", "datalist", "hr"];

export function selectOf(page: Page, optionOrGroup: Row) {
  let isInAGroup = isTag(page, optionOrGroup, "optgroup");
  for (
    let around = page.parentOf(optionOrGroup);
    around !== undefined;
    around = page.parentOf(around)
  ) {
    if (page.kindOf(around) !== "html") continue;
    const tag = page.nameOf(around);
    if (tag === "select") return around;
    const isAGroup = tag === "optgroup";
    if (
      tagsThatKeepAnOptionFromASelect.includes(tag) ||
      (isAGroup && isInAGroup)
    )
      return undefined;
    isInAGroup ||= isAGroup;
  }
  return undefined;
}

export function optionsOf(page: Page, select: Row) {
  return page.rowsInside(
    select,
    (row) => isTag(page, row, "option") && selectOf(page, row) === select,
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

export function sizeIn(written: string | undefined) {
  return Number(sizeOfASelect.exec(written ?? "")?.[1] ?? 0);
}

function hasOneLine(page: Page, select: Row) {
  return sizeIn(page.attributeOf(select, "size")) <= 1;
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
  return options.some((option) => selected.get(option) !== undefined)
    ? options.filter((option) => selected.get(option)?.state === true)
    : selectedByThePage(page, select);
}

export function isSelected(page: Page, option: Row) {
  const held = page.fields.selected.get(option);
  if (held !== undefined) return held.state;
  const select = selectOf(page, option);
  return select === undefined
    ? has(page, option, "selected")
    : selectedIn(page, select).includes(option);
}

function isWrittenByATest(page: Page, option: Row) {
  return page.fields.selected.get(option)?.isWritten === true;
}

function writeTheSelectedOf(page: Page, select: Row, chosen: readonly Row[]) {
  const selected = new Set(chosen);
  for (const option of optionsOf(page, select))
    page.fields.selected.set(option, {
      state: selected.has(option),
      isWritten: isWrittenByATest(page, option),
    });
}

export function chooseAnew(page: Page, select: Row) {
  if (
    !has(page, select, "multiple") &&
    hasOneLine(page, select) &&
    selectedIn(page, select).length === 0
  )
    writeTheSelectedOf(
      page,
      select,
      firstThatIsNotDisabled(page, optionsOf(page, select)),
    );
}

function markAsWritten(page: Page, option: Row) {
  page.fields.selected.set(option, {
    state: isSelected(page, option),
    isWritten: true,
  });
}

export function selectOnly(page: Page, select: Row, option: Row | undefined) {
  writeTheSelectedOf(page, select, option === undefined ? [] : [option]);
  if (option !== undefined) markAsWritten(page, option);
}

function writeTheState(page: Page, option: Row, isChosen: boolean) {
  const select = selectOf(page, option);
  if (select === undefined) {
    page.fields.selected.set(option, {
      state: isChosen,
      isWritten: isWrittenByATest(page, option),
    });
    return;
  }
  const others = selectedIn(page, select).filter((each) => each !== option);
  const isAlone = isChosen && !has(page, select, "multiple");
  const kept = isAlone ? [] : others;
  writeTheSelectedOf(page, select, isChosen ? [...kept, option] : kept);
  chooseAnew(page, select);
}

export function setSelected(page: Page, option: Row, isChosen: boolean) {
  if (
    selectOf(page, option) !== undefined &&
    isSelected(page, option) === isChosen
  )
    return;
  writeTheState(page, option, isChosen);
  markAsWritten(page, option);
}

export function followTheAttributeSelected(page: Page, option: Row) {
  if (isWrittenByATest(page, option)) return;
  const isNamed = has(page, option, "selected");
  if (isNamed || isSelected(page, option)) writeTheState(page, option, isNamed);
}

export function letTheSelectOfChooseAnew(page: Page, optionOrGroup: Row) {
  const select = selectOf(page, optionOrGroup);
  if (select !== undefined) chooseAnew(page, select);
}

export function keepTheFirstSelected(page: Page, select: Row) {
  writeTheSelectedOf(page, select, selectedIn(page, select).slice(0, 1));
  chooseAnew(page, select);
}

export function optionsBeforeAChange(page: Page, options: readonly Row[]) {
  return options.map((option) => ({ option, select: selectOf(page, option) }));
}

export type OptionBeforeAChange = ReturnType<typeof optionsBeforeAChange>[0];

function takeInto(page: Page, select: Row, options: readonly Row[]) {
  const selected = options.findLast((option) => isSelected(page, option));
  if (selected !== undefined && !has(page, select, "multiple"))
    writeTheSelectedOf(page, select, [selected]);
  if (options.some((option) => !isADisabledOption(page, option)))
    chooseAnew(page, select);
}

export function bringIntoTheirSelects(
  page: Page,
  before: readonly OptionBeforeAChange[],
) {
  const moved = before
    .map(({ option, select }) => ({
      option,
      from: select,
      to: selectOf(page, option),
    }))
    .filter(({ from, to }) => from !== to);
  for (const select of new Set(moved.map(({ from }) => from)))
    if (select !== undefined) chooseAnew(page, select);
  for (const [select, options] of Map.groupBy(moved, ({ to }) => to))
    if (select !== undefined)
      takeInto(
        page,
        select,
        options.map(({ option }) => option),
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
