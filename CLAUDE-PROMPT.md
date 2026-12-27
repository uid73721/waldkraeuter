# Paste this to Claude Code in VS Code (in C:\dev\waldkraeuter)

We are building Waldkräuter, a forest-herb match-3 puzzle game for iPhone,
to learn mobile development. Stack: React Native + Expo, TypeScript.

Step 1 only — scaffold, do not build full game yet:
1. Initialize Expo app in this folder (blank TypeScript template), keep existing README.md/CLAUDE.md.
2. Create src/game/ with pure TypeScript match-3 logic: 8x8 board, 6 tile types
   (herb, mushroom, berry, pinecone, leaf, flower), swap adjacent, detect matches of 3+,
   clear + gravity refill, score. Unit tests for match detection.
3. Create src/components/ Board + Tile rendering the board with emoji tiles for now,
   tap-to-select + tap adjacent to swap.
4. App.tsx shows board, score, moves. No ads, no purchases, no accounts.
5. Stop and summarize: how to run `npx expo start`, what to test in Expo Go,
   and list next issues to create. Do not commit — I will review first.
