import {
	DOCUMENTS,
	DOCUMENT_BY_ID,
	IDENTITIES,
	nameLevel,
	type NameLevel,
	LEDGER_CELLS,
	LEDGER_COUNTERSIGN,
	LEDGER_ROWS,
	LEDGER_SECTION,
	LIKENESS_BY_ID,
	PERSON_BY_ID,
	REFERENCE_MATERIALS,
	RELATIONS,
	RETURNS,
	SECTIONS,
	SECTION_BY_ID,
	SLIP_BY_ID,
	STRING_TYPES,
	SIDE_COUNTERSIGN,
	SIDE_IDENTITIES,
	SIDE_RETURN,
	SIDE_RETURNS,
	UI_TEXT,
	WITHHELD_PERSON
} from '#lib/case/content/index.ts';
import { OLD_STRIP_DAYS, REPUBLICAN_DAYS, TRUE_OFFSET, republicanIndex, sameDate, weekdayOf } from '#lib/case/calendar.ts';
import type { Blank, CaseDocument, RecordClass, RepublicanDate, Section, SlipKind, StringType } from '#lib/case/types.ts';
import { marksIn, slipLabel, type Gender, type PlayerTokens } from './markup';

export interface Card {
	id: string;
	likenesses: string[];
	name?: string;
	post?: string;
	/** Where the person is to be found. */
	place?: string;
	locked: boolean;
	x: number;
	y: number;
}

export interface BoardString {
	id: string;
	from: string;
	to: string;
	type: StringType;
	locked: boolean;
}

export interface Note {
	id: string;
	documentId?: string;
	text: string;
}

export type BlankValue = string | RepublicanDate;

export type Strip = 'dayName' | 'republican' | 'old' | 'weekday';

/**
 * The four strips of the concordance rule, each slid on its own. The two date
 * strips hold a day of their year. The two name strips are endless loops and
 * hold a position along a long run of repeated names.
 */
export type Rule = Record<Strip, number>;

/** One reading of the rule, as written into the almanac. Names are counted from Lampday and from Monday. */
export interface AlmanacEntry {
	old?: number;
	dayName?: number;
	weekday?: number;
	/** The Church's day, as days from Easter Day on the Kalendar as it was then set. Only ever the clerk's pencil: the Registrar confirms no such thing. */
	church?: number;
}

/** The three things a square of the almanac can record. A pencilled square may hold any of them and leave the rest unsaid. */
export type AlmanacPart = keyof AlmanacEntry;
export const ALMANAC_PARTS: AlmanacPart[] = ['dayName', 'old', 'weekday'];
/** The parts a square can take once the Kalendar is to hand. */
export const KALENDAR_PARTS: AlmanacPart[] = [...ALMANAC_PARTS, 'church'];

/** The document that brings the Kalendar with it. */
export const KALENDAR_DOCUMENT = 'kalendar';
/** How far the Kalendar's tape will slide: Easter Day anywhere from the 1st of March to the 31st of May. */
export const KALENDAR_BOUNDS = { first: 59, last: 150 };

/** A card lying on the Registry counter: the word it was found under and the paper it stands for. */
export interface IndexCard {
	term: string;
	document: string;
}

export interface Save {
	version: 2;
	started: boolean;
	clerk: { given: string; gender: Gender };
	pulled: string[];
	read: string[];
	slips: string[];
	/** How much of each person's name the clerk has seen: surname, initial or given name. */
	names: Record<string, NameLevel>;
	report: Record<string, BlankValue>;
	/** Blanks the Registrar has ticked: they are right and no longer change. */
	ticked: string[];
	countersigned: string[];
	returns: Record<string, string>;
	ledger: Record<string, string>;
	ledgerRows: string[];
	ledgerSigned: boolean;
	cards: Card[];
	strings: BoardString[];
	lexicon: Record<string, string>;
	/**
	 * The clerk's own identifications: a cover name, description or set of
	 * initials, and the slip the clerk takes it to be the same as.
	 */
	links: Record<string, string>;
	/** Cover names and the like that the Registrar has reconciled from the notebook: side identities, asked for by no Finding. */
	reconciled: string[];
	notes: Note[];
	hints: Record<string, number>;
	/** Every hint given, in the order it was asked for, as "topic#step". Mr Tibbs's manner at the time decides its wording. */
	hintOrder: string[];
	/** Everything that has happened, newest first. */
	log: { id: number; text: string }[];
	/** Heads looked up in the card index, newest first. */
	searches: { term: string; found: number }[];
	/** Cards the index has turned up and the clerk has not yet taken, oldest first. */
	indexCards: IndexCard[];
	/** Surfaces and explanations the player has already been shown. */
	seen: string[];
	/** `plain` is for the document on the Desk; `plainPinned` for the one pinned beside it to compare. */
	settings: { sound: boolean; plain: boolean; plainPinned: boolean; tips: boolean };
	/** The concordance rule: what stands under the hairline on each of its four strips. */
	rule: Rule;
	/** The clerk's pencilled almanac, by Republican day of the year. */
	almanac: Record<number, AlmanacEntry>;
	/** The Kalendar: where on the old strip the clerk has set Easter Day. */
	kalendar: number;
	ended: boolean;
	counter: number;
}

export function newSave(): Save {
	return {
		version: 2,
		started: false,
		clerk: { given: '', gender: 'neither' },
		pulled: [],
		read: [],
		slips: [],
		names: {},
		report: {},
		ticked: [],
		countersigned: [],
		returns: {},
		ledger: {},
		ledgerRows: [],
		ledgerSigned: false,
		cards: [],
		strings: [],
		lexicon: {},
		links: {},
		reconciled: [],
		notes: [],
		hints: {},
		hintOrder: [],
		log: [],
		searches: [],
		indexCards: [],
		seen: [],
		settings: { sound: false, plain: false, plainPinned: false, tips: true },
		rule: { dayName: LOOP_MIDDLE, republican: 240, old: 240, weekday: LOOP_MIDDLE },
		almanac: {},
		kalendar: KALENDAR_BOUNDS.first,
		ended: false,
		counter: 0
	};
}

function nextId(save: Save, prefix: string): string {
	save.counter += 1;
	return `${prefix}-${save.counter}`;
}

/** Writes a line in the day's log. */
export function record(save: Save, text: string): void {
	save.counter += 1;
	save.log.unshift({ id: save.counter, text });
	if (save.log.length > 200) save.log.length = 200;
}

const CARD_PITCH_X = 232;
const CARD_PITCH_Y = 400;

/** Puts a paper on the desk, with anything pinned behind it. Its faces are not pinned up until it is read. */
export function pullDocument(save: Save, documentId: string): string[] {
	const added: string[] = [];
	const queue = [documentId];
	while (queue.length > 0) {
		const id = queue.shift() as string;
		const document = DOCUMENT_BY_ID[id];
		if (!document || save.pulled.includes(id)) continue;
		save.pulled.push(id);
		added.push(id);
		for (const other of DOCUMENTS) {
			if (other.source.type === 'attachment' && other.source.parent === id) queue.push(other.id);
		}
	}
	return added;
}

/** Marks a paper on the desk as read. */
export function readDocument(save: Save, documentId: string): void {
	if (save.pulled.includes(documentId) && !save.read.includes(documentId)) save.read.push(documentId);
}

