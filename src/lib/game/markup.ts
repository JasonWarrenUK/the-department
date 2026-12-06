import { personLabel, type NameLevel } from '#lib/case/content/names.ts';
import { SLIP_BY_ID } from '#lib/case/content/slips.ts';
import type { DocumentForm } from '#lib/case/types.ts';

export type Gender = 'man' | 'woman' | 'neither';

export interface PlayerTokens {
	given: string;
	title: string;
	child: string;
}

export type Segment =
	| { type: 'text'; text: string }
	/** `raw` is the text as written in the markup, before the clerk's name is filled in. */
	| { type: 'slip'; slip: string; text: string; raw: string }
	/** Words struck through, with what was written in their place. `by` is which of the document's annotators did it, from 1. */
	| { type: 'correction'; struck: string; text: string; by: number }
	/** Words added between the lines by an annotator, striking nothing out. */
	| { type: 'insert'; text: string; struck?: boolean; by: number }
	/** A raised mark in the text that refers to a note at the foot of the sheet. */
	| { type: 'footnote'; mark: string; /** Which annotator wrote the mark in, from 1. Absent where the author did. */ by?: number }
	/** Words blacked out by the Department, so that not even the clerk may read them. */
	| { type: 'redaction' }
	/** Words within a line set between `**`, printed heavy. */
	| { type: 'heavy'; segments: Segment[] };

/**
 * How a footnote is marked depends on how the sheet was made. A typewriter
 * rolls the platen half a line for a raised numeral. A printer uses his own
 * reference marks, in a fixed order, and doubles them when they run out. A
 * writer by hand puts down as many asterisks as the note is the number of.
 * The papers always give the marks as numbers, from 1; this is how each is
 * drawn.
 */
export const FOOTNOTE_STYLES: Record<DocumentForm, { mark: (n: number) => string }> = {
	typed: { mark: (n) => String(n) },
	print: {
		mark: (n) => {
			const marks = ['*', '†', '‡', '§', '‖', '¶'];
			return marks[(n - 1) % marks.length].repeat(Math.floor((n - 1) / marks.length) + 1);
		}
	},
	hand: { mark: (n) => '*'.repeat(n) }
};

/** An annotation in another hand, and where it stands in the body: block, line and segment, each counted from 0. */
export interface Annotation {
	key: string;
	text: string;
	struck: boolean;
	by: number;
}

export const annotationKey = (block: number, line: number, segment: number): string => `${block}.${line}.${segment}`;

/** Every annotation in a parsed body, in the order a reader comes to them. */
export function annotationsIn(blocks: Block[]): Annotation[] {
	return blocks.flatMap((block, b) =>
		block.lines.flatMap((line, l) =>
			line.segments.flatMap((segment, s) => (segment.type === 'insert' ? [{ key: annotationKey(b, l, s), text: segment.text, struck: !!segment.struck, by: segment.by }] : []))
		)
	);
}

/** What a footnote mark, as written in the paper, looks like on a sheet of this form. A mark that is not a number is left as written. */
export function footnoteMark(form: DocumentForm, mark: string): string {
	const number = Number(mark);
	return Number.isInteger(number) && number >= 1 ? FOOTNOTE_STYLES[form].mark(number) : mark;
}

export interface Line {
	kind: 'plain' | 'signature' | 'margin' | 'footnote';
	/** For a note at the foot of the sheet: the mark it answers to. */
	mark?: string;
	/** Which of the document's annotators wrote the line, from 1. Absent where the author did. */
	by?: number;
	tone?: 'strong' | 'item' | 'omission' | 'inline' | 'subclause';
	/** For a sub-clause: how many steps it is set in (2a is one, 12bi two). */
	depth?: number;
	segments: Segment[];
}

export interface Block {
	type: 'h1' | 'h2' | 'h3' | 'p';
	lines: Line[];
}

/**
 * Everything the parser can produce, named. The writing review shows Jason a list of the marks he can use
 * (`src/lib/review/syntax.ts`), and a test holds that list to this one, so a new kind of mark cannot be
 * added to the parser without the list being told. Adding a value to any of the unions above fails to
 * compile until it is named here.
 */
export const PARSED = {
	segments: ['text', 'slip', 'correction', 'insert', 'footnote', 'redaction', 'heavy'],
	kinds: ['plain', 'signature', 'margin', 'footnote'],
	tones: ['strong', 'item', 'omission', 'inline', 'subclause'],
	blocks: ['h1', 'h2', 'h3', 'p']
} as const satisfies { segments: readonly Segment['type'][]; kinds: readonly Line['kind'][]; tones: readonly NonNullable<Line['tone']>[]; blocks: readonly Block['type'][] };

