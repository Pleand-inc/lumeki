import { homedir } from "node:os";
import { join } from "node:path";

import { z } from "zod";

export const folderOfCargo =
  z.string().min(1).optional().parse(process.env.CARGO_HOME) ??
  join(homedir(), ".cargo");