/** Whether a face has been marked, and so has a card on the board. */
export function isPinned(save: Save, likenessId: string): boolean {
	return save.cards.some((card) => card.likenesses.includes(likenessId));
}

/**
 * Marks a face in a paper, as a term is marked: it is pinned to the board as
 * a card. Only faces in papers on the desk can be marked.
 */
export function pinLikeness(save: Save, likenessId: string): boolean {
	const onDesk = save.pulled.some((id) => DOCUMENT_BY_ID[id].likenesses?.includes(likenessId));
	if (!onDesk || !LIKENESS_BY_ID[likenessId] || isPinned(save, likenessId)) return false;
	const index = save.cards.length;
	save.cards.push({
		id: nextId(save, 'card'),
		likenesses: [likenessId],
		locked: false,
		x: 12 + (index % 3) * CARD_PITCH_X,
		y: 12 + Math.floor(index / 3) * CARD_PITCH_Y
	});
	return true;
}

interface Cell {
	column: number;
	row: number;
}

/** How much string a layout uses, and how badly: length across the board, plus a charge for every card a string runs over. */
function stringCost(save: Save, cells: Map<string, Cell>, rowPitch: number): number {
	const taken = new Set([...cells.values()].map((cell) => `${cell.column},${cell.row}`));
	let cost = 0;
	for (const string of save.strings) {
		const from = cells.get(string.from);
		const to = cells.get(string.to);
		if (!from || !to) continue;
		const across = to.column - from.column;
		const down = to.row - from.row;
		cost += Math.hypot(across * CARD_PITCH_X, down * rowPitch);
		// A string between cells in line with one another passes over whatever lies between them.
		const steps = gcd(Math.abs(across), Math.abs(down));
		for (let step = 1; step < steps; step += 1) {
			if (taken.has(`${from.column + (across / steps) * step},${from.row + (down / steps) * step}`)) cost += CARD_PITCH_X * 3;
		}
	}
	return cost;
}

function gcd(a: number, b: number): number {
	return b === 0 ? a : gcd(b, a % b);
}

/**
 * Lays the cards out again in rows without overlap. With no strings tied,
 * established cards come first. With strings, cards are moved between places
 * in the rows until the string between them is as short as it will go and
 * runs over as few other cards as possible, so tied cards end up together.
 */
export function tidyBoard(save: Save, columns: number): void {
	const rowPitch = CARD_PITCH_Y + (save.cards.some((card) => card.likenesses.length > 1) ? 60 : 0);
	const ordered = [...save.cards].sort((a, b) => Number(b.locked) - Number(a.locked));
	const cells = new Map<string, Cell>(ordered.map((card, index) => [card.id, { column: index % columns, row: Math.floor(index / columns) }]));

	if (save.strings.length > 0 && ordered.length > 1) {
		// One spare row, so that a group of tied cards has somewhere to gather.
		const rows = Math.ceil(ordered.length / columns) + 1;
		const places: Cell[] = Array.from({ length: rows * columns }, (_, index) => ({ column: index % columns, row: Math.floor(index / columns) }));
		const sitter = (place: Cell): string | undefined => ordered.find((card) => cells.get(card.id)!.column === place.column && cells.get(card.id)!.row === place.row)?.id;
		let cost = stringCost(save, cells, rowPitch);
		for (let pass = 0; pass < 40; pass += 1) {
			let improved = false;
			for (const card of ordered) {
				for (const place of places) {
					const home = cells.get(card.id)!;
					if (home.column === place.column && home.row === place.row) continue;
					const other = sitter(place);
					cells.set(card.id, place);
					if (other) cells.set(other, home);
					const next = stringCost(save, cells, rowPitch);
					if (next < cost - 0.5) {
						cost = next;
						improved = true;
					} else {
						cells.set(card.id, home);
						if (other) cells.set(other, place);
					}
				}
			}
			if (!improved) break;
		}
		// Close up any row left empty.
		const used = [...new Set([...cells.values()].map((cell) => cell.row))].sort((a, b) => a - b);
		for (const [id, cell] of cells) cells.set(id, { column: cell.column, row: used.indexOf(cell.row) });
	}

	for (const card of save.cards) {
		const cell = cells.get(card.id)!;
		card.x = 12 + cell.column * CARD_PITCH_X;
		card.y = 12 + cell.row * rowPitch;
	}
}

/** Whether a paper is sent down in a numbered box: a boxed paper, or one held back from the card index until the box goes. */
function inBox(document: CaseDocument, box: number): boolean {
	const source = document.source;
	return (source.type === 'box' || source.type === 'index') && source.box === box;
}

/** Sends down every paper of a numbered box. A card already on the counter for one of them goes with it. */
export function releaseBox(save: Save, box: number): string[] {
	const sent = DOCUMENTS.filter((document) => inBox(document, box)).flatMap((document) => pullDocument(save, document.id));
	save.indexCards = save.indexCards.filter((card) => !sent.includes(card.document));
	return sent;
}

/** The classes of record the clerk is cleared to requisition, each granted by a countersigned Finding. */
export function clearedClasses(save: Save): RecordClass[] {
	return SECTIONS.filter((section) => save.countersigned.includes(section.id)).flatMap((section) => section.clears ?? []);
}

/**
 * The Registrar's notice that a countersigned Finding has returned papers from
 * the strongroom, sent only when a card for one is already on the counter: a
 * clerk who never turned the card up is told nothing of what was held back.
 */
export function releaseNotices(save: Save, sectionId: string): string[] {
	const waiting = save.indexCards.some((card) => {
		const source = DOCUMENT_BY_ID[card.document]?.source;
		return source?.type === 'index' && source.gate === sectionId && source.box === undefined;
	});
	if (!waiting) return [];
	return DOCUMENTS.filter((document) => document.source.type === 'notice' && document.source.gate === sectionId).flatMap((document) => pullDocument(save, document.id));
}

/** Begins the file: the clerk's particulars are entered and the first box is on the desk. */
export function startGame(save: Save, given: string, gender: Gender): void {
	save.clerk = { given: given.trim(), gender };
	save.started = true;
	releaseBox(save, 0);
}

/** How much of a person's name the clerk has seen so far. */
export function knownLevel(save: Save, slipId: string): NameLevel {
	return save.names[slipId] ?? 0;
}

/**
 * Files a slip for a marked term. For a person, the mention marked may show
 * more of the name than the clerk had seen, in which case the slip is brought
 * up to it. Returns true if the slip is new or now says more.
 */
export function collectSlip(save: Save, slipId: string, mention = ''): boolean {
	const slip = SLIP_BY_ID[slipId];
	if (!slip) return false;
	let changed = false;
	if (!save.slips.includes(slipId)) {
		save.slips.push(slipId);
		changed = true;
	}
	if (slip.kind === 'person') {
		const shown = nameLevel(slipId, mention);
		if (shown > knownLevel(save, slipId)) {
			save.names[slipId] = shown;
			changed = true;
		}
	}
	return changed;
}

/** Whether a mention in a paper has been marked: its slip is filed and already says as much of the name as the mention shows. */
export function isMarked(save: Save, slipId: string, mention: string): boolean {
	if (!save.slips.includes(slipId)) return false;
	return SLIP_BY_ID[slipId]?.kind !== 'person' || nameLevel(slipId, mention) <= knownLevel(save, slipId);
}

