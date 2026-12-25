import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, nextResolve) =>
    nextResolve(
      specifier === "lumeki" ? "lumeki/test/on-linked-nodes/lumeki" : specifier,
      context,
    ),
});
