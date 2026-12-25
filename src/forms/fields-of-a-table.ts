import { isChecked } from "lumeki/src/forms/choices";
import { has, wayOfTheValue } from "lumeki/src/forms/kinds";
import { isSelected, selectedIn, selectOf } from "lumeki/src/forms/options";
import { formOf } from "lumeki/src/forms/owners";
import type { Held, StateOfTheNodes } from "lumeki/src/forms/state";
import { valueOfAnInput } from "lumeki/src/forms/values";
import type { LinkedNodeOf } from "lumeki/src/linked-node";
import type { Row } from "lumeki/src/numbers";
import type { PageOfATable } from "lumeki/src/page-of-a-table";

function valueHeldBy(table: PageOfATable, input: Row) {
  return {
    state:
      wayOfTheValue(table, input) === "a text"
        ? valueOfAnInput(table, input)
        : "",
    isWritten: table.fields.values.get(input)?.isWritten === true,
  } satisfies Held<string>;
}

function isOfNoGroup(table: PageOfATable, input: Row) {
  return (
    table.kindOf(table.document) !== "document" &&
    formOf(table, input) === undefined
  );
}

function choiceHeldBy(table: PageOfATable, input: Row) {
  const isNamed = has(table, input, "checked");
  const state =
    (isNamed && isOfNoGroup(table, input)) || isChecked(table, input);
  return {
    state,
    isWritten:
      table.fields.checked.get(input) !== undefined || state !== isNamed,
  } satisfies Held<boolean>;
}

function optionsHeldBy(table: PageOfATable, selects: readonly Row[]) {
  const selected = new Set(
    selects.flatMap((select) => selectedIn(table, select)),
  );
  return (option: Row) =>
    ({
      state:
        selectOf(table, option) === undefined
          ? isSelected(table, option)
          : selected.has(option),
      isWritten: table.fields.selected.get(option)?.isWritten === true,
    }) satisfies Held<boolean>;
}

function rowsOfEachTag(table: PageOfATable) {
  const tags = Map.groupBy(
    table.everyRow.filter((row) => table.kindOf(row) === "html"),
    (row) => table.nameOf(row),
  );
  return (tag: string) => tags.get(tag) ?? [];
}

export function holdTheFieldsOf(
  table: PageOfATable,
  linkedNodeOf: LinkedNodeOf,
  fields: StateOfTheNodes,
) {
  const rowsOf = rowsOfEachTag(table);
  for (const input of rowsOf("input")) {
    const node = linkedNodeOf(input);
    fields.values.set(node, valueHeldBy(table, input));
    fields.checked.set(node, choiceHeldBy(table, input));
    fields.hasAnInputThatNamedAForm ||= has(table, input, "form");
  }
  for (const area of rowsOf("textarea")) {
    const written = table.fields.values.get(area);
    if (written !== undefined) fields.values.set(linkedNodeOf(area), written);
  }
  const heldOf = optionsHeldBy(table, rowsOf("select"));
  for (const option of rowsOf("option"))
    fields.selected.set(linkedNodeOf(option), heldOf(option));
}
