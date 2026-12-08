<!-- doc-changelog: generated 2026-12-05. Delete this line once you hand-edit this file. -->
# Changelog

All notable changes to The Department are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.1] - 2026-12-08

### Fixed

- A save begun before 0.2.0 could hold a Finding or a part of Schedule A with only one or two gaps left to settle. On loading, the ticks of such a part are now taken back and what was written in its gaps is kept, so the part is sent up whole again.
- The Registrar's note under a Finding or Schedule A is cleared when its ticks are taken back, since it counted parts that no longer stand.

## [0.2.0] - 2026-12-07

### Added

- Staged access to the case: records are requisitioned by class, each class is cleared by a countersigned Finding and every countersignature before the last sends something down.
- Registrar's notices in the Intray when a withdrawn paper whose card is already on the counter can be had again.
- Side puzzles: identities that no Finding asks for can be sent up from the Notebook for reconciliation, and none is needed to close the file.
- Two new hint topics.

### Changed

- Three Findings now confirm in parts, so a part that is right is ticked without the whole.
- The Registrar's return on a submission that is not yet right no longer hints at how many gaps are wrong.
- A gap's list of slips is grouped by sort when it holds more than one.
- A closed Filing Cabinet drawer still lists its documents with items left to mark, and remembers whether it was opened or closed by hand.
- The Finding that issues Schedule A stays the current one in the Filing Cabinet until the Schedule is signed.
- Numbered sub-clauses are indented under their clause.
- A Registry copyist's notes are drawn in a hand of their own.
- One cell of Schedule A is now given.

### Fixed

- Lines in five documents that gave away a late answer or contradicted another paper.
- A rebuilt correction in the writing review opened with a note that had already been acted on.

## [0.1.1] - 2026-12-05

No user-facing changes.

## [0.1.0] - 2026-12-05

### Added

- The Department, a document-deduction game: one case of papers, slips, the card index, the Board and seven Findings countersigned by the Registrar, saved in the browser and published to GitHub Pages.
- Footnotes on typed, printed and handwritten sheets, each drawn as that kind of sheet would carry them, including footnotes added by annotators.
- Heavy words within a line and pencilled notes numbered in reading order.
- A font of its own for every handwriting hand.
- The Filing Cabinet in three parts: the Lamp File by Finding, Reference Materials in drawers and State of Affairs.
- A writing review for the designer: a register of authors and hands, choosing how a document was made and what paper it is on, and a canon verifier for names.
- Developer tools: saves kept as files, rolled back to a milestone and laid out in panes.

### Changed

- Saves on the developer page now work in every browser, kept on disk by the local development server.
- The game now builds on SvelteKit 3 and runs its toolchain on Bun.
- Review corrections applied to the case's writing across three rounds.

### Security

- Cleared three advisories raised against the old framework version; none could reach the published game.

[Unreleased]: https://github.com/JasonWarrenUK/the-department/compare/v0.2.1...HEAD
[0.2.1]: https://github.com/JasonWarrenUK/the-department/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/JasonWarrenUK/the-department/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/JasonWarrenUK/the-department/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/JasonWarrenUK/the-department/releases/tag/v0.1.0
