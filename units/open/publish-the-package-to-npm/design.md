# Design

## Context

`pnpm run build` and `pnpm pack` write the file that npm takes, and a test installs it (`specs/package/spec.md`). The package is `private` at the version `0.0.0`, and no workflow publishes it.

Facts that were read or run on 2026-12-25:

- `npm view lumeki` answered 404: the name is free.
- The documentation of npm on trusted publishers (docs.npmjs.com/trusted-publishers, last edited 2026-10-06) says: "Trusted publishing requires npm CLI version 11.5.1 or later and Node version 22.14.0 or higher." The workflow needs the permission `id-token: write`. The setting is in the settings of a package and takes an organization or user, a repository, a workflow filename and an optional environment. "A newly created trusted publisher configuration must complete its first successful publish within 2 days." "npm automatically generates and publishes provenance attestations for your package", for a public repository and a public package, and "your package's repository.url field in package.json must exactly match your GitHub repository."
- That page does not say whether a trusted publisher can be set before the package exists, and it shows `npm publish` in the folder of a package alone, never with a packed file.
- The page recommends, once a trusted publisher is set, the setting "Require two-factor authentication and disallow tokens" of the package.
- In the repository npm 11.21.3 refused `npm view` and `npm publish --dry-run` with `EBADDEVENGINES`, since `devEngines.packageManager` of `package.json` names pnpm. In a folder outside the repository `npm view lumeki@0.1.0 version` answered 404, and `npm publish --dry-run` of a file that `pnpm pack --out` wrote there ended with 0. `npm --version` answers in both.
- Node.js 26.15.1 brings npm 11.21.3 on the machine where this was written. The runner of the checks has Node.js 26.15.0, whose npm was not read.

## Goals / Non-Goals

Goals:

- One push of a tag publishes one version, from a commit of `main` that passed the tests in the same job.
- The repository and GitHub hold no token of npm.

Non-Goals:

- A list of changes, a release on GitHub and a version that raises itself.
- A second registry, and a tag of npm other than `latest`.

## The parts

| Part | What it does |
| --- | --- |
| `.github/workflows/publish.yml` | On the push of a tag `v*`: puts Rust, Node.js and pnpm on the runner as `check.yml` does, installs, checks the tag, builds, tests, packs, asks npm for the version and publishes the packed file |
| `scripts/release.ts` | Gives the reasons why a tag may not publish from a checkout: the tag is not `v` and the version, `origin/main` does not hold the commit, or npm is older than 11.5.1. Asks npm whether it holds the version |
| `scripts/check-the-release.ts` | Prints those reasons for the repository and ends with 1, or ends with 0 |
| `scripts/ask-npm-for-the-version.ts` | Writes `published=true` or `published=false` to the outputs of its step |
| `package.json` | `version` is `0.1.0`, `repository` names the repository, `private` is gone |
| `test/release.test.ts` | Runs the two scripts in repositories that the test makes, with an `npm` that the test writes, and reads the workflow and the README |
| `test/package.test.ts` | Reads the version, `private` and `repository` in the `package.json` of the repository and of the packed file, which it packs already |

## Decisions

### A tag publishes, and a merge does not

- The workflow runs on the push of a tag `v*`. The tag has to be `v` and the version of `package.json`, on a commit of `main`.
- Reason: a version cannot be taken back, so the act that publishes is one that does nothing else. A tag names the version and the commit in one line.
- Rejected: publishing at each push to `main` when the version is new. A release of `develop` into `main` would publish as a side effect of a merge.
- Rejected: a workflow started by hand with the version as its input. The version would stand in two places, the input and `package.json`.

### npm takes the identity of the workflow, and no token

- The job has `id-token: write`, and npm is told which workflow of which repository may publish.
- Reason: there is no secret to store, to renew or to leak. A token of npm that can write lives 90 days at most.
- Rejected: a token of npm as a secret of the repository, for every version.
- What stays open on npm after it: a person with the account can publish with two-factor authentication. The setting that disallows tokens is one of the steps outside the repository.

### The first version is published by a person

- The first version goes out from a checkout of `main`, built and packed there, by a person who is logged in to npm. The trusted publisher is set after it, and the tag of that version is pushed then.
- Reason: the setting of a trusted publisher is in the settings of a package, and the documentation does not say that it can be made for a package that does not exist.
- What it costs: the first version has no provenance, and is built on the machine of that person. The same commands build it: `pnpm run build`, `pnpm run test`, `pnpm pack`.
- Rejected: a token of npm as a secret for the first version alone, so that the workflow publishes it with provenance. It is a token that can create any package of the account, made, stored and deleted for one run.

### The workflow tests what it publishes

- The job runs `pnpm run test` between the build and the pack. The test of the package installs the packed file and uses it.
- Reason: the check of a pull request ran on another commit than the one of the tag, which is a merge commit of `main`.

### A version that npm holds is passed over

- The workflow asks `npm view` for the version and publishes only when it is not there.
- Reason: the tag of the first version is pushed after a person published it, and a run that is started again after a failure behind the publish has to pass.

