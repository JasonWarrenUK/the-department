# The Department

A document-deduction game set in the world of [The Work](../the-work/). You are an Examining Clerk of the Department of Continuance in Ossmary on the Lye, and a file about an unlicensed pamphlet has landed on your desk.

One case, about 60 to 90 minutes. No server; progress saves to the browser.

> The solution and every piece of invented canon live in `docs/SPOILERS-solution-and-canon.md`. Do not open it before playing.

## Play

```bash
bun install
bun run dev
```

## How it plays

The screen has four fixed parts, so a paper and the thing you are filling in are always visible together.

| Part | What it is |
|---|---|
| Left | Every paper on the desk: unread first, then by shelf, with a full-text filter and a count of what each section is still missing |
| Middle | The paper being read. Underlined terms are marked to file slips. What the paper is made of is listed above it |
| Right | The working pane: Finding, Schedule A, Registry, Board, Compare, Notebook, Help |
| Bottom | The tray of slips. Click a slip to see which papers it came from or to look it up in the card index |

| Surface | What you do there |
|---|---|
| Finding | The Department's form, section by section. The Registrar ticks what is right, never fewer than three gaps together, and says only whether the rest is close |
| Schedule A | Who was where at the stroke of each hour on one night. Ticked a few rows at a time |
| Registry | Card index: any word you have read, forgiving of full names and phrasing. Requisition slip: a class of record plus particulars that must pick out exactly one; a failed slip names the particular that found nothing |
| Board | Every likeness found becomes a card. Name it, give it a post, join cards that show one person, tie strings. Confirmed in threes |
| Compare | Keeps one paper on the right while you read others on the left, for matching hands, machines and paper |
| Notebook | Notes with their sources and a lexicon of cover names you gloss yourself |
| Help | "How to play", and hints in three strengths |

The game opens on a title screen: take up the file in progress, open a new one, or read how to play. A first-time player gets an out-of-fiction "What you are doing" page, a next-step tip until every part of the desk has been used once, and a short explanation on each surface the first time it opens. The browser's Back button steps through papers and surfaces. Dates come in two calendars; once the first conversion is done by hand you are lent a concordance rule and a blank almanac. The rule has four strips that slide separately (days of the ten-day, Republican dates, old dates, weekdays) and a grip that carries all four together. You set it yourself and pencil readings into the almanac; dates the Registrar has ticked appear there in ink.

## Reviewing the writing

With the dev server running, `/review` shows every piece of writing you have already met in your own game (papers, the Finding, the Registrar's notes, hints, interface text) beside an editable copy. Nothing you have not yet seen is shown. Corrections and your reasons are saved to `docs/review/corrections.json`.

## Commands

```bash
bun run check    # svelte-check, strict TypeScript
bun run test     # Vitest, including a full honest-clerk playthrough
bun run build    # static site in build/
bun run theme    # regenerate src/lib/theme/tokens.css from .claude/themes/lye.json
```

## Layout

| Path | Holds |
|---|---|
| `src/lib/case/content/` | The case as typed data: slips, people and likenesses, papers, the Finding, hints |
| `src/lib/case/calendar.ts` | The two calendars |
| `src/lib/game/logic.ts` | Pure rules: index, requisition, countersigning, the board. No Svelte. |
| `src/lib/game/game.svelte.ts` | Reactive store wrapping the rules, with autosave |
| `src/lib/components/` | One component per surface |
| `tests/fixtures/logic.ts` | The solver used by the playthrough test |
| `.claude/themes/` | The `lye` theme; components use its aliases and hold no colours of their own |

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on push to `main`, with `BASE_PATH=/the-department`. The game is live at <https://jasonwarrenuk.github.io/the-department/>.
