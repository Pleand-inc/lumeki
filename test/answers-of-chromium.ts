import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { named } from "lumeki/src/numbers";
import type { KindOfSequences } from "lumeki/test/random-steps";
import { z } from "zod";

const files = {
  changes: "answers-of-chromium.jsonl",
  "changes and members that write":
    "answers-of-chromium-to-members-that-write.jsonl",
} as const satisfies Record<KindOfSequences, unknown>;

function fileOf(kind: KindOfSequences) {
  return join(import.meta.dirname, files[kind]);
}

export const readsOfFields = z.record(z.string(), z.unknown());

const browser = z.strictObject({
  versionOfChromium: z.string(),
  pages: z.array(z.strictObject({ html: z.string(), reads: readsOfFields })),
});

export function placeOfASequence(place: unknown) {
  return named("place of a sequence", place);
}

const sameAnswer = z.strictObject({
  sequence: z.unknown().transform(placeOfASequence),
  chromium: z.array(readsOfFields),
});

const anotherAnswer = sameAnswer.extend({
  lumeki: z.array(readsOfFields),
  reason: z.string(),
});

const answer = z.union([sameAnswer, anotherAnswer]);

export function answersOfChromium(kind: KindOfSequences = "changes") {
  const [first, ...others] = readFileSync(fileOf(kind), "utf8")
    .trimEnd()
    .split("\n")
    .map((line) => z.unknown().parse(JSON.parse(line)));
  return {
    ...browser.parse(first),
    answers: others.map((each) => answer.parse(each)),
  };
}

export function answersWithAReason(kind: KindOfSequences) {
  const { answers } = existsSync(fileOf(kind))
    ? answersOfChromium(kind)
    : { answers: [] };
  return answers.flatMap((each) => ("reason" in each ? [each] : []));
}

export function writeTheAnswersOfChromium(
  kind: KindOfSequences,
  asked: z.infer<typeof browser>,
  answers: readonly z.infer<typeof answer>[],
) {
  const lines = [asked, ...answers].map((each) => JSON.stringify(each));
  writeFileSync(fileOf(kind), `${lines.join("\n")}\n`);
}
