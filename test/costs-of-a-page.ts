import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { z } from "zod";

const parsedAndHeld = {
  areHeld: true,
  isParsingCounted: true,
  work: "read",
} as const;

const large = { ...parsedAndHeld, items: 3664, times: 4 } as const;

const empty = { areHeld: true, isParsingCounted: false, items: 0 } as const;

export const pages = {
  small: { ...parsedAndHeld, items: 4, times: 40 },
  large,
  held: { ...parsedAndHeld, items: 3998, times: 2 },
  dropped: { ...parsedAndHeld, items: 3998, times: 100, areHeld: false },
  changedOnce: { ...large, work: "appendAndRead" },
  withANodePutNowhere: { ...large, work: "makeAndRead" },
  withALoadOfChanges: { ...empty, times: 4, work: "makeALoadOfChanges" },
  changedAndReadInTurn: {
    ...large,
    times: 1,
    isParsingCounted: false,
    work: "changeAndReadInTurn",
  },
  withElementsPutInAndTakenOut: { ...empty, times: 1, work: "putInAndTakeOut" },
  withFormsPutInAndTakenOut: {
    ...empty,
    times: 1,
    work: "putFormsInAndTakeOut",
  },
} as const;

export type Asked = keyof typeof pages;

export type Library = "lumeki" | "jsdom";

export function isAPage(name: string): name is Asked {
  return Object.hasOwn(pages, name);
}

const finiteNumber = z.unknown().transform(Number).refine(Number.isFinite);

const measured = z.object({
  answer: z.unknown(),
  body: z.string(),
  costs: z.object({ milliseconds: finiteNumber, bytes: finiteNumber }),
});

export type Measured = z.input<typeof measured>;

type Costs = z.infer<typeof measured>["costs"];

export const withoutMachineCode = [
  "--no-opt",
  "--no-maglev",
  "--no-sparkplug",
] as const;

export function costsInOneProcess(
  library: Library,
  asked: readonly Asked[],
  flags: typeof withoutMachineCode | readonly [] = [],
) {
  const written = execFileSync(
    process.execPath,
    [
      "--expose-gc",
      ...flags,
      join(import.meta.dirname, "measure-a-page.ts"),
      library,
      ...asked,
    ],
    { encoding: "utf8" },
  );
  return written
    .trim()
    .split("\n")
    .map((line) => measured.parse(JSON.parse(line)));
}

function medianOf(values: Costs[keyof Costs][]) {
  return values.toSorted((one, other) => one - other)[values.length >> 1];
}

export function fiveRunsBesideJsdom(asked: readonly Asked[]) {
  const runs = Array.from({ length: 5 }, () => ({
    ours: costsInOneProcess("lumeki", asked),
    theirs: costsInOneProcess("jsdom", asked),
  }));
  return asked.map((page, place) => {
    const ours = runs.map((run) => run.ours[place]);
    const theirs = runs.map((run) => run.theirs[place]);
    const mediansOf = (what: keyof Costs) => ({
      ours: medianOf(ours.map(({ costs }) => costs[what])),
      theirs: medianOf(theirs.map(({ costs }) => costs[what])),
    });
    return {
      page,
      ours,
      theirs,
      medians: {
        milliseconds: mediansOf("milliseconds"),
        bytes: mediansOf("bytes"),
      },
    };
  });
}

export type MeasuredPage = ReturnType<typeof fiveRunsBesideJsdom>[0];