const DOCUMENT_MARKS: Record<string, { slip: string; text: string }[]> = Object.fromEntries(
	DOCUMENTS.map((document) => [document.id, marksIn(`${document.body}\n${document.particulars}`)])
);

/** Every slip a paper can yield, marked or not. */
export function slipsOfDocument(documentId: string): string[] {
	return [...new Set((DOCUMENT_MARKS[documentId] ?? []).map((mark) => mark.slip))];
}

/** Marks every term and every face in a paper at once. Returns how many slips were filed or added to, and faces pinned. */
export function markAll(save: Save, documentId: string): { slips: number; faces: number } {
	const touched = new Set<string>();
	for (const mark of DOCUMENT_MARKS[documentId] ?? []) {
		if (collectSlip(save, mark.slip, mark.text)) touched.add(mark.slip);
	}
	return {
		slips: touched.size,
		faces: (DOCUMENT_BY_ID[documentId]?.likenesses ?? []).filter((likeness) => pinLikeness(save, likeness)).length
	};
}

/** The order titles are listed in: A to Z, with numbers by their size, so that No. 9 comes before No. 11. */
export const byTitle = (a: string, b: string): number => a.localeCompare(b, 'en-GB', { numeric: true });

/** How many of a paper's terms and faces there are, and how many the clerk has marked. */
export function marksOf(save: Save, documentId: string): { marked: number; total: number } {
	const marks = DOCUMENT_MARKS[documentId] ?? [];
	const slips = slipsOfDocument(documentId);
	const faces = DOCUMENT_BY_ID[documentId]?.likenesses ?? [];
	const marked = slips.filter((slip) => marks.filter((mark) => mark.slip === slip).every((mark) => isMarked(save, slip, mark.text)));
	return { marked: marked.length + faces.filter((face) => isPinned(save, face)).length, total: slips.length + faces.length };
}

/** Papers on the desk in which a slip can be found. */
export function papersMentioning(save: Save, slipId: string): string[] {
	return save.pulled.filter((id) => slipsOfDocument(id).includes(slipId));
}

/** Lower case, without a leading article, possessives or stray punctuation, so that "The Quillet." finds "quillet". */
export function normaliseTerm(term: string): string {
	return term
		.toLowerCase()
		.replace(/[’‘]/g, "'")
		.replace(/'s\b/g, '')
		.replace(/[.,;:!?"()]/g, '')
		.replace(/-/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/^the /, '');
}

/** A head answers when it is what was asked, or stands whole inside it: "Josiah Crake" finds "crake". */
function headAnswers(query: string, head: string): boolean {
	if (query === head) return true;
	// A bare number ("No. 9") is a head only when asked for by itself: it also turns up in addresses.
	if (/^no \d+$/.test(head)) return false;
	return head.length >= 4 && ` ${query} `.includes(` ${head} `);
}

function plain(markup: string): string {
	return markup
		.replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g, '$1')
		.replace(/\{\{\+~?(?:@\d+ )?([^}]*)\}\}/g, '$1')
		.replace(/\{\{[^=}]*=>([^}]*)\}\}/g, '$1');
}

/** What the clerk can read of a document: its title, its text and its physical particulars, marks and all, unnormalised. */
export function documentText(document: CaseDocument): string {
	return `${document.title}\n${plain(document.body)}\n${plain(document.particulars)}`;
}

/** Everything the clerk has in front of them, as lower-case text. */
function readableText(save: Save): string {
	const papers = save.pulled.map((id) => documentText(DOCUMENT_BY_ID[id]));
	const heads = SECTIONS.filter((section) => issuedSections(save).includes(section.id)).map(
		(section) => section.text + (save.countersigned.includes(section.id) ? ` ${section.countersign}` : '')
	);
	return normaliseTerm([...papers, ...heads].join('\n'));
}

export interface IndexResult {
	term: string;
	found: CaseDocument[];
	withdrawn: CaseDocument[];
	/** Heads the index does hold that resemble what was asked and that the clerk has already read somewhere. */
	suggestions: string[];
	/** How many cards this search added to the counter. */
	dealt: number;
	/** How many of the cards it would have added were already lying there untaken. */
	waiting: number;
}

