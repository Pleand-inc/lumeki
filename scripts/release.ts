import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { z } from "zod";

const packageJson = z.object({ name: z.string(), version: z.string() });

function packageIn(repository: string) {
  return packageJson.parse(
    JSON.parse(readFileSync(join(repository, "package.json"), "utf8")),
  );
}

type Command = "git" | "npm";

function answerOf(command: Command, given: string[], folder: string) {
  const { error, status, stdout } = spawnSync(command, given, {
    cwd: folder,
    encoding: "utf8",
  });
  if (error !== undefined) throw error;
  return { status, text: stdout.trim() };
}

const folderWhoseDevEnginesDoNotStopNpm = tmpdir();

function answerOfNpm(given: string[]) {
  return answerOf("npm", given, folderWhoseDevEnginesDoNotStopNpm).text;
}

const firstNpmWithTrustedPublishing = "11.5.1";

function numbersOf(version: string) {
  return version.split(".").map(Number);
}

function isBefore(version: string, least: string) {
  const asked = numbersOf(least);
  const difference = numbersOf(version)
    .map((part, index) => part - asked[index])
    .find((each) => each !== 0);
  return difference !== undefined && !(difference > 0);
}

function mainHoldsTheCommitOf(repository: string) {
  return (
    answerOf(
      "git",
      ["merge-base", "--is-ancestor", "HEAD", "refs/remotes/origin/main"],
      repository,
    ).status === 0
  );
}

export function reasonsAgainstTheRelease(tag: string, repository: string) {
  const { version } = packageIn(repository);
  const npm = answerOfNpm(["--version"]);
  return [
    ...(tag === `v${version}`
      ? []
      : [
          `the tag ${tag} is not v${version}, the version of package.json` as const,
        ]),
    ...(mainHoldsTheCommitOf(repository)
      ? []
      : ["the commit of the tag is not on main of the remote"]),
    ...(isBefore(npm, firstNpmWithTrustedPublishing)
      ? [
          `npm ${npm} is older than ${firstNpmWithTrustedPublishing}, the first that knows trusted publishing` as const,
        ]
      : []),
  ];
}

export function npmHoldsTheVersionOf(repository: string) {
  const { name, version } = packageIn(repository);
  return answerOfNpm(["view", `${name}@${version}`, "version"]) === version;
}
