import type { Annotating } from '../case/content/annotators';
import type { DocumentForm } from '../case/types';
import { addedLine, whose } from '#lib/game/markup.ts';

export type { Annotating };

/**
 * The hands on a document: who wrote its text (the author, who defines the paper); who made the marks of the sheet
 * when that is someone else (a copyist who typed it, a printer who set it); where the original paper came from
 * when that is someone else (the Stores that issued a requisition form, the mill that makes a laid paper); and every
 * note, signature and correction added afterwards. The private register of authors (`docs/SPOILERS-authors.ts`)
 * holds the answers; this reads it. The writing review shows them beside a document so that nobody has to keep the
 * stationery in their head, and `authors.test.ts` holds the register to the documents.
 *
 * An author is a nested object, one entry for each way they make a mark on a sheet. What a medium says it `seen` is
 * only ever what the player can see on the sheet. A machine's number, a printer's name or the source of a stock is
 * something the player works out: it goes in `private`, or is shown only once the player could know it.
 */
export type Hand = 'body' | 'maker' | 'paper' | `added:${number}`;

/** What a hand is called in the review. An annotator goes by the number that a mark gives them. */
export function handLabel(hand: Hand): string {
	if (hand === 'body') return 'Author';
	if (hand === 'maker') return 'Made by';
	if (hand === 'paper') return 'Paper';
	return `Annotator ${numberOf(hand)}`;
}

/** Which annotator a hand is, from 1, or nothing if it is not one. */
export const numberOf = (hand: Hand): number | undefined => (hand.startsWith('added:') ? Number(hand.slice('added:'.length)) : undefined);

/** Who each hand of a document is. A `maker` is an author's id. A `paper` is an author's id, optionally with the stock after a colon (`department-stationery:issue`). */
export type Authorship = Partial<Record<'body' | 'maker' | 'paper', string>>;

/** One machine or press. It stands apart from whoever uses it. */
export interface Means {
	form: 'typed' | 'print';
	/** What the player can see of it on the sheet. Never a machine's number, a printer's name or the source of a stock. */
	seen: string;
	/** A document that describes what it leaves on a sheet. Reading that is as good as meeting a sheet made on it. */
	describedIn?: string;
	/** What only the designer knows: a machine's number and holder, whose press it is. Never shown. */
	private?: string;
}

/** One hand that an author writes in: the face is the game's own id for it, as a document's `face` has it. */
export interface Writing extends Annotating {
	face: string;
}

/** A paper that a source makes or issues, as a document's `stock` has it. */
export interface Stock {
	id: string;
	/** What the player can see of it. */
	seen: string;
	/** Whether the stock itself says whose it is ("Watch issue"). Where it does not, the source is a deduction. */
	named?: boolean;
	/** Documents that tell the player whose an unnamed stock is, once read. */
	revealedBy?: string[];
	private?: string;
}

export interface Author {
	/** A short name for a list, where `who` is too long. Otherwise what comes before the first comma of `who`. */
	name?: string;
	who: string;
	/** For an author who is a person: the slip of the person. Left out for an institution or a voice, which is named by what it is. */
	person?: string;
	/** The cover names, descriptions and initials by which this author's hand is known before it is known whose it is. */
	aliases?: string[];
	/** The institution an author belongs to, where one institution has several voices, so that a maker or a paper from the author's own institution is not listed as another's. */
	institution?: string;
	wit: string;
	markers: string[];
	/** The machine that is this author's own. They may use any other. */
	typed?: { own: string };
	/** The press that is this author's own. They may use any other. */
	printed?: { own: string };
	/** The hands this author writes in. */
	handWritten?: Writing[];
	/** What this author writes with when they add to a sheet: their entry in `annotators.ts`, which is what the game draws. */
	handAnnotated?: Annotating;
	/** The papers this author is the source of: forms, issue paper, a mill's stock. */
	stocks?: Stock[];
}

export interface Register {
	authors: Record<string, Author>;
	/** Every machine and press, by the `face` a document made with it has. */
	means: Record<string, Means>;
	documents: Record<string, Authorship>;
	byPrefix: Record<string, Authorship>;
}

