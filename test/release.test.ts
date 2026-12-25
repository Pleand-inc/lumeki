import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { devNull, tmpdir } from "node:os";
import { delimiter, join, relative } from "node:path";
import { after, test } from "node:test";

const root = join(import.meta.dirname, "..");
const folder = mkdtempSync(join(tmpdir(), "lumeki-release-"));

after(() => {
  rmSync(folder, { recursive: true });
});

const environmentOfGit = {
  ...process.env,
  GIT_CONFIG_GLOBAL: devNull,
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "A test",
  GIT_AUTHOR_EMAIL: "test@lumeki.example",
  GIT_COMMITTER_NAME: "A test",
  GIT_COMMITTER_EMAIL: "test@lumeki.example",
};

function git(repository: string, given: string[]) {
  const { status, stderr } = spawnSync("git", given, {
    cwd: repository,
    encoding: "utf8",
    env: environmentOfGit,
  });
  assert.equal(status, 0, stderr);
}

type CommitOfTheTag = "on main" | "after main";

function repositoryWithTheTag(commit: CommitOfTheTag) {
  const repository = mkdtempSync(join(folder, "repository-"));
  writeFileSync(
    join(repository, "package.json"),
    JSON.stringify({ name: "lumeki", version: "1.2.3" }),
  );
  git(repository, ["init", "--quiet"]);
  git(repository, ["add", "package.json"]);
  git(repository, ["commit", "--quiet", "--message", "first"]);
  git(repository, ["update-ref", "refs/remotes/origin/main", "HEAD"]);
  if (commit === "after main")
    git(repository, [
      "commit",
      "--quiet",
      "--allow-empty",
      "--message",
      "second",
    ]);
  return repository;
}

interface AnswerOnTheVersion {
  text: string;
  status: 0 | 1;
}

interface Npm {
  version: string;
  onTheVersion: AnswerOnTheVersion;
}

const noSuchVersion = { text: "", status: 1 } satisfies AnswerOnTheVersion;

function pathWithNpm({ version, onTheVersion }: Npm) {
  const bin = mkdtempSync(join(folder, "bin-"));
  writeFileSync(
    join(bin, "npm"),
    [
      "#!/usr/bin/env node",
      'const { appendFileSync } = require("node:fs");',
      'const { join } = require("node:path");',
      'appendFileSync(join(__dirname, "folders"), process.cwd() + "\\n");',
      'const asked = process.argv.slice(2).join(" ");',
      `if (asked === "--version") console.log(${JSON.stringify(version)});` as const,
      'if (asked === "view lumeki@1.2.3 version") {',
      `  process.stdout.write(${JSON.stringify(onTheVersion.text)});` as const,
      `  process.exitCode = ${onTheVersion.status};` as const,
      "}",
    ].join("\n"),
  );
  chmodSync(join(bin, "npm"), 0o755);
  return bin;
}

type Script = "check-the-release" | "ask-npm-for-the-version";

interface Place {
  repository: string;
  bin: string;
}

function run(script: Script, given: string[], { repository, bin }: Place) {
  const { status, stderr } = spawnSync(
    process.execPath,
    [join(root, "scripts", `${script}.ts`), ...given],
    {
      cwd: repository,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: [bin, process.env.PATH].join(delimiter),
        GITHUB_OUTPUT: join(bin, "outputs"),
      },
    },
  );
  return { status, lines: stderr.split("\n") };
}

function checkOf(tag: string, commit: CommitOfTheTag, version: string) {
  return run("check-the-release", [tag], {
    repository: repositoryWithTheTag(commit),
    bin: pathWithNpm({ version, onTheVersion: noSuchVersion }),
  });
}

function assertRefused(
  { status, lines }: ReturnType<typeof checkOf>,
  reason: string,
) {
  assert.equal(status, 1, lines.join("\n"));
  assert.ok(lines.includes(reason), lines.join("\n"));
}

test("release: A tag of the version on main", () => {
  const { status, lines } = checkOf("v1.2.3", "on main", "11.21.3");
  assert.equal(status, 0, lines.join("\n"));
});

test("release: A tag of another version", () => {
  for (const tag of ["v1.2.4", "1.2.3", "v1.2.3-rc.1"])
    assertRefused(
      checkOf(tag, "on main", "11.21.3"),
      `the tag ${tag} is not v1.2.3, the version of package.json`,
    );
});

test("release: A tag on a commit that main does not hold", () => {
  assertRefused(
    checkOf("v1.2.3", "after main", "11.21.3"),
    "the commit of the tag is not on main of the remote",
  );
});

test("release: An npm before trusted publishing", () => {
  for (const version of ["11.5.0", "10.9.9"])
    assertRefused(
      checkOf("v1.2.3", "on main", version),
      `npm ${version} is older than 11.5.1, the first that knows trusted publishing`,
    );
});

