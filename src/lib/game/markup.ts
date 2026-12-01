import { personLabel, type NameLevel } from '$lib/case/content/names';
import { SLIP_BY_ID } from '$lib/case/content/slips';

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
	/** Words struck through, with what was written in their place by a second hand. */
	| { type: 'correction'; struck: string; text: string }
	/** Words added between the lines by a second hand, striking nothing out. */
	| { type: 'insert'; text: string; struck?: boolean };

export interface Line {
	kind: 'plain' | 'signature' | 'margin';
	/**
	 * For a note in another hand: violet copying-pencil, red pencil or plain
	 * pencil. For a signature: 'green' when signed in green ink. For a plain
	 * line: 'ink' when it is in ink on a sheet otherwise in pencil.
	 */
	tone?: 'violet' | 'red' | 'pencil' | 'green' | 'ink' | 'strong' | 'item';
	segments: Segment[];
}

export interface Block {
	type: 'h1' | 'h2' | 'h3' | 'p';
	lines: Line[];
}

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
 */
const CORRECTION_PATTERN = /\{\{\+([^}]*)\}\}|\{\{([^=}]*)=>([^}]*)\}\}/g;

function parseSlips(line: string, tokens: PlayerTokens): Segment[] {
	const segments: Segment[] = [];
	let cursor = 0;
	for (const match of line.matchAll(SLIP_PATTERN)) {
		const start = match.index ?? 0;
		if (start > cursor) segments.push({ type: 'text', text: fillTokens(line.slice(cursor, start), tokens) });
		const slip = match[1];
		const text = match[2] ? fillTokens(match[2], tokens) : slipLabel(slip, tokens);
		segments.push({ type: 'slip', slip, text, raw: match[2] ?? '' });
		cursor = start + match[0].length;
	}
	if (cursor < line.length) segments.push({ type: 'text', text: fillTokens(line.slice(cursor), tokens) });
	return segments;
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
		if (match[1] !== undefined) segments.push(match[1].startsWith('~') ? { type: 'insert', text: match[1].slice(1), struck: true } : { type: 'insert', text: match[1] });
		else segments.push({ type: 'correction', struck: match[2], text: match[3] });
		cursor = start + match[0].length;
	}
	segments.push(...parseSlips(line.slice(cursor), tokens));
	return segments;
}

/**
 * Parses a document body. Blank lines separate blocks; "# " and "## " open
 * headings; a line starting "~ " is a signature; "! ", "!r " and "!p " open a note in another hand
 * (violet copying-pencil, red pencil, plain pencil).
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
			const heading = /^(#{1,3}) (.*)$/.exec(raw);
			if (heading) {
				flush();
				const level = (['h1', 'h2', 'h3'] as const)[heading[1].length - 1];
				blocks.push({ type: level, lines: [{ kind: 'plain', segments: parseSegments(heading[2], tokens) }] });
			} else if (raw.startsWith('~g ')) {
				paragraph.push({ kind: 'signature', tone: 'green', segments: parseSegments(raw.slice(3), tokens) });
			} else if (raw.startsWith('^ ')) {
				paragraph.push({ kind: 'plain', tone: 'ink', segments: parseSegments(raw.slice(2), tokens) });
			} else if (raw.startsWith('~ ')) {
				paragraph.push({ kind: 'signature', segments: parseSegments(raw.slice(2), tokens) });
			} else if (raw.startsWith('!r ')) {
				paragraph.push({ kind: 'margin', tone: 'red', segments: parseSegments(raw.slice(3), tokens) });
			} else if (raw.startsWith('!p ')) {
				paragraph.push({ kind: 'margin', tone: 'pencil', segments: parseSegments(raw.slice(3), tokens) });
			} else if (raw.startsWith('! ')) {
				paragraph.push({ kind: 'margin', tone: 'violet', segments: parseSegments(raw.slice(2), tokens) });
			} else if (raw.startsWith('- ')) {
				// An item in a list: kept on its own line, dash and all, and set in a little.
				paragraph.push({ kind: 'plain', tone: 'item', segments: parseSegments(raw, tokens) });
			} else if (/^\*\*.+\*\*$/.test(raw)) {
				// A whole line set between ** is printed heavy: a rubric, or an order at the head of a form.
				paragraph.push({ kind: 'plain', tone: 'strong', segments: parseSegments(raw.slice(2, -2), tokens) });
			} else {
				paragraph.push({ kind: 'plain', segments: parseSegments(raw, tokens) });
			}
		}
		flush();
	}
	return blocks;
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
