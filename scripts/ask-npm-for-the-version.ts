import { appendFileSync } from "node:fs";

import { npmHoldsTheVersionOf } from "lumeki/scripts/release";
import { z } from "zod";

const outputsOfTheStep = z.string().min(1).parse(process.env.GITHUB_OUTPUT);
const output = `published=${npmHoldsTheVersionOf(process.cwd())}` as const;

console.log(output);
appendFileSync(outputsOfTheStep, `${output}\n`);