### The first version is 0.1.0

- Reason: below 1.0.0 a minor version may change what the package promises, which fits a package whose parts are still added. `0.0.0` stays the version that was never published.

### npm runs outside the repository

- The two scripts run npm in the folder of the system for temporary files, `pnpm pack` writes the packed file into the folder of the runner for temporary files, and the step that publishes runs there.
- Reason: npm refuses its commands in a folder whose `package.json` names another package manager under `devEngines`.
- Rejected: taking `devEngines.packageManager` out of `package.json`. It is what makes pnpm of another version stop.

### The packed file is what npm gets

- The workflow runs `npm publish` with the file that `pnpm pack` wrote, since `pnpm pack` writes the `exports` of the package.
- Limit: the documentation of trusted publishing shows `npm publish` without a file. That npm takes the identity of the workflow for a packed file was not run, and the first version that a tag publishes shows it.

## The questions of the levels

| Question | Answer |
| --- | --- |
| What does each side own? | The repository owns the version and the tag. GitHub owns the identity of the workflow. npm owns which workflow may publish and the versions that exist |
| What is taken from outside, and what happens on a value that fails? | The name of the tag, which the check compares with the version and refuses otherwise. The answer of npm on a version, where anything but a found version leads to the publish, which npm refuses for a version that exists |
| How far does a failure reach? | A check, a build or a test that fails ends the job before anything is published. A publish that fails leaves the tag, and the workflow is started again |
| What is compatible? | A published version stays as it is. A change goes out as a new version |

## Risks / Trade-offs

- [A tag is pushed from a commit of a work branch] → The check refuses a commit that `origin/main` does not hold.
- [Code of a pull request runs with the identity that may publish] → The workflow runs on the push of a tag alone, and only who may push a tag to the repository starts it. It restores no cache.
- [The README says how to install before the first version is out] → The time between the merge and the first version is the time of the steps outside the repository.
- [`npm publish` with a packed file does not take the identity] → The run fails without publishing, and the step is changed to unpack the file and publish its folder.

## How it is tested

- Each scenario has a test of its name.
- The check of the release runs in repositories that the test makes in a folder for temporary files, with a `package.json`, commits and a reference `origin/main`.
- The two scripts find `npm` on the path, and a test puts there a file of that name that answers as the scenario says.
- The workflow is read as text. No test pushes a tag or asks npm.
- Node.js older than 22.14.0, which trusted publishing also refuses, cannot run the job: `devEngines` of `package.json` names Node.js 26, and pnpm ends with an error on another.

## Scenario review

One run searched the 6 requirements and 9 scenarios of the spec `release` and the removed requirement of the spec `package`, which holds no text, and returned 19 clauses, 2 not shown and 2 shown in part, and 3 behaviors.

A second run searched the requirement "npm runs outside the repository" with its two scenarios, which the build of the unit added, and returned 1 clause, shown, and no behavior.

Ended: 2026-12-24T21:54:30Z

Ended: 2026-12-24T23:23:48Z

Cut:

- Written: every requirement and every scenario of the spec `release`, since it is new.
- Nothing was split, taken out or reworded after the delta specs were first written.
- Written after the search, while the unit was built: the requirement "npm runs outside the repository" with the scenarios "The folder that npm is run in" and "The folder of the step that publishes", since npm refused `npm view` and `npm publish` in the repository, whose `devEngines` name pnpm.

Added:

| The clause that no scenario showed, or the behavior that every scenario passed | The sentence that forbids the behavior | What shows or rejects it now |
| --- | --- | --- |
| Behavior: a test fails in the run of a tag, and the workflow goes on and publishes | The proposal: "from a commit of `main` that passed its tests". "and SHALL end at the first step that fails" | "A step that fails" |
| A secret or a token under another form than `secrets.` and `NODE_AUTH_TOKEN` | "a secret, a variable of the repository or a token of npm" | "The permissions of the job" refuses `secrets`, `vars.` and the word `token` |
| Behavior: the job runs with an npm older than 11.5.1, and npm does not take the identity of the workflow | The proposal: "npm takes the identity that GitHub gives the workflow". The requirement "The runner has an npm that knows trusted publishing" | "An npm before trusted publishing", "An npm that knows trusted publishing" |
| "SHALL fail there", of the workflow | | "A step that fails": the step of the check has no `continue-on-error` and no `if` |
| The commit of the tag, where the scenarios spoke of the commit that is checked out | | "The place of the check": the checkout names no `ref` |
| "without failing when npm holds it" | | "A version that npm holds": the step ends with 0 |
| Behavior: `npm view` fails for another reason than a missing version, and the workflow passes without publishing | The proposal: "Pushing the tag of a version publishes that version." "On every other answer of npm, a failure among them, it SHALL go on to publish." | "A version that npm does not hold" |

Asked:

- none

Dropped:

- none

Not searched: the requirement "The runner has an npm that knows trusted publishing" with its two scenarios, the scenarios "A step that fails", "A version that npm holds" and "A version that npm does not hold", which took the place of "The step that asks npm", and each sentence of the column in the middle.