/** The part of a document the register needs: where it is, what is written on it, what the paper is and how it was made. */
export interface HandedDocument {
	id: string;
	body: string;
	stock?: string;
	form: DocumentForm;
	face: string;
	medium?: string;
	/** Who has added to it, by their ids in `annotators.ts`. */
	annotators?: string[];
}

/** What the sheet draws a face of handwriting in. Anything not listed is in black ink. */
export const FACE_COLOURS: Record<string, Annotating['colour']> = { upright: 'violet', 'court-green': 'green' };

/** What the sheet draws a hand of handwriting in, by its face and the document's pencil. */
export function drawnColour(face: string, medium?: string): Annotating['colour'] {
	if (medium === 'pencil-hard') return 'black';
	if (medium === 'pencil-soft') return 'graphite';
	return FACE_COLOURS[face] ?? 'black';
}

/** The document `medium` that a pencil of this hardness is drawn as. Ink has none. */
export const mediumOfWriting = (writing: Annotating): string | undefined => (writing.instrument === 'pencil' && writing.hardness ? `pencil-${writing.hardness}` : undefined);

/** What a hand writes with and how, as the player would say it: "soft pencil, a scrawl". */
export function describeWriting(writing: Annotating): string {
	if (writing.instrument === 'press') return 'printed';
	const plain = (writing.instrument === 'ink' && writing.colour === 'black') || (writing.instrument === 'pencil' && writing.colour === 'graphite');
	const instrument = [writing.hardness, plain ? undefined : writing.colour, writing.instrument].filter(Boolean).join(' ');
	return writing.manner ? `${instrument}, ${writing.manner}` : instrument;
}

/** Who wrote each hand of a document: its own entry, or the entry for the run of documents its id belongs to. */
export function authorshipOf(register: Register, documentId: string): Authorship | undefined {
	return register.documents[documentId] ?? Object.entries(register.byPrefix).find(([prefix]) => documentId.startsWith(prefix))?.[1];
}

/** Whether two authors are one body, or two voices of one institution: not worth listing as another hand. */
function sameBody(register: Register, a: string | undefined, b: string | undefined): boolean {
	if (!a || !b) return false;
	if (a === b) return true;
	const institution = register.authors[a]?.institution;
	return !!institution && institution === register.authors[b]?.institution;
}

/** Who made the marks of the sheet, where it is someone else than the author: a copyist, a printer. */
export function makerOf(register: Register, document: HandedDocument): string | undefined {
	const entry = authorshipOf(register, document.id);
	return entry?.maker && !sameBody(register, entry.maker, entry.body) ? entry.maker : undefined;
}

export interface PaperSource {
	/** The author who is the source of the paper. */
	author: string;
	/** The stock, where the source lists it. */
	stock?: Stock;
}

/**
 * Where the original paper came from. A document's own entry says so, with the stock after a colon where it has
 * none of its own. Otherwise it is the source that lists its stock: the author's own paper where they list it, the
 * only source that lists it, and no one where that is not settled.
 */
export function paperSourceOf(register: Register, document: HandedDocument): PaperSource | undefined {
	const entry = authorshipOf(register, document.id);
	const [named, override] = (entry?.paper ?? '').split(':');
	const stockId = override || document.stock;
	let author = named || undefined;
	if (!author && stockId) {
		const sources = Object.keys(register.authors).filter((id) => register.authors[id].stocks?.some((stock) => stock.id === stockId));
		author = sources.length === 1 ? sources[0] : entry?.body && sources.includes(entry.body) ? entry.body : undefined;
	}
	if (!author) return undefined;
	return { author, stock: stockId ? register.authors[author]?.stocks?.find((stock) => stock.id === stockId) : undefined };
}

/** The paper's source where it is someone else than the author, or the author's own institution, who supplied it as a matter of course. */
export function paperOf(register: Register, document: HandedDocument): PaperSource | undefined {
	const source = paperSourceOf(register, document);
	return source && !sameBody(register, source.author, authorshipOf(register, document.id)?.body) ? source : undefined;
}

/** Who made the marks of the sheet itself (typed it, printed it, wrote it out), and what they look like. */
export interface Produced {
	author: string;
	seen: string;
	/** The entry this came from: used to see that each hand is used by some document. */
	entry: Means | Writing;
}

