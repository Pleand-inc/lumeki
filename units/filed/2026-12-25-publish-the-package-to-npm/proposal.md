# Proposal

## Why

lumeki builds the package that npm takes, and nothing puts it there. A project cannot run `pnpm add -D lumeki` until a version is on npm.

A version on npm cannot be taken back: its number is used for good, and the name `lumeki` stays taken. So a version goes out by one deliberate act, from a commit of `main` that passed its tests, and without a secret that could leak.

## What Changes

Pushing the tag of a version publishes that version.

```sh
git tag v0.1.0 <a commit of main>
git push origin v0.1.0
```

- A new workflow, `.github/workflows/publish.yml`, runs when a tag that starts with `v` is pushed. It builds the package, runs the tests, packs it and gives the packed file to `npm publish`.
- The workflow publishes with trusted publishing of npm: npm takes the identity that GitHub gives the workflow, and the repository holds no token of npm.
- The workflow fails before it builds when the tag is not `v` and the version of `package.json`, when the commit of the tag is not on `main`, or when the npm of the runner is older than the first that knows trusted publishing.
- The workflow publishes nothing, and passes, when npm already holds that version.
- `package.json` gets the version `0.1.0` and the address of the repository, and loses `private`. The README says how to install the package.

What this does not do:

- It publishes nothing. Merging this unit pushes no tag. The steps below are outside the repository, and a team member is asked for them by name before any of them is taken.
  1. `develop` is released into `main`.
  2. The first version is published by a person, from the commit of `main`, after `npm login`: npm places the setting of a trusted publisher in the settings of a package, and its documentation (read on 2026-12-25) does not say that it can be made before the package exists.
  3. The trusted publisher is set on npmjs.com: GitHub Actions, the organization and the repository of lumeki, the workflow file `publish.yml`.
  4. The tag `v0.1.0` is pushed. The workflow finds the version on npm and publishes nothing. From the next version on, a tag publishes.
- The first version carries no provenance, since a person publishes it. Each later version carries the one that npm makes for a trusted publisher.
- It writes no list of changes and makes no release on GitHub.
- It does not raise the version by itself. A pull request changes the version of `package.json`, and the tag follows it.

## Capabilities

### New Capabilities

- `release`: how a version of lumeki reaches npm.

### Modified Capabilities

- `package`: the requirement "The package cannot be published by accident" goes, since the package is to be published.

## Impact

- `.github/workflows/publish.yml`, new.
- `scripts/release.ts`, with the two scripts that the workflow runs, `scripts/check-the-release.ts` and `scripts/ask-npm-for-the-version.ts`, new, with their tests.
- `package.json`: `version`, `repository`, no `private`.
- `README.md`: how to install.
- `test/package.test.ts`: the test of `private` goes.
- No dependency is added.