type Unnamed = [
	Exclude<Segment['type'], (typeof PARSED.segments)[number]>,
	Exclude<Line['kind'], (typeof PARSED.kinds)[number]>,
	Exclude<NonNullable<Line['tone']>, (typeof PARSED.tones)[number]>,
	Exclude<Block['type'], (typeof PARSED.blocks)[number]>
];
export const PARSED_IS_COMPLETE: Unnamed extends [never, never, never, never] ? true : never = true;

export function playerTokens(given: string, gender: Gender): PlayerTokens {
	const name = given.trim() || 'A.';
	if (gender === 'man') return { given: name, title: 'Mr', child: 'son' };
	if (gender === 'woman') return { given: name, title: 'Ms', child: 'daughter' };
	return { given: name, title: 'Citizen', child: 'child' };
}

/** Replaces {given}, {title} and {child} with the clerk's particulars. */
export function fillTokens(text: string, tokens: PlayerTokens): string {
	return text.replace(/\{(given|title|child)\}/g, (_, key: keyof PlayerTokens) => tokens[key]);
}

/**
 * Display label of a slip, with player tokens filled. A person's slip says
 * only as much of the name as the given level allows; with no level it says all.
 */
export function slipLabel(slipId: string, tokens: PlayerTokens, level: NameLevel = 2): string {
	const slip = SLIP_BY_ID[slipId];
	if (!slip) return slipId;
	const label = slip.kind === 'person' ? (personLabel(slipId, level) ?? slip.label) : slip.label;
	return fillTokens(label, tokens);
}

const MARK_PATTERN = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;

/** Every mark in a piece of markup, with its text as written (before the clerk's name is filled in). */
export function marksIn(markup: string): { slip: string; text: string }[] {
	return [...markup.matchAll(MARK_PATTERN)].map((match) => ({ slip: match[1], text: match[2] }));
}

const SLIP_PATTERN = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

/**
 * `{{struck=>written}}` is a correction, and `{{struck=>}}` strikes words out and writes nothing.
 * `{{+added}}` is an annotation that strikes nothing out; `{{+~added}}` is one that was itself struck out afterwards.
 * Either may begin `@2 ` to say it is the second annotator's. Nothing here says what it is written with: that follows
 * from who the annotator is (`annotators.ts`).
 */
const CORRECTION_PATTERN = /\{\{\+([^}]*)\}\}|\{\{([^=}]*)=>([^}]*)\}\}/g;

/**
 * In a line of text, `[^1]` is a raised mark (the space before it is dropped so that it stands against the word)
 * and `{redacted}` is a bar of black ink over words the Department has struck from the copy.
 */
const NOTE_MARK_PATTERN = /\s*\[\^([A-Za-z0-9]+)\]|\{redacted\}/g;
/**
 * A line that begins `[^1] ` is the note itself, which is set small at the foot of the sheet. An annotator's
 * footnote is the same two marks written as an addition: `{{+[^1]}}` in the line and `! [^1] ` at the foot.
 */
const NOTE_PATTERN = /^\[\^([A-Za-z0-9]+)\]\s+(.*)$/;
/** A sub-clause's number: the clause's figures, one letter, and lower-case roman numerals for a sub-clause of that. */
const SUBCLAUSE_PATTERN = /^\d+[a-z]([ivx]*)\.\s/;

/** Plain text, with any footnote marks in it set apart. */
function textSegments(text: string, tokens: PlayerTokens): Segment[] {
	const segments: Segment[] = [];
	let cursor = 0;
	for (const match of text.matchAll(NOTE_MARK_PATTERN)) {
		const start = match.index ?? 0;
		if (start > cursor) segments.push({ type: 'text', text: fillTokens(text.slice(cursor, start), tokens) });
		segments.push(match[1] === undefined ? { type: 'redaction' } : { type: 'footnote', mark: match[1] });
		cursor = start + match[0].length;
	}
	if (cursor < text.length) segments.push({ type: 'text', text: fillTokens(text.slice(cursor), tokens) });
	return segments;
}

/** Words between `**` within a line are heavy, and may hold marks of their own. */
const HEAVY_PATTERN = /\*\*(.+?)\*\*/g;

function parseSlips(line: string, tokens: PlayerTokens): Segment[] {
	const segments: Segment[] = [];
	let cursor = 0;
	for (const match of line.matchAll(HEAVY_PATTERN)) {
		const start = match.index ?? 0;
		if (start > cursor) segments.push(...parseMarks(line.slice(cursor, start), tokens));
		segments.push({ type: 'heavy', segments: parseMarks(match[1], tokens) });
		cursor = start + match[0].length;
	}
	if (cursor < line.length) segments.push(...parseMarks(line.slice(cursor), tokens));
	return segments;
}

