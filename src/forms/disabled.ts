import { elementsAround, has, isTag } from "lumeki/src/forms/kinds";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

function isOutsideTheFirstLegendOf(page: Page, fieldset: Row, row: Row) {
  const legend = page
    .childrenOf(fieldset)
    .find((child) => isTag(page, child, "legend"));
  return legend === undefined || !page.isInside(row, legend);
}

export function isDisabled(page: Page, row: Row) {
  return (
    has(page, row, "disabled") ||
    elementsAround(page, row).some(
      (around) =>
        isTag(page, around, "fieldset") &&
        has(page, around, "disabled") &&
        isOutsideTheFirstLegendOf(page, around, row),
    )
  );
}

export function isADisabledOption(page: Page, option: Row) {
  if (has(page, option, "disabled")) return true;
  const groupOrSelect = elementsAround(page, option).find(
    (around) =>
      isTag(page, around, "optgroup") || isTag(page, around, "select"),
  );
  return (
    groupOrSelect !== undefined &&
    isTag(page, groupOrSelect, "optgroup") &&
    has(page, groupOrSelect, "disabled")
  );
}
