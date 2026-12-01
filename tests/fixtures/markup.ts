import { playerTokens } from '../../src/lib/game/markup';

export const tokens = playerTokens('Ada', 'woman');

/** Footnote marks as the papers write them: numbers from 1. Eight is enough to run a printer past his six marks. */
export const marksToEight = ['1', '2', '3', '4', '5', '6', '7', '8'];

/** Two clauses, each with a footnote mark, and the two notes at the foot. The second mark follows a marked slip. */
export const footnoted = `1. A record is true. [^1]

2. A record is kept, by the [[registrar|Registrar]] [^2] and the {given}.

[^1] A "fact" is investigated by { insert subdepartment }

[^2] Save the Registrar.`;

/** An extract: a clause, a notice of what was left out, and a rubric that is not one. */
export const extract = `6. An officer is deemed to have read it.

*Clauses 7, 7a & 8 omitted; summaries may be requisitioned*

**To be read aloud**`;
