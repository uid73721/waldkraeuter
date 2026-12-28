# Waldkräuter — agent rules

## Code
- React Native + Expo, TypeScript, functional components + hooks.
- Game logic in `src/game/` as pure functions with unit tests; UI in `src/components/`.
- Keep it simple and readable — owner is learning.

## Workflow
- One issue at a time: spec first, Kenneth approves, then branch + PR. Batch small related issues.
- Before a PR: `npm test`, `npm run typecheck` and `npx expo-doctor` pass.
- Kenneth tests on iPhone and merges. Agents never merge.

## Limits
- No secrets in repo. No production/App Store actions by agents.
- Sounds and images must be CC0, listed in a `CREDITS.md`.

## Saving tokens
- One agent per issue does spec, code and tests. Use agents from `.claude/agents/` only when Kenneth asks or the issue needs that skill.
- Fresh session per issue. Refer to issue numbers instead of repeating history.
- Read only the files the issue touches.
