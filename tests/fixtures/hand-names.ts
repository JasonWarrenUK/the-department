import type { Author } from '../../src/lib/review/hands';
import { playerTokens } from '../../src/lib/game/markup';

export const tokens = playerTokens('Ada', 'woman');

const base = { wit: '', markers: [] as string[] };

/** A person whose hand is known by initials until it is known whose it is. */
export const examiner: Author = { ...base, who: 'Barnaby Hask, Examiner', person: 'hask', aliases: ['d-h'] };

/** A person who signs plainly. */
export const watcher: Author = { ...base, who: 'Amos Gribble, watcher', person: 'gribble', aliases: [] };

/** An institution, named by what it is. */
export const registry: Author = { ...base, who: 'The Registry, on its cards', name: "The Registry's pencil" };

/** A note in violet pencil signed with initials only. */
export const initialled = 'Before the Examiner.\n\n! It is not a crime. It is a habit. [[d-h|H.]]';

/** The same author's note with no name on it at all. */
export const unsigned = 'Before the Examiner.\n\n! It is not a crime. It is a habit.';

/** A body the author signs in full, with the name as a mention. */
export const signedInFull = 'Post 4. Faces, for the file.\n\n~ [[gribble|A. Gribble]]';
