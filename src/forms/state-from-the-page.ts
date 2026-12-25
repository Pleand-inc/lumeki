import { isChecked } from "lumeki/src/forms/choices";
import { has, wayOfTheValue } from "lumeki/src/forms/kinds";
import { isSelected, selectedIn, selectOf } from "lumeki/src/forms/options";
import { formOf } from "lumeki/src/forms/owners";
import type { Held, StateOfTheFields } from "lumeki/src/forms/state";
import { valueOfAnInput } from "lumeki/src/forms/values";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

function valueHeldBy(page: Page, input: Row) {
  return {
    state:
      wayOfTheValue(page, input) === "a text"
        ? valueOfAnInput(page, input)
        : "",
    isWritten: page.fields.values.get(input)?.isWritten === true,
  } satisfies Held<string>;
}

function isOfNoGroup(page: Page, input: Row) {
  return (
    page.kindOf(page.document) !== "document" &&
    formOf(page, input) === undefined
  );
}

function choiceHeldBy(page: Page, input: Row) {
  const isNamed = has(page, input, "checked");
  const state = (isNamed && isOfNoGroup(page, input)) || isChecked(page, input);
  return {
    state,
    isWritten:
      page.fields.checked.get(input) !== undefined || state !== isNamed,
  } satisfies Held<boolean>;
}

function optionsHeldBy(page: Page, selects: readonly Row[]) {
  const selected = new Set(
    selects.flatMap((select) => selectedIn(page, select)),
  );
  return (option: Row) =>
    ({
      state:
        selectOf(page, option) === undefined
          ? isSelected(page, option)
          : selected.has(option),
      isWritten: page.fields.selected.get(option)?.isWritten === true,
    }) satisfies Held<boolean>;
}

interface RowsOfFields {
  inputs: readonly Row[];
  selects: readonly Row[];
  options: readonly Row[];
}

interface PlaceOfTheState {
  nodeOf: (row: Row) => Row;
  fields: StateOfTheFields;
}

export function holdTheStateFrom(
  page: Page,
  { inputs, selects, options }: RowsOfFields,
  { nodeOf, fields }: PlaceOfTheState,
) {
  for (const input of inputs) {
    fields.values.set(nodeOf(input), valueHeldBy(page, input));
    fields.checked.set(nodeOf(input), choiceHeldBy(page, input));
  }
  const heldOf = optionsHeldBy(page, selects);
  for (const option of options)
    fields.selected.set(nodeOf(option), heldOf(option));
}
