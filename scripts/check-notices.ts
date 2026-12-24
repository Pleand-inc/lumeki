import { readFileSync } from "node:fs";

import {
  differencesBetween,
  librariesOfTheParser,
  noticesFor,
  pathOfTheNotices,
} from "lumeki/scripts/notices";

const differences = differencesBetween({
  written: noticesFor(librariesOfTheParser()),
  kept: readFileSync(process.argv[2] ?? pathOfTheNotices, "utf8"),
});

for (const difference of differences) console.error(difference);
if (differences.length > 0) {
  console.error("pnpm run notices:write writes the notices anew");
  process.exit(1);
}
