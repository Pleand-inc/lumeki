import {
  bringIntoTheirGroups,
  checkedInputsBeforeAChange,
  followTheAttributeChecked,
} from "lumeki/src/forms/choices";
import { has, isTag, typeNamed } from "lumeki/src/forms/kinds";
import { linesIn } from "lumeki/src/forms/numbers-of-lines";
import {
  bringIntoTheirSelects,
  chooseAnew,
  followTheAttributeSelected,
  keepTheFirstSelected,
  letTheSelectOfChooseAnew,
  optionsBeforeAChange,
} from "lumeki/src/forms/options";
import {
  followTheAttributeMultiple,
  followTheAttributeType,
  followTheAttributeValue,
} from "lumeki/src/forms/values";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import type { PageOfLinkedNodes } from "lumeki/src/page-of-linked-nodes";

export function startTheStateOf(page: PageOfLinkedNodes, element: Row) {
  const { values, checked, selected } = page.fields;
  if (isTag(page, element, "input")) {
    values.set(element, { state: "", isWritten: false });
    checked.set(element, { state: false, isWritten: false });
  }
  if (isTag(page, element, "option"))
    selected.set(element, { state: false, isWritten: false });
}

interface AttributeOfAnElement {
  element: Row;
  name: string;
}

interface ChangedAttribute extends AttributeOfAnElement {
  before: string | undefined;
}

type Step = (page: PageOfLinkedNodes, changed: ChangedAttribute) => void;

function whenItComesOrGoes(step: (page: Page, element: Row) => void) {
  return ((page, { element, name, before }) => {
    if (has(page, element, name) !== (before !== undefined))
      step(page, element);
  }) satisfies Step;
}

function followTheAttributeMultipleOfASelect(page: Page, select: Row) {
  if (!has(page, select, "multiple")) keepTheFirstSelected(page, select);
}

const stepsOfTheAttributes = new Map([
  [
    "input",
    new Map<string, Step>([
      [
        "value",
        (page, { element }) => {
          followTheAttributeValue(page, element);
        },
      ],
      [
        "type",
        (page, { element, before }) => {
          followTheAttributeType(page, element, typeNamed(before));
        },
      ],
      ["multiple", whenItComesOrGoes(followTheAttributeMultiple)],
      ["checked", whenItComesOrGoes(followTheAttributeChecked)],
    ]),
  ],
  [
    "option",
    new Map<string, Step>([
      ["selected", whenItComesOrGoes(followTheAttributeSelected)],
      ["disabled", whenItComesOrGoes(letTheSelectOfChooseAnew)],
    ]),
  ],
  [
    "optgroup",
    new Map<string, Step>([
      ["disabled", whenItComesOrGoes(letTheSelectOfChooseAnew)],
    ]),
  ],
  [
    "select",
    new Map<string, Step>([
      ["multiple", whenItComesOrGoes(followTheAttributeMultipleOfASelect)],
      [
        "size",
        (page, { element, before }) => {
          if (linesIn(page.attributeOf(element, "size")) !== linesIn(before))
            chooseAnew(page, element);
        },
      ],
    ]),
  ],
]);

function inputsThatNameAForm(page: PageOfLinkedNodes) {
  return page.fields.hasAnInputThatNamedAForm
    ? page.rowsInside(
        page.document,
        (row) => isTag(page, row, "input") && has(page, row, "form"),
      )
    : [];
}

const attributesThatGiveAGroup = ["type", "name", "form"];

function inputsWhoseGroupMayChange(
  page: PageOfLinkedNodes,
  { element, name }: AttributeOfAnElement,
) {
  if (name === "id") return inputsThatNameAForm(page);
  return attributesThatGiveAGroup.includes(name) &&
    isTag(page, element, "input")
    ? [element]
    : [];
}

export function changeAnAttribute(
  page: PageOfLinkedNodes,
  { element, name }: AttributeOfAnElement,
  change: () => void,
) {
  const before = page.attributeOf(element, name);
  const inputs = checkedInputsBeforeAChange(
    page,
    inputsWhoseGroupMayChange(page, { element, name }),
  );
  change();
  if (name === "form" && isTag(page, element, "input"))
    page.fields.hasAnInputThatNamedAForm = true;
  if (page.kindOf(element) === "html")
    stepsOfTheAttributes.get(page.nameOf(element))?.get(name)?.(page, {
      element,
      name,
      before,
    });
  bringIntoTheirGroups(page, inputs);
}

export function moveTheParts(
  page: PageOfLinkedNodes,
  parts: readonly Row[],
  move: () => void,
) {
  const rowsOfTheParts = (isWanted: (row: Row) => boolean) =>
    parts.flatMap((part) => {
      const inside = page.rowsInside(part, isWanted);
      return isWanted(part) ? [part, ...inside] : inside;
    });
  const fields = rowsOfTheParts(
    (row) => isTag(page, row, "input") || isTag(page, row, "option"),
  );
  const holdAnId =
    page.fields.hasAnInputThatNamedAForm &&
    rowsOfTheParts((row) => page.isElement(row) && has(page, row, "id"))
      .length > 0;
  const inputs = checkedInputsBeforeAChange(page, [
    ...(holdAnId ? inputsThatNameAForm(page) : []),
    ...fields.filter((row) => isTag(page, row, "input")),
  ]);
  const options = optionsBeforeAChange(
    page,
    fields.filter((row) => isTag(page, row, "option")),
  );
  move();
  bringIntoTheirGroups(page, inputs);
  bringIntoTheirSelects(page, options);
}