/** What a slip asks the card index for: a person's surname, or the thing itself. */
export function slipHead(kind: SlipKind, label: string): string {
	return kind === 'person' ? label.split(/[,(]/)[0].trim() : label;
}

/** Whether a paper in the index is still held back in the strongroom. */
export function isWithdrawn(save: Save, documentId: string): boolean {
	const source = DOCUMENT_BY_ID[documentId]?.source;
	return source?.type === 'index' && !!source.gate && !save.countersigned.includes(source.gate);
}

/**
 * The card index: every standing paper filed under a head. A card for each
 * paper found is left on the counter, where it stays until the clerk takes it.
 */
export function searchIndex(save: Save, term: string): IndexResult {
	const wanted = normaliseTerm(term);
	const result: IndexResult = { term: term.trim(), found: [], withdrawn: [], suggestions: [], dealt: 0, waiting: 0 };
	if (!wanted) return result;
	const answering = new Map<CaseDocument, string[]>();
	for (const document of DOCUMENTS) {
		if (document.source.type !== 'index') continue;
		const heads = document.source.terms.map(normaliseTerm).filter((head) => headAnswers(wanted, head));
		if (heads.length > 0) answering.set(document, heads);
	}
	// A fuller head takes precedence over a word inside it: "Machine No. 9" is not also a request for the register filed under "machine".
	const every = [...new Set([...answering.values()].flat())];
	const inside = (head: string): boolean => every.some((fuller) => fuller !== head && ` ${fuller} `.includes(` ${head} `));
	for (const [document, heads] of answering) {
		if (heads.every(inside)) continue;
		if (isWithdrawn(save, document.id)) result.withdrawn.push(document);
		else result.found.push(document);
	}
	if (result.found.length === 0 && result.withdrawn.length === 0 && wanted.length >= 3) {
		const readable = readableText(save);
		const heads = new Set<string>();
		for (const document of DOCUMENTS) {
			if (document.source.type !== 'index') continue;
			for (const candidate of document.source.terms) {
				const head = normaliseTerm(candidate);
				if (head.includes(wanted) && readable.includes(head)) heads.add(candidate);
			}
		}
		result.suggestions = [...heads].slice(0, 5);
	}
	for (const document of [...result.found, ...result.withdrawn]) {
		if (save.pulled.includes(document.id)) continue;
		if (save.indexCards.some((card) => card.document === document.id)) {
			result.waiting += 1;
			continue;
		}
		save.indexCards.push({ term: result.term, document: document.id });
		result.dealt += 1;
	}
	save.searches = [{ term: result.term, found: result.found.length + result.withdrawn.length }, ...save.searches.filter((past) => normaliseTerm(past.term) !== wanted)].slice(0, 40);
	return result;
}

/** Takes a card from the counter: its paper is sent up, with anything pinned behind it. A withdrawn card stays where it is. */
export function takeIndexCard(save: Save, documentId: string): string[] {
	if (!save.indexCards.some((card) => card.document === documentId) || isWithdrawn(save, documentId)) return [];
	save.indexCards = save.indexCards.filter((card) => card.document !== documentId);
	return pullDocument(save, documentId);
}

export type RequisitionResult =
	| { status: 'released'; document: CaseDocument; already: boolean }
	/** Nothing answers to all of it. `dead` lists the particulars that, alone, find nothing in this class. */
	| { status: 'none'; dead: (string | 'date')[] }
	| { status: 'several'; count: number }
	| { status: 'vague' }
	/** The clerk has not been cleared for this class of record. */
	| { status: 'uncleared' };

function recordsMatching(recordClass: RecordClass, keys: string[], date?: RepublicanDate): CaseDocument[] {
	return DOCUMENTS.filter((document) => {
		const source = document.source;
		if (source.type !== 'record' || source.recordClass !== recordClass) return false;
		if (date && !sameDate(date, source.date)) return false;
		return keys.every((key) => source.keys.includes(key));
	});
}

/** A requisition is honoured only for a class the clerk is cleared for, and only when the class and particulars mean one record and one only. */
export function requisition(save: Save, recordClass: RecordClass, keys: string[], date?: RepublicanDate): RequisitionResult {
	if (!clearedClasses(save).includes(recordClass)) return { status: 'uncleared' };
	if (keys.length === 0 && !date) return { status: 'vague' };
	const matches = recordsMatching(recordClass, keys, date);
	if (matches.length === 0) {
		const dead: (string | 'date')[] = keys.filter((key) => recordsMatching(recordClass, [key]).length === 0);
		if (date && recordsMatching(recordClass, [], date).length === 0) dead.push('date');
		return { status: 'none', dead };
	}
	if (matches.length > 1) return { status: 'several', count: matches.length };
	const already = save.pulled.includes(matches[0].id);
	pullDocument(save, matches[0].id);
	return { status: 'released', document: matches[0], already };
}

function blankCorrect(answer: BlankValue, value: BlankValue | undefined): boolean {
	if (value === undefined) return false;
	if (typeof answer === 'string') return value === answer;
	return typeof value !== 'string' && sameDate(answer, value);
}

export interface Sentence {
	text: string;
	blanks: Blank[];
}

/** A head, sentence by sentence. The Registrar reconciles each sentence on its own. */
export function sentencesOf(section: Section): Sentence[] {
	return section.text.split(/(?<=\.)\s+/).map((text) => ({
		text,
		blanks: section.blanks.filter((blank) => text.includes(`{${blank.id}}`))
	}));
}

/** The Registrar never settles fewer than this many gaps at once, so that no gap can be found by trying every slip. */
const LEAST_TOGETHER = 3;

/** Gathers neighbouring units until each part holds enough gaps; a short remainder joins the part before it. */
function gather<T>(units: T[], size: (unit: T) => number): T[][] {
	const parts: T[][] = [];
	let current: T[] = [];
	let count = 0;
	for (const unit of units) {
		current.push(unit);
		count += size(unit);
		if (count >= LEAST_TOGETHER) {
			parts.push(current);
			current = [];
			count = 0;
		}
	}
	if (current.length > 0) {
		if (parts.length > 0) parts[parts.length - 1].push(...current);
		else parts.push(current);
	}
	return parts;
}

/** The parts of a head that the Registrar reconciles together: whole sentences, at least three gaps to a part. */
export function partsOf(section: Section): Blank[][] {
	const withGaps = sentencesOf(section).filter((sentence) => sentence.blanks.length > 0);
	return gather(withGaps, (sentence) => sentence.blanks.length).map((part) => part.flatMap((sentence) => sentence.blanks));
}

const openCells = (row: string) => LEDGER_CELLS.filter((cell) => cell.row === row && cell.state === 'open');

/** The rows of Schedule A that are reconciled together, on the same rule. */
export function ledgerParts(): string[][] {
	return gather(LEDGER_ROWS.map((row) => row.id), (row) => openCells(row).length);
}

/**
 * Takes back the ticks of any part that a save holds only some of, where too
 * few gaps are left in it to be settled together. The parts can be cut afresh
 * between versions of the case, and a save from before then may have ticks in
 * most of a part: sending the rest up would settle fewer than three gaps. What
 * the clerk wrote in the gaps is kept, so the part can be sent up again whole.
 */
export function mendParts(save: Save): void {
	for (const section of SECTIONS) {
		if (save.countersigned.includes(section.id)) continue;
		for (const part of partsOf(section)) {
			const left = part.filter((blank) => !save.ticked.includes(blank.id)).length;
			if (left === 0 || left >= LEAST_TOGETHER) continue;
			const ids = part.map((blank) => blank.id);
			save.ticked = save.ticked.filter((id) => !ids.includes(id));
			// Her last note counted the parts that stood, and no longer holds.
			delete save.returns[section.id];
		}
	}
	if (save.ledgerSigned) return;
	for (const part of ledgerParts()) {
		const left = part.filter((row) => !save.ledgerRows.includes(row)).reduce((sum, row) => sum + openCells(row).length, 0);
		if (left === 0 || left >= LEAST_TOGETHER) continue;
		save.ledgerRows = save.ledgerRows.filter((row) => !part.includes(row));
		delete save.returns.ledger;
	}
}

/** Where the browser keeps the save in play. */
export const SAVE_KEY = 'the-department.save.v2';

/** Heads the Registrar has issued: the first, and each one after a countersigned head. */
export function issuedSections(save: Save): string[] {
	const issued: string[] = [];
	for (const section of SECTIONS) {
		issued.push(section.id);
		if (!save.countersigned.includes(section.id)) break;
		if (section.id === LEDGER_SECTION && !save.ledgerSigned) break;
	}
	return issued;
}

export function ledgerIssued(save: Save): boolean {
	return issuedSections(save).includes(LEDGER_SECTION);
}

export interface Verdict {
	outcome: 'countersigned' | 'progress' | 'returned' | 'incomplete';
	note: string;
	/** Papers newly sent down. */
	released: string[];
	/** Sentences or rows newly ticked. */
	ticked: number;
}

/**
 * Builds the Registrar's note for a partly right submission. `amiss` says
 * only that some part sent up has a mistake in it. How many mistakes is never
 * said: a note that turned on the count would turn on a single point.
 */
function partial(ticked: number, standing: number, total: number, amiss: boolean, unfilled: boolean, unit: string): Pick<Verdict, 'outcome' | 'note'> {
	const parts: string[] = [];
	if (ticked > 0) parts.push(`I have ticked ${ticked === 1 ? `one ${unit}` : `${ticked} ${unit}s`}: ${standing} of ${total} now stand.`);
	else if (standing > 0) parts.push(`Nothing new to tick: ${standing} of ${total} ${unit}s stand.`);
	if (amiss) parts.push(RETURNS.amiss);
	if (unfilled) parts.push(ticked > 0 || amiss ? RETURNS.unfilled : RETURNS.incomplete);
	const outcome = ticked > 0 ? 'progress' : amiss ? 'returned' : 'incomplete';
	return { outcome, note: parts.join(' ') || RETURNS.incomplete };
}

/**
 * Sends one head of the Finding up to the Registrar. Every part that is filled
 * and right is ticked and fixed. When all are ticked the head is countersigned.
 */
export function submitSection(save: Save, sectionId: string): Verdict {
	const section = SECTION_BY_ID[sectionId];
	if (!section || !issuedSections(save).includes(sectionId) || save.countersigned.includes(sectionId)) {
		return { outcome: 'incomplete', note: RETURNS.incomplete, released: [], ticked: 0 };
	}
	const parts = partsOf(section);
	const settled = (part: Blank[]): boolean => part.every((blank) => save.ticked.includes(blank.id));
	let ticked = 0;
	let amiss = false;
	let unfilled = false;
	for (const part of parts) {
		if (settled(part)) continue;
		if (part.some((blank) => save.report[blank.id] === undefined)) {
			unfilled = true;
			continue;
		}
		const mistakes = part.filter((blank) => !blankCorrect(blank.answer, save.report[blank.id])).length;
		if (mistakes === 0) {
			ticked += 1;
			for (const blank of part) if (!save.ticked.includes(blank.id)) save.ticked.push(blank.id);
		} else {
			amiss = true;
		}
	}
	const standing = parts.filter(settled).length;

	if (standing < parts.length) {
		const verdict = partial(ticked, standing, parts.length, amiss, unfilled, 'part');
		save.returns[sectionId] = verdict.note;
		return { ...verdict, released: [], ticked };
	}

	save.countersigned.push(sectionId);
	delete save.returns[sectionId];
	const released = [...(section.releasesBox !== undefined ? releaseBox(save, section.releasesBox) : []), ...releaseNotices(save, sectionId)];
	if (sectionId === SECTIONS[SECTIONS.length - 1].id) {
		save.ended = true;
		for (const card of save.cards) {
			if (cardSitter(card) === WITHHELD_PERSON) {
				card.name = WITHHELD_PERSON;
				card.post = PERSON_BY_ID[WITHHELD_PERSON].post;
				card.place ??= PERSON_BY_ID[WITHHELD_PERSON].places[0];
				card.locked = true;
			}
		}
	}
	return { outcome: 'countersigned', note: section.countersign, released, ticked };
}

export const ledgerKey = (row: string, hour: number): string => `${row}@${hour}`;

/** Sends Schedule A up to the Registrar, who reconciles it a few rows at a time. */
export function submitLedger(save: Save): Verdict {
	if (!ledgerIssued(save) || save.ledgerSigned) return { outcome: 'incomplete', note: RETURNS.incomplete, released: [], ticked: 0 };
	let ticked = 0;
	let amiss = false;
	let unfilled = false;
	const parts = ledgerParts();
	const settled = (part: string[]): boolean => part.every((row) => save.ledgerRows.includes(row));
	for (const part of parts) {
		if (settled(part)) continue;
		const cells = part.flatMap(openCells);
		if (cells.some((cell) => !save.ledger[ledgerKey(cell.row, cell.hour)])) {
			unfilled = true;
			continue;
		}
		const mistakes = cells.filter((cell) => save.ledger[ledgerKey(cell.row, cell.hour)] !== cell.answer).length;
		if (mistakes === 0) {
			ticked += 1;
			save.ledgerRows.push(...part);
		} else {
			amiss = true;
		}
	}
	const standing = parts.filter(settled).length;
	if (standing < parts.length) {
		const verdict = partial(ticked, standing, parts.length, amiss, unfilled, 'part');
		save.returns.ledger = verdict.note;
		return { ...verdict, released: [], ticked };
	}
	save.ledgerSigned = true;
	delete save.returns.ledger;
	return { outcome: 'countersigned', note: LEDGER_COUNTERSIGN, released: [], ticked };
}

/** The one person every likeness on the card shows, or undefined if they are of different people. */
export function cardSitter(card: Card): string | undefined {
	const sitters = new Set(card.likenesses.map((id) => LIKENESS_BY_ID[id]?.person));
	return sitters.size === 1 ? [...sitters][0] : undefined;
}

/** The person a card rightly establishes: one sitter, rightly named, with the right post and a right place. */
export function cardPerson(card: Card): string | undefined {
	const sitter = cardSitter(card);
	const person = sitter ? PERSON_BY_ID[sitter] : undefined;
	if (!sitter || !person || card.name !== sitter || card.post !== person.post) return undefined;
	if (!card.locked && !(card.place && person.places.includes(card.place))) return undefined;
	return sitter;
}

export interface BoardConfirmation {
	persons: string[];
	files: string[];
	strings: number;
	/** Cross-index sheets newly earned by confirmed strings. */
	sheets: string[];
}

/**
 * The Registry settles a card when its three gaps (name, post and place) are
 * all right, and sends up that person's file. It never says which gap of a
 * wrong card is wrong. Strings
 * between established persons are confirmed in threes on the same rule, and
 * every third string confirmed brings up a sheet from the cross-index.
 */
export function confirmBoard(save: Save): BoardConfirmation {
	const confirmation: BoardConfirmation = { persons: [], files: [], strings: 0, sheets: [] };

	// A card has three gaps: name, post and place. That is enough for the Registry to settle it on its own.
	const correct = save.cards.filter((card) => !card.locked && cardSitter(card) !== WITHHELD_PERSON && cardPerson(card) !== undefined);
	for (const card of correct) {
		const person = cardPerson(card) as string;
		const established = save.cards.find((other) => other.locked && other !== card && cardPerson(other) === person);
		if (established) {
			// The Registry notes that the two are one and the same party.
			established.likenesses.push(...card.likenesses);
			for (const string of save.strings) {
				if (string.from === card.id) string.from = established.id;
				if (string.to === card.id) string.to = established.id;
			}
			save.cards = save.cards.filter((other) => other !== card);
		} else {
			card.locked = true;
			// The personal file is headed with the full name.
			save.names[person] = 2;
			confirmation.persons.push(person);
			confirmation.files.push(...pullDocument(save, `file-${person}`));
		}
	}

	const personOf = (cardId: string): string | undefined => {
		const card = save.cards.find((candidate) => candidate.id === cardId);
		return card?.locked ? cardPerson(card) : undefined;
	};
	const relationOf = (string: BoardString): number =>
		RELATIONS.findIndex((relation) => {
			const from = personOf(string.from);
			const to = personOf(string.to);
			if (!from || !to || relation.type !== string.type) return false;
			if (relation.from === from && relation.to === to) return true;
			return STRING_TYPES[relation.type].symmetric && relation.from === to && relation.to === from;
		});

	const settled = new Set(save.strings.filter((string) => string.locked).map(relationOf));
	const fresh = new Map<number, BoardString>();
	for (const string of save.strings) {
		if (string.locked) continue;
		const relation = relationOf(string);
		if (relation >= 0 && !settled.has(relation) && !fresh.has(relation)) fresh.set(relation, string);
	}
	if (fresh.size >= 3 || (fresh.size > 0 && fresh.size + settled.size === RELATIONS.length)) {
		for (const string of fresh.values()) string.locked = true;
		confirmation.strings = fresh.size;
	}
	// Each three connexions confirmed earns a sheet from the cross-index.
	const confirmed = save.strings.filter((string) => string.locked).length;
	for (const document of DOCUMENTS) {
		if (document.source.type === 'cross' && document.source.strings <= confirmed) confirmation.sheets.push(...pullDocument(save, document.id));
	}
	return confirmation;
}

/** Joins the likenesses of one card onto another, as being one person. */
export function mergeCards(save: Save, fromId: string, intoId: string): boolean {
	const from = save.cards.find((card) => card.id === fromId);
	const into = save.cards.find((card) => card.id === intoId);
	if (!from || !into || from === into || from.locked || into.locked) return false;
	into.likenesses.push(...from.likenesses);
	into.name ??= from.name;
	into.post ??= from.post;
	into.place ??= from.place;
	// Strings tied to the card taken down are moved to the one that stays, so a blank card can later be given its face.
	for (const string of save.strings) {
		if (string.from === fromId) string.from = intoId;
		if (string.to === fromId) string.to = intoId;
	}
	save.strings = save.strings.filter(
		(string, index) => string.from !== string.to && save.strings.findIndex((other) => other.from === string.from && other.to === string.to && other.type === string.type) === index
	);
	save.cards = save.cards.filter((card) => card !== from);
	return true;
}

/**
 * Pins up a card with no face on it, for a person the papers imply and never
 * show: a parent two people share, say. The Registry never establishes one.
 */
export function addBlankCard(save: Save): string {
	const index = save.cards.length;
	let id = nextId(save, 'card');
	while (save.cards.some((card) => card.id === id)) id = nextId(save, 'card');
	save.cards.push({ id, likenesses: [], locked: false, x: 12 + (index % 3) * CARD_PITCH_X, y: 12 + Math.floor(index / 3) * CARD_PITCH_Y });
	return id;
}

/** Takes a blank card down, with any string tied to it. A card with a face stays. */
export function removeBlankCard(save: Save, cardId: string): boolean {
	const card = save.cards.find((candidate) => candidate.id === cardId);
	if (!card || card.likenesses.length > 0) return false;
	save.cards = save.cards.filter((candidate) => candidate !== card);
	save.strings = save.strings.filter((string) => string.from !== cardId && string.to !== cardId);
	return true;
}

/** Takes the last-joined likeness off a card and pins it up on its own again. */
export function splitCard(save: Save, cardId: string): boolean {
	const card = save.cards.find((candidate) => candidate.id === cardId);
	if (!card || card.locked || card.likenesses.length < 2) return false;
	const likeness = card.likenesses.pop() as string;
	save.cards.push({ id: nextId(save, 'card'), likenesses: [likeness], locked: false, x: card.x + 30, y: card.y + 30 });
	return true;
}

export function tieString(save: Save, from: string, to: string, type: StringType): boolean {
	if (from === to) return false;
	if (save.strings.some((string) => string.from === from && string.to === to && string.type === type)) return false;
	save.strings.push({ id: nextId(save, 'string'), from, to, type, locked: false });
	return true;
}

export type SlipSort = keyof typeof UI_TEXT.terms.slipSorts;

/**
 * The sort a slip is listed under where a gap offers many: by what it says and
 * how it is written, never by whether it answers anything. A house is known by
 * its label, so that a doubled house sits with the rest.
 */
export function slipSort(slipId: string, label: string): SlipSort {
	if (label.startsWith('house of ')) return 'house';
	if (slipId.startsWith('sub-')) return 'designation';
	if (slipId.startsWith('g-')) return 'given';
	if (slipId.startsWith('d-')) return 'description';
	return 'general';
}

/** Kinds of slip that a cover name or description can be said to be the same as. */
export const LINKABLE_KINDS = ['person', 'place', 'alias'];

/**
 * Says that a cover name, description or set of initials is the same as
 * another slip. It is the clerk's own reasoning and nobody checks it. A link
 * that would run in a circle is refused.
 */
export function linkSlips(save: Save, aliasId: string, targetId: string | undefined): boolean {
	if (SLIP_BY_ID[aliasId]?.kind !== 'alias') return false;
	if (targetId === undefined) {
		delete save.links[aliasId];
		return true;
	}
	if (!LINKABLE_KINDS.includes(SLIP_BY_ID[targetId]?.kind) || targetId === aliasId) return false;
	for (let at: string | undefined = targetId, steps = 0; at !== undefined && steps < 50; at = save.links[at], steps += 1) {
		if (at === aliasId) return false;
	}
	save.links[aliasId] = targetId;
	return true;
}

/** Identities the Registrar has settled, by cover name: those the Finding states and she has ticked. */
export function inkedIdentities(save: Save): Record<string, string> {
	const inked: Record<string, string> = {};
	for (const identity of IDENTITIES) {
		if (identity.blanks.every((blank) => save.ticked.includes(blank))) inked[identity.alias] = identity.is;
	}
	for (const identity of SIDE_IDENTITIES) {
		if (save.reconciled.includes(identity.alias)) inked[identity.alias] = identity.is;
	}
	return inked;
}

/** The fewest identities the Registrar will rule on at once, on the same rule as a Finding. */
export const FEWEST_IDENTITIES = 3;

/**
 * True while a Finding not yet countersigned asks for the slip this identity
 * comes to. Ruling on it from the notebook would confirm that Finding's
 * answer by a side door, so it waits for the Finding.
 */
export function heldIdentity(save: Save, identity: { is: string }): boolean {
	return SECTIONS.some((section) => !save.countersigned.includes(section.id) && section.blanks.some((blank) => blank.answer === identity.is));
}

/**
 * Sends the notebook's links up to the Registrar. She rules on every link
 * that comes, directly or through others, to a slip that is not itself an
 * alias, three or more at once, and inks them only if every one is right: any
 * mistake gets the one note, however many there are. A link whose answer a
 * Finding still open asks for is not ruled on, nor one the Finding itself
 * states. When fewer than three identities are left in all, those are ruled
 * on together. Nothing here is needed to close the file.
 */
export function submitIdentities(save: Save): Verdict {
	const sent = (alias: string): boolean => {
		const end = identify(save, alias)?.is;
		return save.slips.includes(alias) && end !== undefined && SLIP_BY_ID[end]?.kind !== 'alias';
	};
	const inked = inkedIdentities(save);
	const open = SIDE_IDENTITIES.filter((identity) => !save.reconciled.includes(identity.alias));
	const linked = open.filter((identity) => sent(identity.alias));
	const judged = linked.filter((identity) => !heldIdentity(save, identity));
	const withheld = judged.length < linked.length || IDENTITIES.some((identity) => !(identity.alias in inked) && sent(identity.alias));
	const notes: string[] = withheld ? [SIDE_RETURNS.withheld] : [];
	const done = (outcome: Verdict['outcome'], ticked: number): Verdict => {
		const note = notes.join(' ');
		save.returns[SIDE_RETURN] = note;
		return { outcome, note, released: [], ticked };
	};

	if (judged.length === 0 || judged.length < Math.min(FEWEST_IDENTITIES, open.length)) {
		if (!withheld) notes.push(RETURNS.incomplete);
		else if (judged.length > 0) notes.push(SIDE_RETURNS.few);
		return done('incomplete', 0);
	}
	if (judged.some((identity) => identify(save, identity.alias)?.is !== identity.is)) {
		notes.push(RETURNS.amiss);
		return done('returned', 0);
	}
	for (const identity of judged) save.reconciled.push(identity.alias);
	if (SIDE_IDENTITIES.every((identity) => save.reconciled.includes(identity.alias))) {
		notes.length = 0;
		notes.push(SIDE_COUNTERSIGN);
		return done('countersigned', judged.length);
	}
	notes.push(SIDE_RETURNS.reconciled);
	return done('progress', judged.length);
}

export interface Identification {
	/** The slip at the end of the chain of links. */
	is: string;
	/** True when the Registrar has settled it; false when it is only the clerk's pencil. */
	inked: boolean;
}

/** What a cover name or description is taken to be: by ink if settled, else by following the clerk's own links. */
export function identify(save: Save, aliasId: string): Identification | undefined {
	const inked = inkedIdentities(save);
	let at = aliasId;
	let allInked = true;
	for (let steps = 0; steps < 50; steps += 1) {
		const next: string | undefined = inked[at] ?? save.links[at];
		if (next === undefined) break;
		if (!(at in inked)) allInked = false;
		at = next;
	}
	return at === aliasId ? undefined : { is: at, inked: allInked };
}

/**
 * The given name the clerk has pencilled against a person: a given name found
 * loose in the papers (a slip whose id begins "g-") that the clerk has joined,
 * directly or through a chain, to that person. It may be wrong.
 */
export function pencilledGiven(save: Save, personId: string): string | undefined {
	return save.slips.find((id) => id.startsWith('g-') && identify(save, id)?.is === personId);
}

/** What a slip says in the clerk's own tray: as much of a name as they have marked, and a given name they have joined to it pencilled on, in their own hand, with a query. */
export function slipLabelFor(save: Save, tokens: PlayerTokens, slipId: string): string {
	const level = knownLevel(save, slipId);
	const base = slipLabel(slipId, tokens, level);
	if (SLIP_BY_ID[slipId]?.kind !== 'person' || level >= 2) return base;
	const given = pencilledGiven(save, slipId);
	return given ? `${slipLabel(slipId, tokens, 0)}, ${slipLabel(given, tokens)}?` : base;
}

export function addNote(save: Save, text: string, documentId?: string): void {
	const trimmed = text.trim();
	if (trimmed) save.notes.unshift({ id: nextId(save, 'note'), documentId, text: trimmed });
}

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, Math.round(value)));

