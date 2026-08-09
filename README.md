# River Coach

[简体中文](./README.zh-CN.md) | English

River Coach is an interactive Texas Hold’em rules course for complete beginners. It teaches the game through eight chapters, 25 instant exercises, three guided hands with progressively lighter hints, an independent final hand, and a personalized learning summary.

This is an educational rules tutor. It has no accounts, payments, real-money play, virtual-currency purchases, or random matchmaking.

## Features

- Eight chapters covering the table, hand rankings, hand comparison, streets, player actions, blinds, action order, and the best five cards.
- A deterministic five-card evaluator and best-five-from-seven rules engine.
- Immediate feedback that distinguishes correct, incorrect, legal-but-off-target, and illegal actions.
- Three guided hands followed by an independently completed final hand.
- Progress persistence, safe recovery from malformed stored data, and topic-based review.
- Simplified Chinese and English interfaces powered by i18next and react-i18next.
- Responsive layouts for mobile and desktop, keyboard-only operation, reduced-motion support, and accessible labels.

## Tech Stack

- React 19 and TypeScript 7
- Vite 8 and Tailwind CSS 4
- TanStack Router with hash history
- Zustand with localStorage persistence
- i18next and react-i18next
- Bun Test and Playwright
- Oxlint and Oxfmt

## Getting Started

The repository pins Bun 1.3.14 in `.bun-version`; dependency versions are locked by `bun.lock`.

```sh
bun install
bun run dev
```

Open the URL printed by Vite. The application defaults to Simplified Chinese; use the language control in the interface to switch to English. The selection is saved locally.

## Available Commands

```sh
bun run dev           # Start the Vite development server
bun run build         # Type-check and create a production build
bun run typecheck     # Run TypeScript project checks
bun test              # Run unit tests
bun run test:e2e      # Run Playwright end-to-end tests
bun run lint          # Run Oxlint
bun run format        # Format the repository with Oxfmt
bun run format:check  # Check formatting without writing files
```

Install the project-pinned Chromium build before running the end-to-end suite for the first time:

```sh
bunx playwright install chromium
```

Playwright starts a local Vite server and runs desktop Chromium at 1440×1000 plus mobile Chromium at 390×844. Screenshots and traces are retained only on failure; generated reports and test artifacts are ignored by Git.

## Application Routes

The application uses TanStack Router with hash history so its static build does not require server-side rewrite rules.

- `#/` — landing page
- `#/course` — eight-chapter course map
- `#/chapter/:chapterId` — Chapters 1–7 exercises
- `#/chapter/:chapterId/summary` — chapter summary, including Chapter 8
- `#/guided` — Chapter 8 guided hands
- `#/graduation` — independent final hand
- `#/learning-summary` — learning outcome and topic-based review

Route guards prevent users from opening locked chapters or final activities before completing their prerequisites.

## Project Structure

```text
src/
├── components/   Shared cards, table, header, and rules-help UI
├── content/      Course chapters, exercises, and teaching examples
├── domain/       Poker evaluation, actions, game flow, and progress validation
├── i18n/         i18next setup and Simplified Chinese/English resources
├── pages/        Route-level screens
└── store/        Zustand course and game state
tests/e2e/        Playwright user-flow, responsive, accessibility, and visual tests
```

The domain layer does not depend on React, Zustand, or browser APIs. Course and game progress is managed by Zustand, while route state remains in TanStack Router.

## Localization

- Simplified Chinese messages: `src/i18n/messages.ts`
- English messages: `src/i18n/en-US.ts`
- i18next initialization and language persistence: `src/i18n/index.tsx`
- Course and game content localization: `src/i18n/content.ts`

Translation keys are semantic and shared by both catalogs. A unit test checks key parity and verifies that every user-facing course and game string has a translation key. Changing the language also updates the document language, title, description, accessible names, feedback, and poker terminology.

## Testing

The current suite contains 51 Bun unit tests and 29 Playwright end-to-end tests.

Unit tests cover course-content integrity, hand evaluation, best-five selection, legal actions, guided and final-hand outcomes, progress ordering, persistence sanitization, and translation-catalog completeness.

End-to-end tests cover the complete course path, English/Chinese switching and persistence, route guards, refresh recovery, responsive layouts, interaction feedback, animation controls, keyboard-only operation, axe accessibility scans, and deterministic visual regression checks.

Run the complete quality gate with:

```sh
bun run typecheck
bun test
bun run lint
bun run format:check
bun run build
bun run test:e2e
```

## Additional Documentation

- [Product requirements (Chinese)](./需求说明.md)
- [Technical decisions (Chinese)](./技术选型.md)
