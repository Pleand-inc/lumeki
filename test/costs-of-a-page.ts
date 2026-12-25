import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { z } from "zod";

const parsedAndHeld = {
  held: "the document",
  isParsingCounted: true,
  isChangedBefore: false,
  work: "read",
} as const;

const small = { ...parsedAndHeld, items: 4, times: 40 } as const;

const large = { ...parsedAndHeld, items: 3664, times: 4 } as const;

const empty = {
  held: "the document",
  isParsingCounted: false,
  isChangedBefore: false,
  items: 0,
} as const;

export const pages = {
  small,
  large,
  held: { ...parsedAndHeld, items: 3998, times: 2 },
  dropped: { ...parsedAndHeld, items: 3998, times: 100, held: "nothing" },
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
  withOneSetOfTheBody: {
    ...small,
    isParsingCounted: false,
    isChangedBefore: true,
    work: "setTheBody",
  },
  withOneSetOf11000Nodes: {
    ...small,
    times: 4,
    isParsingCounted: false,
    isChangedBefore: true,
    work: "setTheBodyToALargeList",
  },
  largeWithASetAsItsFirstChange: { ...large, work: "setAnItemAndRead" },
  withSetsInTurn: {
    ...small,
    times: 4,
    isParsingCounted: false,
    work: "setTheListAndReadInTurn",
  },
  withOneNodeHeldOfEachSet: {
    ...empty,
    held: "the answer",
    times: 1,
    work: "setAndHoldOneNodeInTurn",
  },
  largeWithSetsOfOneItem: {
    ...large,
    times: 1,
    isParsingCounted: false,
    isChangedBefore: true,
    work: "setAnItemInTurn",
  },
  withASetAsItsFirstChange: {
    ...small,
    isParsingCounted: false,
    work: "setTheList",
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
  costs: z.object({
    milliseconds: finiteNumber,
    bytes: finiteNumber,
    bytesSinceTheStart: finiteNumber,
  }),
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