/** Cells on each endless name strip: a multiple of both ten and seven, so the names repeat cleanly. */
export const LOOP_CELLS = 700;
const LOOP_MIDDLE = 350;

/** Keeps a name strip near its middle. A shift of seventy cells changes neither the day-name nor the weekday shown. */
function recentre(position: number): number {
	let settled = Math.round(position);
	while (settled < 140) settled += 70;
	while (settled >= LOOP_CELLS - 140) settled -= 70;
	return settled;
}

/** The position on a name strip nearest to where it now stands that shows the wanted name. */
function nearest(position: number, wanted: number, cycle: number): number {
	const forward = (((wanted - position) % cycle) + cycle) % cycle;
	return recentre(position + (forward > cycle / 2 ? forward - cycle : forward));
}

/** Slides one strip of the rule by a number of days, leaving the other three where they are. */
export function slideStrip(save: Save, strip: Strip, days: number): void {
	const moved = save.rule[strip] + days;
	if (strip === 'republican') save.rule.republican = clamp(moved, 0, REPUBLICAN_DAYS - 1);
	else if (strip === 'old') save.rule.old = clamp(moved, 0, OLD_STRIP_DAYS - 1);
	else save.rule[strip] = recentre(moved);
}

/** Carries all four strips along together by a number of days, keeping them as they are set against each other. */
export function carryRule(save: Save, days: number): void {
	const { republican, old } = save.rule;
	const most = Math.min(REPUBLICAN_DAYS - 1 - republican, OLD_STRIP_DAYS - 1 - old);
	const least = -Math.min(republican, old);
	const step = clamp(days, least, most);
	save.rule = {
		dayName: recentre(save.rule.dayName + step),
		republican: republican + step,
		old: old + step,
		weekday: recentre(save.rule.weekday + step)
	};
}