function parseMarks(line: string, tokens: PlayerTokens): Segment[] {
	const segments: Segment[] = [];
	let cursor = 0;
	for (const match of line.matchAll(SLIP_PATTERN)) {
		const start = match.index ?? 0;
		if (start > cursor) segments.push(...textSegments(line.slice(cursor, start), tokens));
		const slip = match[1];
		const text = match[2] ? fillTokens(match[2], tokens) : slipLabel(slip, tokens);
		segments.push({ type: 'slip', slip, text, raw: match[2] ?? '' });
		cursor = start + match[0].length;
	}
	if (cursor < line.length) segments.push(...textSegments(line.slice(cursor), tokens));
	return segments;
}

/** Which annotator an addition belongs to: the first, unless it begins with another's number. */
export function whose(text: string): { text: string; by: number } {
	const numbered = /^@(\d+) /.exec(text);
	return numbered ? { text: text.slice(numbered[0].length), by: Number(numbered[1]) } : { text, by: 1 };
}

/** A line that an annotator wrote: a note (`!`), a signature (`~@1`) or a line in among the author's (`^@2`). */
export function addedLine(raw: string): { mark: '!' | '~' | '^'; by: number; text: string } | undefined {
	const added = /^([!^])(?:@(\d+))? (.*)$/.exec(raw) ?? /^(~)@(\d+) (.*)$/.exec(raw);
	return added ? { mark: added[1] as '!' | '~' | '^', by: Number(added[2] ?? 1), text: added[3] } : undefined;
}

/**
 * Splits one line of markup into plain text, markable slips and corrections.
 * "{{struck=>written}}" is a correction in a second hand.
 */
export function parseSegments(line: string, tokens: PlayerTokens): Segment[] {
	const segments: Segment[] = [];
	let cursor = 0;
	for (const match of line.matchAll(CORRECTION_PATTERN)) {
		const start = match.index ?? 0;
		segments.push(...parseSlips(line.slice(cursor, start), tokens));
		if (match[1] !== undefined) {
			const struck = match[1].startsWith('~');
			const { text, by } = whose(struck ? match[1].slice(1) : match[1]);
			const note = /^\[\^([A-Za-z0-9]+)\]$/.exec(text);
			const before = segments.at(-1);
			// An annotator's footnote mark stands against the word before it, as the author's own does.
			if (note && before?.type === 'text') before.text = before.text.trimEnd();
			segments.push(note ? { type: 'footnote', mark: note[1], by } : { type: 'insert', text, by, ...(struck ? { struck } : {}) });
		} else {
			const { text: words, by } = whose(match[2]);
			segments.push({ type: 'correction', struck: words, text: match[3], by });
		}
		cursor = start + match[0].length;
	}
	segments.push(...parseSlips(line.slice(cursor), tokens));
	return segments;
}

/**
 * Parses a document body. Blank lines separate blocks; "# " and "## " open
 * headings; a line starting "~ " is a signature; "! " opens an annotator's note.
 */
