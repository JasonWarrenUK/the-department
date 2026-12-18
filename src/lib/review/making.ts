import { DOCUMENT_BY_ID } from '#lib/case/content/index.ts';
import type { CaseDocument, DocumentForm } from '#lib/case/types.ts';
import type { Save } from '#lib/game/logic.ts';
import { slipLabel, type PlayerTokens } from '#lib/game/markup.ts';
import { handName, UNKNOWN_HAND } from './hand-names';
import { authorOfHand, authorshipOf, describeWriting, handsOfDocument, makerOf, mediumOfWriting, producerOf, type Author, type Hand, type Register } from './hands';

/**
 * How a document is made, as chosen from three lists in the review: who by, in what form, and by what hand, machine
 * or press. The lists hold only what the player has met in the documents they have read, named as far as they can
 * know it. A machine or press goes by what it leaves on the sheet and never by its owner, its number or its printer,
 * since whose it is is for the player to work out.
 */
export interface Making {
	author: string;
	form: DocumentForm;
	face: string;
	medium?: string;
}

/** A hand, a machine or a press that can be chosen. */
export interface Way {
	form: DocumentForm;
	face: string;
	medium?: string;
	label: string;
}

/** Someone who can be chosen, under one name. A person met under a name and a cover name is two choices until the player has joined them. */
export interface Maker {
	author: string;
	label: string;
	/** The handwriting the player has seen under this name. */
	hands: Way[];
}

export const FORM_LABELS: Record<DocumentForm, string> = { hand: 'By hand', typed: 'Typed', print: 'Printed' };

const readDocuments = (save: Save): CaseDocument[] => save.read.flatMap((id) => DOCUMENT_BY_ID[id] ?? []);

const makerIdOf = (register: Register, document: CaseDocument): string => makerOf(register, document) ?? authorshipOf(register, document.id)?.body ?? '';

const makerHandOf = (register: Register, document: CaseDocument): 'maker' | 'body' => (makerOf(register, document) ? 'maker' : 'body');

/** Whether a hand is known only by a cover name or initials. */
function isAlias(author: Author, label: string, tokens: PlayerTokens): boolean {
	const aliases = (author.aliases ?? []).map((alias) => slipLabel(alias, tokens));
	return label.split(' / ').every((part) => aliases.includes(part));
}

/** The handwriting of a document, if it is in this author's hand. */
function handOf(register: Register, document: CaseDocument): Way | undefined {
	if (document.form !== 'hand') return undefined;
	const entry = producerOf(register, document)?.entry;
	return entry && 'instrument' in entry ? { form: 'hand', face: entry.face, medium: mediumOfWriting(entry), label: describeWriting(entry) } : undefined;
}

/** The handwriting of someone's notes on another's document: their own hand, as the sheet would draw it if they wrote a whole one. */
function handOfNotes(author: Author): Way | undefined {
	const notes = author.handAnnotated;
	if (!notes?.lettering) return undefined;
	const whole = author.handWritten?.find((writing) => writing.instrument === notes.instrument && writing.colour === notes.colour);
	return { form: 'hand', face: whole?.face ?? notes.lettering, medium: mediumOfWriting(whole ?? notes), label: describeWriting(notes) };
}

/** Anyone can write by hand, whether or not the player has seen them do it. Which hand it is is settled when the correction is applied. */
export const UNSEEN_HANDS: Way[] = [
	{ form: 'hand', face: 'unseen', label: 'ink, a hand you have not seen' },
	{ form: 'hand', face: 'unseen', medium: 'pencil', label: 'pencil, a hand you have not seen' }
];

function addHand(maker: Maker, hand: Way | undefined): void {
	if (hand && !maker.hands.some((known) => sameWay(known, hand))) maker.hands.push(hand);
}

export const sameWay = (a: Pick<Way, 'form' | 'face' | 'medium'>, b: Pick<Way, 'form' | 'face' | 'medium'>): boolean => a.form === b.form && a.face === b.face && a.medium === b.medium;

/** A label as it is sorted: by the word that matters. */
const sortable = (label: string): string => label.replace(/^(the|a|an) /i, '');

