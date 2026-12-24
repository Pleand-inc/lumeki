import { isChecked } from "lumeki/src/forms/choices";
import { isADisabledOption, isDisabled } from "lumeki/src/forms/disabled";
import {
  elementsAround,
  isAButton,
  isInputOf,
  isTag,
  refuseATypeThatIsNotHeld,
  typeOfAnInput,
} from "lumeki/src/forms/kinds";
import { selectedIn, valueOfAnOption } from "lumeki/src/forms/options";
import { sentFieldsOf } from "lumeki/src/forms/owners";
import { valueOfAnInput, valueOfATextArea } from "lumeki/src/forms/values";
import { NotHeldError } from "lumeki/src/not-held-error";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import { lowerCased } from "lumeki/src/words";

export interface Entry {
  name: string;
  value: string | File;
}

const tagsWithADirection = ["input", "textarea"];

function refuseWhatIsNotHeld(page: Page, row: Row) {
  refuseATypeThatIsNotHeld(page, row, "the entries of a form with");
  if (
    tagsWithADirection.includes(page.nameOf(row)) &&
    (page.attributeOf(row, "dirname") ?? "") !== ""
  )
    throw new NotHeldError("the entries of a form with a field with dirname");
  if (
    isTag(page, row, "textarea") &&
    lowerCased(page.attributeOf(row, "wrap") ?? "") === "hard"
  )
    throw new NotHeldError('the entries of a form with <textarea wrap="hard">');
}

function isLeftOut(page: Page, row: Row, submitter: Row | undefined) {
  return (
    isDisabled(page, row) ||
    (isAButton(page, row) && row !== submitter) ||
    (isInputOf(page, row, ["checkbox", "radio"]) && !isChecked(page, row)) ||
    elementsAround(page, row).some((around) => isTag(page, around, "datalist"))
  );
}

function placeOfAClick(name: string) {
  const start = name === "" ? "" : (`${name}.` as const);
  return ["x", "y"].map(
    (side) =>
      ({ name: `${start}${side}` as const, value: "0" }) satisfies Entry,
  );
}

function valueOfAnInputThatIsSent(page: Page, row: Row, name: string) {
  const type = typeOfAnInput(page, row);
  if (type === "file")
    return new File([], "", { type: "application/octet-stream" });
  return type === "hidden" && lowerCased(name) === "_charset_"
    ? "UTF-8"
    : valueOfAnInput(page, row);
}

function valuesOf(page: Page, row: Row, name: string) {
  switch (page.nameOf(row)) {
    case "select":
      return selectedIn(page, row)
        .filter((option) => !isADisabledOption(page, option))
        .map((option) => valueOfAnOption(page, option));
    case "textarea":
      return [valueOfATextArea(page, row)];
    case "button":
      return [page.attributeOf(row, "value") ?? ""];
    default:
      return [valueOfAnInputThatIsSent(page, row, name)];
  }
}

function entriesOfAField(page: Page, row: Row) {
  const name = page.attributeOf(row, "name") ?? "";
  if (isInputOf(page, row, ["image"])) return placeOfAClick(name);
  if (name === "") return [];
  return valuesOf(page, row, name).map(
    (value) => ({ name, value }) satisfies Entry,
  );
}

export function entriesOf(page: Page, form: Row, submitter: Row | undefined) {
  const fields = sentFieldsOf(page, form);
  for (const row of fields) refuseWhatIsNotHeld(page, row);
  return fields
    .filter((row) => !isLeftOut(page, row, submitter))
    .flatMap((row) => entriesOfAField(page, row));
}
