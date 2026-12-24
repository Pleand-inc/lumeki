# release

## Purpose

A version of lumeki reaches npm from a tag of the repository, built by a workflow and without a token.

## Requirements

### Requirement: A tag of a version publishes the package

`.github/workflows/publish.yml` SHALL run when a tag that starts with `v` is pushed, and at no other event. Its job SHALL build the package, run the tests of the repository, pack the package and give the packed file to `npm publish`, in that order, and SHALL end at the first step that fails.

#### Scenario: The steps of the workflow

- **WHEN** `.github/workflows/publish.yml` is read
- **THEN** its one event is the push of a tag `v*`, and its job runs `pnpm run build`, `pnpm run test`, `pnpm pack` and `npm publish` with the packed file, in that order

#### Scenario: A step that fails

- **WHEN** `.github/workflows/publish.yml` is read
- **THEN** no step holds `continue-on-error`, and the one `if` of the file is that of the step that publishes, which names the answer of npm alone

### Requirement: The workflow publishes without a token

The job that publishes SHALL be allowed to ask GitHub for an identity token and to read the repository, and nothing else, and no step of the workflow SHALL name a secret, a variable of the repository or a token of npm.

#### Scenario: The permissions of the job

- **WHEN** `.github/workflows/publish.yml` is read
- **THEN** the workflow gives no permission of its own, the job has `id-token: write` and `contents: read` and no other permission, and no line of the file holds `secrets`, `vars.` or, but for that `id-token`, the word `token` in capital or small letters

### Requirement: A tag that is not the version on main publishes nothing

The workflow SHALL check the tag before it builds, and SHALL fail there when the tag is not `v` followed by the version of `package.json`, or when the commit of the tag is not a commit of `main` on the remote.

#### Scenario: A tag of the version on main

- **WHEN** `package.json` holds the version `1.2.3`, `main` of the remote holds the commit that is checked out, and the check is given the tag `v1.2.3`
- **THEN** it ends with 0

#### Scenario: A tag of another version

- **WHEN** `package.json` holds the version `1.2.3` and the check is given the tag `v1.2.4`, the tag `1.2.3` and the tag `v1.2.3-rc.1`
- **THEN** each time it ends with 1 and names the tag and the version

#### Scenario: A tag on a commit that main does not hold

- **WHEN** the tag is `v1.2.3` and the commit that is checked out is one that `main` of the remote does not hold
- **THEN** the check ends with 1 and says that the commit is not on `main`

#### Scenario: The place of the check

- **WHEN** `.github/workflows/publish.yml` is read
- **THEN** the step that runs the check with the name of the tag stands before `pnpm run build`, and the checkout fetches the whole history and names no `ref`, so that the commit of the tag is the one that is checked out

### Requirement: The runner has an npm that knows trusted publishing

The check that runs before the build SHALL fail when the npm of the runner is older than 11.5.1, the first that takes the identity of a workflow.

#### Scenario: An npm before trusted publishing

- **WHEN** the check runs where `npm --version` answers `11.5.0`, and where it answers `10.9.9`
- **THEN** each time it ends with 1 and names that version and `11.5.1`

#### Scenario: An npm that knows trusted publishing

- **WHEN** the check runs where `npm --version` answers `11.5.1`, `11.21.3` and `12.0.0`, with a tag of the version on `main`
- **THEN** each time it ends with 0

### Requirement: npm runs outside the repository

The `package.json` of the repository names pnpm as its package manager, and npm refuses `npm view` and `npm publish` in such a folder. The check, the question to npm and the step that publishes SHALL each run npm in a folder outside the repository.

#### Scenario: The folder that npm is run in

- **WHEN** the check and the question to npm run in a repository
- **THEN** each runs npm in a folder that is not inside the repository and holds no `package.json`

#### Scenario: The folder of the step that publishes

- **WHEN** `.github/workflows/publish.yml` is read
- **THEN** `pnpm pack` writes the packed file into the folder of the runner for temporary files, and the step that publishes, the last of the job, has that folder as its working directory

### Requirement: A version that npm holds is not published again

The workflow SHALL ask npm for the version of `package.json` before it publishes, and SHALL end without publishing and without failing when npm answers with that version. On every other answer of npm, a failure among them, it SHALL go on to publish.

#### Scenario: A version that npm holds

- **WHEN** the step that asks npm runs where `npm view` of `lumeki` at the version of `package.json` prints that version
- **THEN** the step ends with 0 and writes `published=true` to the outputs of the step, and the step that publishes runs only when that output is `false`

#### Scenario: A version that npm does not hold

- **WHEN** that step runs where `npm view` prints nothing and ends with 1, and where it prints another text
- **THEN** each time the step ends with 0 and writes `published=false`

### Requirement: The package names its version and where it comes from

The `package.json` of the repository and of the packed file SHALL hold a version of three numbers, no `private`, and under `repository.url` the address of the repository on GitHub, which npm compares with the identity of the workflow.

#### Scenario: The package.json of a release

- **WHEN** the `package.json` of the repository and that of the packed file are read
- **THEN** each holds the version `0.1.0`, no `private`, and `git+https://github.com/Pleand-inc/lumeki.git` under `repository.url`

### Requirement: The README says how to get the package

`README.md`, which npm shows as the page of the package, SHALL give the command that installs lumeki, and SHALL not say that lumeki is not released.

#### Scenario: The command of the README

- **WHEN** `README.md` is read
- **THEN** it holds `pnpm add -D lumeki`, and no sentence that says that lumeki is not released
