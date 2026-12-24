import { writeFileSync } from "node:fs";

import {
  folderOfLicenceTexts,
  metadataOfTheParser,
  noticesFor,
  pathOfTheNotices,
} from "lumeki/scripts/notices";

writeFileSync(
  pathOfTheNotices,
  noticesFor(metadataOfTheParser(), folderOfLicenceTexts),
);