/** What the rule, as now set, reads under the hairline. */
export function ruleReading(rule: Rule): Required<Omit<AlmanacEntry, 'church'>> {
	return { old: rule.old, dayName: rule.dayName % 10, weekday: rule.weekday % 7 };
}

/** The Kalendar is to hand once the document it comes with has been read. */
export function kalendarHeld(save: Save): boolean {
	return save.read.includes(KALENDAR_DOCUMENT);
}

/** Slides the Kalendar's tape, so that Easter Day stands over another day of the old strip. */
export function slideKalendar(save: Save, days: number): void {
	save.kalendar = clamp(save.kalendar + days, KALENDAR_BOUNDS.first, KALENDAR_BOUNDS.last);
}

/** The whole reading: the rule's, and with the Kalendar to hand the Church's day that the tape puts over the same old date. */
export function fullReading(save: Save): AlmanacEntry {
	const reading: AlmanacEntry = ruleReading(save.rule);
	if (kalendarHeld(save)) reading.church = save.rule.old - save.kalendar;
	return reading;
}

/** Only the named parts of a reading: what the clerk is sure enough of to write down. */
export function partOf(entry: AlmanacEntry, parts: AlmanacPart[]): AlmanacEntry {
	const kept: AlmanacEntry = {};
	for (const part of KALENDAR_PARTS) if (parts.includes(part) && entry[part] !== undefined) kept[part] = entry[part];
	return kept;
}

