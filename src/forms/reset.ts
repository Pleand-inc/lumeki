import { isTag } from "lumeki/src/forms/kinds";
import { optionsOf } from "lumeki/src/forms/options";
import { ownedBy } from "lumeki/src/forms/owners";
import { holdTheStateFrom } from "lumeki/src/forms/state-from-the-page";
import type { Row } from "lumeki/src/numbers";
import type { PageOfLinkedNodes } from "lumeki/src/page-of-linked-nodes";

export function resetTheFieldsOf(page: PageOfLinkedNodes, form: Row) {
  const owned = ownedBy(page, form);
  const ownedOf = (tag: string) => owned.filter((row) => isTag(page, row, tag));
  const inputs = ownedOf("input");
  const selects = ownedOf("select");
  const options = selects.flatMap((select) => optionsOf(page, select));
  const { fields } = page;
  for (const field of [...inputs, ...ownedOf("textarea")])
    fields.values.set(field, undefined);
  for (const input of inputs) fields.checked.set(input, undefined);
  for (const option of options) fields.selected.set(option, undefined);
  holdTheStateFrom(
    page,
    { inputs, selects, options },
    { nodeOf: (row) => row, fields },
  );
}
