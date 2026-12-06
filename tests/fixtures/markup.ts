import { playerTokens } from '../../src/lib/game/markup';

export const tokens = playerTokens('Ada', 'woman');

/** Footnote marks as the papers write them: numbers from 1. Eight is enough to run a printer past his six marks. */
export const marksToEight = ['1', '2', '3', '4', '5', '6', '7', '8'];

/** Two clauses, each with a footnote mark, and the two notes at the foot. The second mark follows a marked slip. */
export const footnoted = `1. A record is true. [^1]

2. A record is kept, by the [[registrar|Registrar]] [^2] and the {given}.

[^1] A "fact" is investigated by { insert subdepartment }

[^2] Save the Registrar.`;

/** A line with a footnote mark written in by the second annotator, and their note at the foot. */
export const annotatedFootnote = `It has wine in it. {{+@2 [^1]}} Nothing else.

!@2 [^1] wine only`;

/** An extract: a clause, a notice of what was left out, and a rubric that is not one. */
export const extract = `6. An officer is deemed to have read it.

*Clauses 7, 7a & 8 omitted; summaries may be requisitioned*

**To be read aloud**`;

/** A clause with a sub-clause, a sub-clause of that, and a line that only looks numbered. */
export const clauses = `12. Infractions are graded.

12b. A category two infraction is penalised.

12bi. Remuneration forfeited is paid into the funds.

1899. A year, not a clause.`;

/** An instruction with two words of its own blacked out, and a tally pencilled at the end of a line. */
export const redacted = `Inspection restricted to {redacted}, and (c) {redacted}.

Files to be compared {{+RY 30: 212 filed}}`;

/** A line with an annotation that was afterwards struck out. */
export const struckAnnotation = 'Files {{+~to be burned}}';

/** One sheet with two annotators: corrections and words added by each. */
export const twoAnnotators = 'Figures {{9=>7}} and {{@2 12=>13}} and {{@2 4=>}}, {{+put in}} and {{+~@2 put in and struck}}.';

/** A line that begins and ends with heavy words, and is not a heavy line. */
export const heavyWords = '**Mr [[tibbs|D. Tibbs]]**: nine, and **none**';

/** An annotator's own footnote, between two annotations that may have no room where they stand. */
export const mixedNotes = 'First. {{+a long note}}\n\nSecond{{+[^1]}}\n\nThird. {{+another long note}}\n\n! [^1] a footnote';