export const sameEntry = (a: AlmanacEntry | undefined, b: AlmanacEntry | undefined): boolean =>
	!!a && !!b && a.old === b.old && a.dayName === b.dayName && a.weekday === b.weekday && a.church === b.church;

/** The true reading for a Republican day. */
function trueEntry(index: number): Required<Omit<AlmanacEntry, 'church'>> {
	return { old: index + TRUE_OFFSET, dayName: index % 10, weekday: weekdayOf(index + TRUE_OFFSET) };
}

/** Squares of the almanac the Registrar has settled: every date she has ticked in the Finding, with its true reading. */
export function inkedAlmanac(save: Save): Record<number, Required<Omit<AlmanacEntry, 'church'>>> {
	const inked: Record<number, Required<Omit<AlmanacEntry, 'church'>>> = {};
	for (const blank of SECTIONS.flatMap((section) => section.blanks)) {
		if (typeof blank.answer !== 'string' && save.ticked.includes(blank.id)) {
			const index = republicanIndex(blank.answer);
			inked[index] = trueEntry(index);
		}
	}
	return inked;
}

/**
 * Pencils into the almanac what the rule now shows under the hairline: all of
 * it, or only the parts named, for a clerk who knows the day of the week and
 * not yet the date. An inked square is not written over.
 */
export function pencilAlmanac(save: Save, parts: AlmanacPart[] = ALMANAC_PARTS): boolean {
	if (parts.length === 0) return false;
	const reading = fullReading(save);
	if (save.rule.republican in inkedAlmanac(save)) {
		// Beside what the Registrar has inked, only the Church's day is the clerk's to pencil.
		if (!parts.includes('church') || reading.church === undefined) return false;
		save.almanac[save.rule.republican] = { church: reading.church };
		return true;
	}
	save.almanac[save.rule.republican] = partOf(reading, parts);
	return true;
}

