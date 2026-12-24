# lumeki

A DOM for tests, written in Rust and TypeScript. It parses the HTML that a server answers, finds elements in it, reads their texts and their attributes, and fills and sends its forms. It takes the place of jsdom in tests that need no browser: it runs no script, draws nothing and computes no style.

It is not released yet.

The specs are in `specs/`, one folder a part, and a change to them is a unit in `units/`, kept with `spec-units`.

## Checks

```sh
pnpm install
pnpm run specs:check
pnpm run comments:check
```

## Licence

Apache-2.0, in `LICENSE`.
