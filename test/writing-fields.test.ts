import assert from "node:assert/strict";
import { test } from "node:test";

import { parse } from "lumeki";
import {
  answersOfChromium,
  placeOfASequence,
} from "lumeki/test/answers-of-chromium";
import {
  type KindOfSequences,
  randomSequences,
} from "lumeki/test/random-steps";
import { changesOfTheReads } from "lumeki/test/steps-on-a-page-of-fields";

const kind = "changes and members that write" satisfies KindOfSequences;

test("forms: The fields of a page after many changes with the members that write", () => {
  const { pages, answers } = answersOfChromium(kind);
  const readsOfAPage = new Map(pages.map(({ html, reads }) => [html, reads]));
  const sequences = randomSequences(kind);
  assert.equal(sequences.length, 3000);
  assert.equal(answers.length, sequences.length);
  for (const [place, { html, steps }] of sequences.entries()) {
    const answer = answers[place];
    const expected = "reason" in answer ? answer.lumeki : answer.chromium;
    assert.deepEqual(
      {
        sequence: placeOfASequence(place),
        steps,
        reads: changesOfTheReads(parse(html), steps),
      },
      {
        sequence: answer.sequence,
        steps,
        reads: [readsOfAPage.get(html), ...expected],
      },
    );
    if (!("reason" in answer)) continue;
    assert.notEqual(answer.reason, "", `${String(place)} has no reason`);
    assert.notDeepEqual(answer.lumeki, answer.chromium);
  }
});
