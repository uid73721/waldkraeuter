# Waldkräuter — Forest Herb Match-3

A match-3 puzzle game with an Austrian forest & herb theme, built to learn
mobile development. Swap herbs, mushrooms, berries and pinecones to match
3 or more, clear levels, earn boosters.

- **Stack:** React Native + Expo (TypeScript) — develop on Windows in VS Code,
  test on iPhone via Expo Go, ship to App Store later via EAS Build.
- **Status:** Learning project, Dec 2026. Monetization (boosters, extra
  moves, remove ads) is a future option, not in v1.
- **Workflow:** GitHub Issues backlog -> spec -> branch -> PR -> merge,
  same agent-team process as me4aday. Agents never touch production/App Store;
  Kenneth approves and releases.
  - One agent does a whole issue by default: spec, code and tests.
  - Specialists such as the game-designer or playtester only join on demand.
  - Their files are in `.claude/agents/`, the shared rules in `CLAUDE.md`.

## Run locally (Windows)
1. `npm install`
2. `npx expo start`
3. Install **Expo Go** on iPhone, scan the QR code, play.

## Credits
Sounds are from [SFXMint](https://sfxmint.com), licensed CC0 1.0 (public domain).
Each file is listed in [assets/sounds/CREDITS.md](assets/sounds/CREDITS.md).