export function parseBody(body: string, tokens: PlayerTokens): Block[] {
	const blocks: Block[] = [];
	for (const chunk of body.split(/\n\s*\n/)) {
		let paragraph: Line[] = [];
		const flush = (): void => {
			if (paragraph.length > 0) blocks.push({ type: 'p', lines: paragraph });
			paragraph = [];
		};
		for (const raw of chunk.split('\n').map((line) => line.trim())) {
			if (!raw) continue;
			const added = addedLine(raw);
			const heading = /^(#{1,3}) (.*)$/.exec(raw);
			if (heading) {
				flush();
				const level = (['h1', 'h2', 'h3'] as const)[heading[1].length - 1];
				blocks.push({ type: level, lines: [{ kind: 'plain', segments: parseSegments(heading[2], tokens) }] });
			} else if (added) {
				const note = added.mark === '!' ? NOTE_PATTERN.exec(added.text) : null;
				const segments = parseSegments(note ? note[2] : added.text, tokens);
				if (note) paragraph.push({ kind: 'footnote', mark: note[1], by: added.by, segments });
				else if (added.mark === '!') paragraph.push({ kind: 'margin', by: added.by, segments });
				else if (added.mark === '~') paragraph.push({ kind: 'signature', by: added.by, segments });
				else paragraph.push({ kind: 'plain', tone: 'inline', by: added.by, segments });
			} else if (raw.startsWith('~ ')) {
				paragraph.push({ kind: 'signature', segments: parseSegments(raw.slice(2), tokens) });
			} else if (NOTE_PATTERN.test(raw)) {
				const [, mark, note] = NOTE_PATTERN.exec(raw) as RegExpExecArray;
				paragraph.push({ kind: 'footnote', mark, segments: parseSegments(note, tokens) });
			} else if (raw.startsWith('- ')) {
				// An item in a list: kept on its own line, dash and all, and set in a little.
				paragraph.push({ kind: 'plain', tone: 'item', segments: parseSegments(raw, tokens) });
			} else if (/^\*\*(?:(?!\*\*).)+\*\*$/.test(raw)) {
				// A whole line set between ** is printed heavy: a rubric, or an order at the head of a form.
				paragraph.push({ kind: 'plain', tone: 'strong', segments: parseSegments(raw.slice(2, -2), tokens) });
			} else if (/^\*[^*].*[^*]\*$/.test(raw)) {
				// A whole line between single asterisks is a notice from whoever made an extract, saying what has been left out.
				paragraph.push({ kind: 'plain', tone: 'omission', segments: parseSegments(raw.slice(1, -1), tokens) });
			} else if (SUBCLAUSE_PATTERN.test(raw)) {
				// A sub-clause of an instrument (2a., 12bi.) is set in under its clause, a step for each part of its number after the first.
				const [, numerals] = SUBCLAUSE_PATTERN.exec(raw) as RegExpExecArray;
				paragraph.push({ kind: 'plain', tone: 'subclause', depth: numerals ? 2 : 1, segments: parseSegments(raw, tokens) });
			} else {
				paragraph.push({ kind: 'plain', segments: parseSegments(raw, tokens) });
			}
		}
		flush();
	}
	return blocks;
}

/** A note an annotator has at the foot of a sheet: a footnote they wrote as one (`mark`), or an annotation that had no room where it stands (`key`). */
export interface FootNote {
	/** How many asterisks it has. */
	number: number;
	by: number;
	mark?: string;
	key?: string;
	struck: boolean;
	segments: Segment[];
}

/**
 * The annotators' notes at the foot of a sheet, numbered in the order a reader comes to their marks. Where an annotator
 * has written footnotes, the paper's own are in the same run, and their numbers are passed over.
 */
export function footNotes(blocks: Block[], spilled: string[]): FootNote[] {
	const lines = blocks.flatMap((block) => block.lines);
	const written = lines.filter((line) => line.kind === 'footnote' && line.by !== undefined);
	const taken = new Set(written.length > 0 ? lines.filter((line) => line.kind === 'footnote' && line.by === undefined).map((line) => Number(line.mark)) : []);
	const notes: FootNote[] = [];
	let number = 0;
	const add = (note: Omit<FootNote, 'number'>): void => {
		do number += 1;
		while (taken.has(number));
		notes.push({ number, ...note });
	};
	blocks.forEach((block, b) =>
		block.lines.forEach((line, l) =>
			line.segments.forEach((segment, s) => {
				const key = annotationKey(b, l, s);
				if (segment.type === 'insert' && spilled.includes(key)) add({ by: segment.by, key, struck: !!segment.struck, segments: [{ type: 'text', text: segment.text }] });
				if (segment.type !== 'footnote' || segment.by === undefined || notes.some(({ mark }) => mark === segment.mark)) return;
				const note = written.find(({ mark }) => mark === segment.mark);
				if (note) add({ by: segment.by, mark: segment.mark, struck: false, segments: note.segments });
			})
		)
	);
	return notes;
}

/** Ids of every slip marked in a piece of markup. */
export function slipsIn(markup: string): string[] {
	return [...markup.matchAll(SLIP_PATTERN)].map((match) => match[1]);
}

export interface Chunk {
	text: string;
	flaw?: string;
}

/** Splits text so that each character a machine or fount mis-strikes can be shown with its fault. */
export function applyFlaws(text: string, flaws: Record<string, string> | undefined): Chunk[] {
	if (!flaws) return [{ text }];
	const chunks: Chunk[] = [];
	let run = '';
	for (const character of text) {
		const flaw = flaws[character];
		if (flaw) {
			if (run) chunks.push({ text: run });
			run = '';
			// "=x" writes another character in place of this one.
			if (flaw.startsWith('=')) chunks.push({ text: flaw.slice(1), flaw: 'flaw-glyph' });
			else chunks.push({ text: character, flaw });
		} else {
			run += character;
		}
	}
	if (run) chunks.push({ text: run });
	return chunks;
}

/** Fills the {named} slots of a sentence template. */
export function fill(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{([a-zA-Z]+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}