test("release: An npm that knows trusted publishing", () => {
  for (const version of ["11.5.1", "11.21.3", "12.0.0"]) {
    const { status, lines } = checkOf("v1.2.3", "on main", version);
    assert.equal(status, 0, lines.join("\n"));
  }
});

function outputOfTheQuestion(onTheVersion: AnswerOnTheVersion) {
  const place = {
    repository: repositoryWithTheTag("on main"),
    bin: pathWithNpm({ version: "11.21.3", onTheVersion }),
  };
  const { status, lines } = run("ask-npm-for-the-version", [], place);
  assert.equal(status, 0, lines.join("\n"));
  return readFileSync(join(place.bin, "outputs"), "utf8");
}

const workflow = readFileSync(
  join(root, ".github", "workflows", "publish.yml"),
  "utf8",
);
const linesOfTheWorkflow = workflow.split("\n");

function placeOf(line: string) {
  const place = linesOfTheWorkflow.indexOf(line);
  assert.ok(place >= 0, line);
  return place;
}

const stepThatPublishes = [
  "      - if: steps.registry.outputs.published == 'false'",
  "        working-directory: ${{ runner.temp }}",
  "        run: npm publish ./lumeki.tgz",
  "",
].join("\n");

test("release: A version that npm holds", () => {
  assert.equal(
    outputOfTheQuestion({ text: "1.2.3\n", status: 0 }),
    "published=true\n",
  );
  assert.ok(
    workflow.includes(
      [
        "        id: registry",
        "        run: node scripts/ask-npm-for-the-version.ts",
        stepThatPublishes,
      ].join("\n"),
    ),
  );
});

test("release: A version that npm does not hold", () => {
  for (const answer of [
    noSuchVersion,
    { text: "1.2.4\n", status: 0 } satisfies AnswerOnTheVersion,
  ])
    assert.equal(outputOfTheQuestion(answer), "published=false\n");
});

test("release: The folder that npm is run in", () => {
  const place = {
    repository: repositoryWithTheTag("on main"),
    bin: pathWithNpm({ version: "11.21.3", onTheVersion: noSuchVersion }),
  };
  run("check-the-release", ["v1.2.3"], place);
  run("ask-npm-for-the-version", [], place);
  const folders = readFileSync(join(place.bin, "folders"), "utf8")
    .trimEnd()
    .split("\n");
  assert.equal(folders.length, 2);
  for (const each of folders) {
    assert.ok(
      relative(realpathSync(place.repository), each).startsWith(".."),
      each,
    );
    assert.equal(existsSync(join(each, "package.json")), false, each);
  }
});

test("release: The folder of the step that publishes", () => {
  placeOf('      - run: pnpm pack --out "$RUNNER_TEMP/lumeki.tgz"');
  assert.ok(workflow.endsWith(stepThatPublishes));
});

test("release: The steps of the workflow", () => {
  assert.ok(
    workflow.includes(
      [
        "",
        "on:",
        "  push:",
        "    tags:",
        '      - "v*"',
        "",
        "permissions: {}",
        "",
      ].join("\n"),
    ),
  );
  const places = [
    "      - run: pnpm run build",
    "      - run: pnpm run test",
    '      - run: pnpm pack --out "$RUNNER_TEMP/lumeki.tgz"',
    "        run: npm publish ./lumeki.tgz",
  ].map(placeOf);
  assert.deepEqual(
    places,
    places.toSorted((one, other) => one - other),
  );
});

test("release: A step that fails", () => {
  assert.equal(workflow.includes("continue-on-error"), false);
  assert.deepEqual(
    linesOfTheWorkflow.filter((line) => /^\s*(?:- )?if:/u.test(line)),
    ["      - if: steps.registry.outputs.published == 'false'"],
  );
});

test("release: The permissions of the job", () => {
  assert.ok(
    workflow.includes(
      [
        "    permissions:",
        "      contents: read",
        "      id-token: write",
        "    steps:",
        "",
      ].join("\n"),
    ),
  );
  assert.deepEqual(
    linesOfTheWorkflow.filter((line) => line.includes("permissions:")),
    ["permissions: {}", "    permissions:"],
  );
  assert.deepEqual(
    linesOfTheWorkflow.filter((line) => /secrets|vars\.|token/iu.test(line)),
    ["      id-token: write"],
  );
});

test("release: The place of the check", () => {
  assert.ok(
    placeOf(
      '        run: node scripts/check-the-release.ts "$GITHUB_REF_NAME"',
    ) < placeOf("      - run: pnpm run build"),
  );
  assert.ok(
    workflow.includes(
      [
        "        with:",
        "          submodules: true",
        "          fetch-depth: 0",
        "",
      ].join("\n"),
    ),
  );
  assert.equal(
    linesOfTheWorkflow.some((line) => /^\s*ref:/u.test(line)),
    false,
  );
});

test("release: The command of the README", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  assert.ok(readme.includes("pnpm add -D lumeki"));
  assert.doesNotMatch(readme, /not released|not yet released/iu);
});