/**
 * Who made the marks of the sheet, and with what. A machine or a press can be anyone's, so whoever made the marks used
 * the one the document names. Handwriting can only be the writer's own.
 */
export function producerOf(register: Register, document: HandedDocument): Produced | undefined {
	const author = makerOf(register, document) ?? authorshipOf(register, document.id)?.body;
	if (!author) return undefined;
	if (document.form === 'hand') {
		const entry = register.authors[author]?.handWritten?.find((writing) => writing.face === document.face && mediumOfWriting(writing) === document.medium);
		return entry && { author, seen: describeWriting(entry), entry };
	}
	const entry = register.means[document.face];
	return entry?.form === document.form ? { author, seen: entry.seen, entry } : undefined;
}

/** Which annotators a document's markup shows, by number. */
export function annotatorsIn(body: string): number[] {
	const numbers = new Set<number>();
	for (const line of body.split('\n')) {
		const added = addedLine(line.trim());
		if (added) numbers.add(added.by);
	}
	for (const match of body.matchAll(/\{\{(?:\+~?([^}]*)|([^=}]*)=>[^}]*)\}\}/g)) numbers.add(whose(match[1] ?? match[2]).by);
	return [...numbers].sort((a, b) => a - b);
}

/** Every hand on a document, the maker of its marks and the source of its paper included where they are someone else. */
export function handsOfDocument(register: Register, document: HandedDocument): Hand[] {
	return [
		'body',
		...(makerOf(register, document) ? (['maker'] as const) : []),
		...(paperOf(register, document) ? (['paper'] as const) : []),
		...annotatorsIn(document.body).map((number) => `added:${number}` as const)
	];
}

/** Who wrote, made or supplied a hand of a document. */
export function authorOfHand(register: Register, document: HandedDocument, hand: Hand): string | undefined {
	if (hand === 'maker') return makerOf(register, document);
	if (hand === 'paper') return paperOf(register, document)?.author;
	const number = numberOf(hand);
	return number === undefined ? authorshipOf(register, document.id)?.body : document.annotators?.[number - 1];
}

export interface HandCredit {
	hand: Hand;
	/** The author's id in the register. */
	author: string;
	who: string;
	/** The author as a list names them. */
	name: string;
	/** What the player can see of what they made their mark with, or of the paper. */
	material: string;
	/** For the paper: whether the stock itself says whose it is, and the documents that say so where it does not. The page names the source only once the player could know it. */
	named?: boolean;
	revealedBy?: string[];
}

/**
 * What a hand made its mark with, as the player can see it. The author's own medium where they made the sheet's
 * marks themselves, and none where someone else did. A maker shows what they made the marks with, an annotator what
 * they write with, and the source of the paper the paper.
 */
function materialOf(register: Register, document: HandedDocument, hand: Hand, author: Author): string {
	if (hand === 'paper') return paperOf(register, document)?.stock?.seen ?? '';
	if (hand === 'body' || hand === 'maker') {
		const producer = producerOf(register, document);
		return producer && producer.author === authorOfHand(register, document, hand) ? producer.seen : '';
	}
	const notes = author.handAnnotated;
	if (!notes) return '';
	// What is added in type is seen as the fount it is set in: its own, or the sheet's.
	return (notes.instrument === 'press' && register.means[notes.fount ?? document.face]?.seen) || describeWriting(notes);
}

/** Each hand on a document with its author and what the author wrote, made or supplied it with. A hand the register does not know is left out. */
export function creditsFor(register: Register, document: HandedDocument): HandCredit[] {
	return handsOfDocument(register, document).flatMap((hand) => {
		const id = authorOfHand(register, document, hand);
		const author = id ? register.authors[id] : undefined;
		if (!id || !author) return [];
		const stock = hand === 'paper' ? paperOf(register, document)?.stock : undefined;
		return [
			{
				hand,
				author: id,
				who: author.who,
				name: author.name ?? shortName(author.who),
				material: materialOf(register, document, hand, author),
				...(stock ? { named: stock.named, revealedBy: stock.revealedBy } : {})
			}
		];
	});
}

/** The author's name as it is shortened for a list: what comes before the first comma. */
export const shortName = (who: string): string => who.split(',')[0];