/**
 * Turns the rule to an almanac square. Only the clerk's own pencil sets the
 * rule: a pencilled square puts its whole reading under the hairline. Any
 * other square carries the strips along as they are, so the rule is always
 * first set by hand.
 */
export function turnRuleTo(save: Save, index: number): void {
	const inked = inkedAlmanac(save)[index];
	const church = save.almanac[index]?.church;
	const pencilled = inked ? undefined : save.almanac[index];
	if (pencilled === undefined) {
		carryRule(save, index - save.rule.republican);
		// A Church's day pencilled beside an inked date sets the Kalendar's tape to agree with it.
		if (inked && church !== undefined) save.kalendar = clamp(inked.old - church, KALENDAR_BOUNDS.first, KALENDAR_BOUNDS.last);
		return;
	}
	// What the square leaves unsaid is carried along as the rule stands; what it says is put under the hairline.
	carryRule(save, index - save.rule.republican);
	save.rule = {
		dayName: pencilled.dayName === undefined ? save.rule.dayName : nearest(save.rule.dayName, pencilled.dayName, 10),
		republican: clamp(index, 0, REPUBLICAN_DAYS - 1),
		old: pencilled.old === undefined ? save.rule.old : clamp(pencilled.old, 0, OLD_STRIP_DAYS - 1),
		weekday: pencilled.weekday === undefined ? save.rule.weekday : nearest(save.rule.weekday, pencilled.weekday, 7)
	};
	if (church !== undefined) save.kalendar = clamp(save.rule.old - church, KALENDAR_BOUNDS.first, KALENDAR_BOUNDS.last);
}

export interface TrackerRow {
	head: string;
	onDesk: number;
	total: number;
	unread: number;
	/** Papers not yet on the desk, by how they are to be had. */
	inIndex: number;
	inRecords: number;
	toCome: number;
}

/** For each issued head, how many of the papers bearing on it are on the desk and where the rest lie. */
export function tracker(save: Save): TrackerRow[] {
	return issuedSections(save).map((head) => {
		const bearing = DOCUMENTS.filter((document) => document.heads.includes(head));
		const onDesk = bearing.filter((document) => save.pulled.includes(document.id));
		const missing = bearing.filter((document) => !save.pulled.includes(document.id));
		const inIndex = missing.filter((document) => document.source.type === 'index').length;
		const inRecords = missing.filter((document) => document.source.type === 'record' || document.source.type === 'attachment').length;
		return {
			head,
			onDesk: onDesk.length,
			total: bearing.length,
			unread: onDesk.filter((document) => !save.read.includes(document.id)).length,
			inIndex,
			inRecords,
			toCome: missing.length - inIndex - inRecords
		};
	});
}

/** The Finding a box of papers was sent down for: box 0 for the first, any other for the Finding after the one that released it. */
export function findingOfBox(box: number): string | undefined {
	if (box === 0) return SECTIONS[0].id;
	const releasedBy = SECTIONS.findIndex((section) => section.releasesBox === box);
	return releasedBy < 0 ? undefined : SECTIONS[releasedBy + 1]?.id;
}

export interface CabinetFinding {
	section: string;
	/** The Finding the clerk is working on now; the rest are done with. */
	current: boolean;
	ids: string[];
}

export interface CabinetDrawer {
	shelf: string;
	ids: string[];
}

export interface CabinetGroup {
	group: (typeof REFERENCE_MATERIALS)[number]['label'];
	drawers: CabinetDrawer[];
}

export interface Cabinet {
	/** The Lamp File: the current Finding first, then the earlier ones from the latest back. */
	lampFile: CabinetFinding[];
	referenceMaterials: CabinetGroup[];
}

/**
 * The given documents laid out as the Filing Cabinet shows them, each list A to Z.
 * Empty drawers and groups are left out, and only issued Findings are named.
 */
export function cabinet(save: Save, ids: string[]): Cabinet {
	const issued = issuedSections(save);
	const latest = issued.length - 1;
	const sorted = (list: string[]): string[] => [...list].sort((a, b) => byTitle(DOCUMENT_BY_ID[a].title, DOCUMENT_BY_ID[b].title));
	const boxed = new Map<string, string[]>();
	const shelved = new Map<string, string[]>();
	for (const id of ids) {
		const source = DOCUMENT_BY_ID[id].source;
		if (source.type === 'box' || (source.type === 'index' && source.box !== undefined)) {
			// A box for a Finding not yet issued is kept with the latest one, so that no unissued title is shown.
			const index = issued.indexOf(findingOfBox(source.box ?? 0) ?? '');
			const section = issued[index < 0 ? latest : index];
			boxed.set(section, [...(boxed.get(section) ?? []), id]);
		} else if (source.type === 'notice') {
			// The Registrar's notice is kept under the Finding whose countersignature it follows.
			boxed.set(source.gate, [...(boxed.get(source.gate) ?? []), id]);
		} else {
			const shelf = DOCUMENT_BY_ID[id].shelf;
			shelved.set(shelf, [...(shelved.get(shelf) ?? []), id]);
		}
	}
	// The Finding that issues Schedule A stays current until the Schedule is signed: nothing later is issued before then.
	const open = (section: string): boolean => !save.countersigned.includes(section) || (section === LEDGER_SECTION && !save.ledgerSigned);
	const lampFile = [...issued]
		.reverse()
		.filter((section) => boxed.has(section))
		.map((section) => ({ section, current: section === issued[latest] && open(section), ids: sorted(boxed.get(section) ?? []) }));
	const referenceMaterials = REFERENCE_MATERIALS.map((group) => ({
		group: group.label,
		drawers: group.drawers.filter((drawer) => shelved.has(drawer.shelf)).map((drawer) => ({ shelf: drawer.shelf, ids: sorted(shelved.get(drawer.shelf) ?? []) }))
	})).filter((group) => group.drawers.length > 0);
	return { lampFile, referenceMaterials };
}

/**
 * Which tip a player who has not yet found their feet should see next, or
 * undefined once they have used every part of the desk.
 */
export function coachKey(save: Save): keyof typeof UI_TEXT.coach | undefined {
	const firstHead = SECTIONS[0];
	if (!save.countersigned.includes(firstHead.id)) {
		if (save.read.length === 0) {
			return 'intray';
		}
		if (save.slips.length === 0) {
			return 'mark';
		}
		if (!firstHead.blanks.some((blank) => save.report[blank.id] !== undefined)) {
			return 'fill';
		}
		if (save.ticked.length === 0) {
			return 'send';
		}
		return undefined;
	}
	if (save.searches.length === 0) {
		return 'registry';
	}
	const hasRecord = save.pulled.some((id) => DOCUMENT_BY_ID[id].source.type === 'record');
	if (!hasRecord && clearedClasses(save).length > 0 && save.read.includes('hask-schedule')) {
		return 'requisition';
	}
	if (save.cards.length > 1 && !save.cards.some((card) => card.name || card.post)) {
		return 'board';
	}
	return undefined;
}

/** The next step for a first-time player, in plain words. */
export function coach(save: Save): string | undefined {
	const key = coachKey(save);
	return key ? UI_TEXT.coach[key] : undefined;
}
