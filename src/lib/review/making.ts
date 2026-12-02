import type { DocumentForm } from '$lib/case/types';
import { mediumOfWriting, shortName, type HandedDocument, type Register } from './hands';

/**
 * How a document was made, as Jason writes it in the review: who, and by what means. The engine works out the rest.
 *
 *   by hand              in the author's own hand
 *   by hand in pencil    for someone who writes in more than one
 *   typed                on the author's own machine
 *   typed on mine        on the player's machine
 *   typed on Tibbs       on someone else's machine
 *   typed on B           on a machine by its letter
 *   printed              on the author's own press
 *   printed on Crake     on someone else's press
 *   printed on G         on a press by its letter
 *
 * Any of these may begin with a name and a comma ("Tibbs, typed on mine") to change who made it.
 */
export interface Making {
	author: string;
	form: DocumentForm;
	face: string;
	medium?: string;
}

export type Resolved = { ok: true; making: Making } | { ok: false; problem: string };

/** A machine or press goes by a letter, the same always, which says nothing about whose it is. */
export const letterOf = (register: Register, face: string): string => String.fromCharCode(65 + Object.keys(register.means).indexOf(face));

/** Finds an author by any name they go by. */
function authorNamed(register: Register, name: string): string | undefined {
	const wanted = name.trim().toLowerCase();
	if (['me', 'i', 'mine', 'my', 'my own'].includes(wanted)) return 'clerk';
	return Object.keys(register.authors).find((id) => {
		const author = register.authors[id];
		const names = [id, author.person, author.name, shortName(author.who), ...shortName(author.who).split(' ').slice(-1)];
		return names.some((candidate) => candidate?.toLowerCase() === wanted);
	});
}

/** Works out exactly how a document is made from what was written. `by` is who made it if no name is given. */
export function resolveMaking(register: Register, written: string, by: string): Resolved {
	const parts = /^(?:(.+?),\s*)?(by hand|typed|printed)(?:\s+in\s+(ink|pencil))?(?:\s+on\s+(.+))?$/i.exec(written.trim());
	if (!parts) return { ok: false, problem: 'Write "by hand", "typed" or "printed".' };
	const [, name, how, instrument, on] = parts;
	const author = name ? authorNamed(register, name.replace(/,.*$/, '')) : by;
	if (!author) return { ok: false, problem: `Nobody is called ${name}.` };
	if (how.toLowerCase() === 'by hand') {
		if (on) return { ok: false, problem: 'Handwriting is not done on anything.' };
		const hands = (register.authors[author].handWritten ?? []).filter((writing) => !instrument || writing.instrument.endsWith(instrument.toLowerCase()));
		if (hands.length === 0) return { ok: false, problem: 'No such handwriting is on record for them.' };
		if (hands.length > 1) return { ok: false, problem: 'They write in ink and in pencil. Say "in ink" or "in pencil".' };
		return { ok: true, making: { author, form: 'hand', face: hands[0].face, medium: mediumOfWriting(hands[0]) } };
	}
	if (instrument) return { ok: false, problem: 'Only handwriting is in ink or pencil.' };
	const form = how.toLowerCase() === 'typed' ? 'typed' : 'print';
	const kind = form === 'typed' ? 'machine' : 'press';
	const own = (id: string): string | undefined => register.authors[id]?.[form === 'typed' ? 'typed' : 'printed']?.own;
	const owner = on ? authorNamed(register, on.replace(/['\u2019]s$/, '')) : author;
	const face = on && /^[a-z]$/i.test(on) ? Object.keys(register.means)[on.toUpperCase().charCodeAt(0) - 65] : owner && own(owner);
	if (!face || register.means[face]?.form !== form) return { ok: false, problem: on ? `${on} is not a ${kind}, or has none.` : `They have no ${kind} of their own. Say whose: "${how} on ...".` };
	return { ok: true, making: { author, form, face } };
}

/** How a document is made now, in the words above, without saying who by. */
export function writtenMaking(register: Register, document: HandedDocument): string {
	if (document.form === 'hand') return document.medium ? 'by hand in pencil' : 'by hand in ink';
	return `${document.form === 'typed' ? 'typed' : 'printed'} on ${letterOf(register, document.face)}`;
}
