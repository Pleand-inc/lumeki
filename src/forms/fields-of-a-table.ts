import { has } from "lumeki/src/forms/kinds";
import type { StateOfTheNodes } from "lumeki/src/forms/state";
import { holdTheStateFrom } from "lumeki/src/forms/state-from-the-page";
import type { LinkedNodeOf } from "lumeki/src/linked-node";
import type { PageOfATable } from "lumeki/src/page-of-a-table";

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
  const inputs = rowsOf("input");
  holdTheStateFrom(
    table,
    { inputs, selects: rowsOf("select"), options: rowsOf("option") },
    { nodeOf: linkedNodeOf, fields },
  );
  fields.hasAnInputThatNamedAForm ||= inputs.some((input) =>
    has(table, input, "form"),
  );
  for (const area of rowsOf("textarea")) {
    const written = table.fields.values.get(area);
    if (written !== undefined) fields.values.set(linkedNodeOf(area), written);
  }
}