/** Who a hand of a document can be, the maker of its marks unless another is named: whoever it is now first, then everyone else the player can name, in order of name. */
export function makersKnown(save: Save, tokens: PlayerTokens, register: Register, document: CaseDocument, hand: Hand = makerHandOf(register, document)): Maker[] {
	const known = new Map<string, Maker>();
	const keyOf = (id: string, label: string): string => `${id}:${isAlias(register.authors[id], label, tokens) ? label : 'named'}`;
	for (const read of readDocuments(save)) {
		for (const hand of handsOfDocument(register, read)) {
			const id = authorOfHand(register, read, hand);
			if (!id || !register.authors[id] || hand === 'paper') continue;
			const label = handName(save, tokens, register.authors[id], hand, read.body);
			if (label === UNKNOWN_HAND) continue;
			const key = keyOf(id, label);
			const maker = known.get(key) ?? { author: id, label, hands: [] };
			// One document may give more of a name than another.
			if (label.length > maker.label.length) maker.label = label;
			if (hand === makerHandOf(register, read)) addHand(maker, handOf(register, read));
			if (hand.startsWith('added:')) addHand(maker, handOfNotes(register.authors[id]));
			known.set(key, maker);
		}
	}
	const id = authorOfHand(register, document, hand) ?? makerIdOf(register, document);
	const label = handName(save, tokens, register.authors[id], hand, document.body);
	const named = label === UNKNOWN_HAND ? undefined : known.get(keyOf(id, label));
	const current = named ?? { author: id, label, hands: [] };
	if (hand === makerHandOf(register, document)) addHand(current, handOf(register, document));
	if (hand.startsWith('added:')) addHand(current, handOfNotes(register.authors[id]));
	const others = [...known.values()].filter((maker) => maker !== current).sort((a, b) => sortable(a.label).localeCompare(sortable(b.label), 'en-GB'));
	return [current, ...others];
}

/** The hands, machines and presses to choose from for this maker, in one form: their own handwriting, or any machine or press met. */
export function waysKnown(save: Save, register: Register, maker: Maker, document: CaseDocument, form: DocumentForm): Way[] {
	if (form === 'hand') return [...maker.hands, ...UNSEEN_HANDS];
	const met = new Set([...readDocuments(save), document].map((read) => read.face));
	return Object.entries(register.means)
		.filter(([face, means]) => means.form === form && (met.has(face) || (!!means.describedIn && save.read.includes(means.describedIn))))
		.map(([face, means]) => ({ form, face, label: means.seen.replace(/^(typed|printed)(, | )/, '') }));
}

/** The forms that this maker has something to make a document in. */
export function formsKnown(save: Save, register: Register, maker: Maker, document: CaseDocument): DocumentForm[] {
	return (Object.keys(FORM_LABELS) as DocumentForm[]).filter((form) => waysKnown(save, register, maker, document, form).length > 0);
}

/** Where in the lists a description stands, or how the document is made now if there is none or it is no longer in them. */
export function choiceOf(save: Save, tokens: PlayerTokens, register: Register, document: CaseDocument, described?: string, hand: Hand = makerHandOf(register, document)): { makerAt: number; form: DocumentForm; wayAt: number } {
	const makers = makersKnown(save, tokens, register, document, hand);
	for (const [makerAt, maker] of described ? makers.entries() : []) {
		for (const form of formsKnown(save, register, maker, document)) {
			const wayAt = waysKnown(save, register, maker, document, form).findIndex((way) => describeMaking(maker, way) === described);
			if (wayAt >= 0) return { makerAt, form, wayAt };
		}
	}
	if (hand.startsWith('added:')) {
		const added = register.authors[makers[0].author]?.handAnnotated;
		// What was added in type is in the fount it was set in: its own, or the sheet's.
		const fount = added?.instrument === 'press' ? (added.fount ?? document.face) : undefined;
		if (fount) return { makerAt: 0, form: 'print', wayAt: Math.max(0, waysKnown(save, register, makers[0], document, 'print').findIndex((way) => way.face === fount)) };
		const notes = handOfNotes(register.authors[makers[0].author]);
		const wayAt = notes ? makers[0].hands.findIndex((way) => sameWay(way, notes)) : 0;
		return { makerAt: 0, form: 'hand', wayAt: Math.max(0, wayAt) };
	}
	const wayAt = waysKnown(save, register, makers[0], document, document.form).findIndex((way) => sameWay(way, document));
	return { makerAt: 0, form: document.form, wayAt: Math.max(0, wayAt) };
}

export const makingOf = (maker: Maker, way: Way): Making => ({ author: maker.author, form: way.form, face: way.face, ...(way.medium ? { medium: way.medium } : {}) });

/** What was chosen, in the words the lists showed. */
export const describeMaking = (maker: Maker, way: Way): string => `${maker.label}: ${FORM_LABELS[way.form].toLowerCase()}, ${way.label}`;
