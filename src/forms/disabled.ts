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
  const parent = page.parentOf(option);
  return (
    parent !== undefined &&
    isTag(page, parent, "optgroup") &&
    has(page, parent, "disabled")
  );
}
