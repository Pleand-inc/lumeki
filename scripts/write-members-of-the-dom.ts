import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { membersOfTheDom } from "lumeki/scripts/members-of-the-dom";

writeFileSync(
  join(import.meta.dirname, "..", "src", "members-of-the-dom.json"),
  `${JSON.stringify(membersOfTheDom(), undefined, 2)}\n`,
);
