import { writeFileSync } from "node:fs";

import {
  librariesOfTheParser,
  noticesFor,
  pathOfTheNotices,
} from "lumeki/scripts/notices";

writeFileSync(pathOfTheNotices, noticesFor(librariesOfTheParser()));
