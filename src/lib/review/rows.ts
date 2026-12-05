import type { CaseDocument, DocumentForm } from '#lib/case/types.ts';
import type { Save } from '#lib/game/logic.ts';
import type { PlayerTokens } from '#lib/game/markup.ts';
import { UNKNOWN_HAND } from './hand-names';
import { handLabel, handsOfDocument, makerOf, numberOf, type Hand, type Register } from './hands';
import { choiceOf, describeMaking, FORM_LABELS, formsKnown, makersKnown, waysKnown, type Maker, type Way } from './making';

/**
 * The rows of lists that say who made a document: one for whoever made its marks, one for its author where that is
 * someone else, one for each annotator, and a blank one for adding another. A row holds places in lists and words,
 * and never an id, so nothing on the page or in the saved file gives an author away.
 */
export interface Row {
	hand: Hand;
	/** Whether the row is for someone the document does not have yet. */
	added: boolean;
	/** The author of a sheet that someone else made: who, and nothing of how. */
	whoOnly: boolean;
	/** A place in the list of people, or `NO_ONE` or `SOMEONE_NEW`. */
	who: number;
	/** The name of someone new. */
	name: string;
	form: DocumentForm;
	wayAt: number;
	/** A saved choice that the lists no longer hold in the same words. It stands until another is chosen. */
	kept?: string;
}

export const NO_ONE = -1;
export const SOMEONE_NEW = -2;

export interface Known {
	save: Save;
	tokens: PlayerTokens;
	register: Register;
	document: CaseDocument;
}

/** Whoever made the marks of the sheet comes first: their row is saved as `made`. */
export const isMade = (known: Known, row: Row): boolean => !row.added && row.hand === (makerOf(known.register, known.document) ? 'maker' : 'body');

/** The lists of people already drawn up, since each takes a reading of every document. */
const drawnUp = new WeakMap<Known, Map<string, Maker[]>>();

/** The people to choose from in a row. */
export function peopleFor(known: Known, row: Row): Maker[] {
	const { save, tokens, register, document } = known;
	const lists = drawnUp.get(known) ?? new Map<string, Maker[]>();
	drawnUp.set(known, lists);
	const key = row.added ? 'added' : row.hand;
	let people = lists.get(key);
	if (!people) {
		people = makersKnown(save, tokens, register, document, row.added ? undefined : row.hand);
		if (row.added) people = people.filter(({ label }) => label !== UNKNOWN_HAND);
		lists.set(key, people);
	}
	return people;
}

/** Who is chosen in a row. */
export function makerIn(known: Known, row: Row): Maker | undefined {
	if (row.who === SOMEONE_NEW) return { author: '', label: row.name.trim() || 'Someone new', hands: [] };
	return peopleFor(known, row)[row.who];
}

export function formsIn(known: Known, row: Row): DocumentForm[] {
	const maker = makerIn(known, row);
	return maker ? formsKnown(known.save, known.register, maker, known.document) : [];
}

export function waysIn(known: Known, row: Row): Way[] {
	const maker = makerIn(known, row);
	return maker ? waysKnown(known.save, known.register, maker, known.document, row.form) : [];
}

/** What a row says, in the words its lists show. Nothing for a blank row. */
export function describeRow(known: Known, row: Row): string | undefined {
	if (row.kept) return row.kept;
	const maker = makerIn(known, row);
	if (!maker) return undefined;
	if (row.whoOnly) return maker.label;
	const way = waysIn(known, row)[row.wayAt];
	return way && describeMaking(maker, way);
}

const blankRow = (number: number): Row => ({ hand: `added:${number}`, added: true, whoOnly: false, who: NO_ONE, name: '', form: 'hand', wayAt: 0 });

/** A row as the document is now. */
function rowNow(known: Known, hand: Hand): Row {
	const { save, tokens, register, document } = known;
	const whoOnly = hand === 'body' && !!makerOf(register, document);
	const { makerAt, form, wayAt } = choiceOf(save, tokens, register, document, undefined, hand);
	return { hand, added: false, whoOnly, who: makerAt, name: '', form, wayAt };
}

/** A row set to a saved description. */
function rowFrom(known: Known, row: Row, described: string): Row {
	const candidates: Row[] = peopleFor(known, row).map((_, who) => ({ ...row, who }));
	const name = row.whoOnly ? described : /^(.*): (?:by hand|typed|printed), /.exec(described)?.[1];
	if (name) candidates.push({ ...row, who: SOMEONE_NEW, name });
	for (const candidate of candidates) {
		// Reading every way of everyone is slow, and a description begins with the name.
		const label = makerIn(known, candidate)?.label;
		if (!label || !described.startsWith(label)) continue;
		if (row.whoOnly) {
			if (describeRow(known, candidate) === described) return candidate;
			continue;
		}
		for (const form of Object.keys(FORM_LABELS) as DocumentForm[]) {
			const ways = waysIn(known, { ...candidate, form });
			for (const wayAt of ways.keys()) {
				const found = { ...candidate, form, wayAt };
				if (describeRow(known, found) === described) return found;
			}
		}
	}
	return { ...row, kept: described };
}

/** The rows for a document, with what was saved put back, and a blank row at the end. */
export function rowsFor(known: Known, made?: string, hands: Record<string, string> = {}): Row[] {
	const present = handsOfDocument(known.register, known.document).filter((hand) => hand !== 'paper');
	const rows = present
		.map((hand) => rowNow(known, hand))
		.map((row) => {
			const described = isMade(known, row) ? made : hands[handLabel(row.hand)];
			return described ? rowFrom(known, row, described) : row;
		});
	for (let described: string | undefined; (described = hands[handLabel(nextHand(rows))]); ) rows.push(rowFrom(known, blankRow(numberOf(nextHand(rows))!), described));
	return withBlank(rows);
}

const nextHand = (rows: Row[]): Hand => `added:${Math.max(0, ...rows.map(({ hand }) => numberOf(hand) ?? 0)) + 1}`;

/** The rows with exactly one blank one, at the end. An added row set back to no one goes, and those after it are numbered again. */
export function withBlank(rows: Row[]): Row[] {
	const tidy: Row[] = rows.filter((row) => !row.added);
	for (const row of rows) if (row.added && (row.who !== NO_ONE || row.kept)) tidy.push({ ...row, hand: nextHand(tidy) });
	return [...tidy, blankRow(numberOf(nextHand(tidy))!)];
}

/** What has been changed, as it is saved: the maker's row, and every other by the label of its hand. */
export function changesIn(known: Known, rows: Row[]): { made?: string; hands?: Record<string, string> } {
	const hands: Record<string, string> = {};
	let made: string | undefined;
	for (const row of rows) {
		const described = describeRow(known, row);
		if (!described || (!row.added && described === describeRow(known, rowNow(known, row.hand)))) continue;
		if (isMade(known, row)) made = described;
		else hands[handLabel(row.hand)] = described;
	}
	return { ...(made ? { made } : {}), ...(Object.keys(hands).length > 0 ? { hands } : {}) };
}
