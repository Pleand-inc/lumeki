import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { parse } from "lumeki";
import { numberIn } from "lumeki/src/numbers";
import {
  answersWithAReason,
  placeOfASequence,
  readsOfFields,
  writeTheAnswersOfChromium,
} from "lumeki/test/answers-of-chromium";
import {
  type KindOfSequences,
  randomSequences,
} from "lumeki/test/random-steps";
import { changesOfTheReads } from "lumeki/test/steps-on-a-page-of-fields";
import { z } from "zod";

const mostBytesOfAnAnswer = 1024 ** 3;

const browser = z
  .string({ error: "give the path of a chrome-headless-shell" })
  .parse(process.argv[2]);

const versionOfChromium = execFileSync(browser, ["--version"], {
  encoding: "utf8",
}).trim();

type Sequences = ReturnType<typeof randomSequences>;

const stepsOnAPage = stripTypeScriptTypes(
  readFileSync(
    join(import.meta.dirname, "..", "test", "steps-on-a-page-of-fields.ts"),
    "utf8",
  ),
);

function pageThatAnswers(sequences: Sequences) {
  return `<!doctype html>
<meta charset="utf-8">
<iframe></iframe>
<pre id="out"></pre>
<script type="module">
${stepsOnAPage}
const { contentDocument } = document.querySelector("iframe");
const answers = ${JSON.stringify(sequences).replaceAll("<", String.raw`\u003c`)}.map(({ html, steps }) => {
  contentDocument.open();
  contentDocument.write(html);
  contentDocument.close();
  return changesOfTheReads(contentDocument, steps);
});
document.querySelector("#out").textContent = encodeURIComponent(JSON.stringify(answers));
</script>
` as const;
}

const answersOfTheBrowser = z.array(z.array(readsOfFields).min(1));

function answersIn(html: string) {
  const [, written] = /<pre id="out">([^<]+)</u.exec(html) ?? [];
  if (written === undefined)
    throw new Error("the browser wrote no answers into the page");
  return answersOfTheBrowser.parse(JSON.parse(decodeURIComponent(written)));
}

function askTheBrowser(sequences: Sequences) {
  const folder = mkdtempSync(join(tmpdir(), "lumeki-asks-chromium-"));
  try {
    const page = join(folder, "page.html");
    writeFileSync(page, pageThatAnswers(sequences));
    const answers = answersIn(
      execFileSync(
        browser,
        [
          "--dump-dom",
          `--user-data-dir=${join(folder, "profile")}` as const,
          `file://${page}` as const,
        ],
        {
          encoding: "utf8",
          maxBuffer: mostBytesOfAnAnswer,
          stdio: ["ignore", "pipe", "ignore"],
        },
      ),
    );
    if (answers.length !== sequences.length)
      throw new Error("the browser did not answer each sequence");
    return answers;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function writeTheAnswersTo(kind: KindOfSequences) {
  const sequences = randomSequences(kind);
  const theirs = askTheBrowser(sequences);
  const written = answersWithAReason(kind);
  const answers = sequences.map(({ html, steps }, place) => {
    const sequence = placeOfASequence(place);
    const [, ...lumeki] = changesOfTheReads(parse(html), steps);
    const [, ...chromium] = theirs[place];
    if (isDeepStrictEqual(lumeki, chromium)) return { sequence, chromium };
    const same = written.find((each) =>
      isDeepStrictEqual(
        [each.sequence, each.chromium, each.lumeki],
        [sequence, chromium, lumeki],
      ),
    );
    return { sequence, chromium, lumeki, reason: same?.reason ?? "" };
  });
  const pages = new Map(
    sequences.map(({ html }, sequence) => [html, theirs[sequence][0]]),
  );
  writeTheAnswersOfChromium(
    kind,
    {
      versionOfChromium,
      pages: Array.from(pages, ([html, reads]) => ({ html, reads })),
    },
    answers,
  );
  return answers;
}

for (const kind of ["changes", "changes and members that write"] as const) {
  const answers = writeTheAnswersTo(kind);
  const differences = answers.flatMap((each) =>
    "reason" in each ? [each] : [],
  );
  console.log(
    `${kind}: lumeki answers as the browser in ${String(answers.length - differences.length)} of ${String(answers.length)} sequences`,
  );
  for (const { sequence, reason } of differences)
    console.log(
      `${String(numberIn(sequence))}: ${reason === "" ? "write its reason into the file" : reason}`,
    );
}
