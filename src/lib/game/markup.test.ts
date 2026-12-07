import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/markup';
import { DOCUMENTS } from '#lib/case/content/index.ts';
import { annotationsIn, footnoteMark, footNotes, parseBody, slipsIn } from './markup';

describe('footnotes in a paper', () => {
	const blocks = parseBody(fixtures.footnoted, fixtures.tokens);

	it('sets a mark against the word before it, and drops the space', () => {
		expect(blocks[0].lines[0].segments).toEqual([
			{ type: 'text', text: '1. A record is true.' },
			{ type: 'footnote', mark: '1' }
		]);
	});

	it('finds a mark that follows a marked slip, and fills the clerk in around it', () => {
		const second = blocks[1].lines[0].segments;
		expect(second.map((segment) => segment.type)).toEqual(['text', 'slip', 'footnote', 'text']);
		expect(second[3]).toEqual({ type: 'text', text: ' and the Ada.' });
	});

	it('takes a line that begins with a mark as the note itself, in the order written', () => {
		const notes = blocks.filter((block) => block.lines[0].kind === 'footnote');
		expect(notes.map((block) => block.lines[0].mark)).toEqual(['1', '2']);
		// A single brace with spaces is plain text: it is not one of the clerk's particulars.
		expect(notes[0].lines[0].segments).toEqual([{ type: 'text', text: 'A "fact" is investigated by { insert subdepartment }' }]);
	});

	it('marks no slips in a note any differently from the text', () => {
		expect(slipsIn(fixtures.footnoted)).toEqual(['registrar']);
	});
});

describe("an annotator's footnote", () => {
	const blocks = parseBody(fixtures.annotatedFootnote, fixtures.tokens);

	it('sets the mark against the word before it and says whose it is', () => {
		expect(blocks[0].lines[0].segments).toEqual([
			{ type: 'text', text: 'It has wine in it.' },
			{ type: 'footnote', mark: '1', by: 2 },
			{ type: 'text', text: ' Nothing else.' }
		]);
	});

	it('takes the note at the foot as theirs', () => {
		expect(blocks[1].lines[0]).toMatchObject({ kind: 'footnote', mark: '1', by: 2, segments: [{ type: 'text', text: 'wine only' }] });
	});

	it('is not an annotation that has to find room in the line', () => {
		expect(annotationsIn(blocks)).toEqual([]);
	});
});

describe('how a footnote mark is drawn on each kind of sheet', () => {
	const drawn = (form: 'typed' | 'print' | 'hand'): string[] => fixtures.marksToEight.map((mark) => footnoteMark(form, mark));

	it('keeps the numerals on a typed sheet', () => {
		expect(drawn('typed')).toEqual(fixtures.marksToEight);
	});

	it("uses the printer's reference marks in their order, and doubles them when they run out", () => {
		expect(drawn('print')).toEqual(['*', '†', '‡', '§', '‖', '¶', '**', '††']);
	});

	it('counts asterisks by hand', () => {
		expect(drawn('hand').slice(0, 4)).toEqual(['*', '**', '***', '****']);
	});

	it('leaves a mark that is not a number as it was written', () => {
		for (const form of ['typed', 'print', 'hand'] as const) {
			expect(footnoteMark(form, 'a')).toBe('a');
			expect(footnoteMark(form, '0')).toBe('0');
		}
	});
});

describe('what an extract leaves out', () => {
	const lines = parseBody(fixtures.extract, fixtures.tokens).map((block) => block.lines[0]);

	it('takes a line between single asterisks as a notice, with the asterisks off', () => {
		expect(lines[1].tone).toBe('omission');
		expect(lines[1].segments).toEqual([{ type: 'text', text: 'Clauses 7, 7a & 8 omitted; summaries may be requisitioned' }]);
	});

	it('keeps a line between double asterisks as a heavy rubric, and a plain clause plain', () => {
		expect(lines[2].tone).toBe('strong');
		expect(lines[0].tone).toBeUndefined();
	});
});

describe('the sub-clauses of an instrument', () => {
	const lines = parseBody(fixtures.clauses, fixtures.tokens).map((block) => block.lines[0]);

	it('sets a lettered sub-clause in one step and a numeralled one two, leaving the clause and its numbering as written', () => {
		expect(lines.map((line) => [line.tone, line.depth])).toEqual([
			[undefined, undefined],
			['subclause', 1],
			['subclause', 2],
			[undefined, undefined]
		]);
		expect(lines[2].segments).toEqual([{ type: 'text', text: '12bi. Remuneration forfeited is paid into the funds.' }]);
	});
});

describe('words the Department has blacked out', () => {
	const blocks = parseBody(fixtures.redacted, fixtures.tokens);

	it('sets a bar of black ink where `{redacted}` stands, and keeps the words around it', () => {
		expect(blocks[0].lines[0].segments).toEqual([
			{ type: 'text', text: 'Inspection restricted to ' },
			{ type: 'redaction' },
			{ type: 'text', text: ', and (c) ' },
			{ type: 'redaction' },
			{ type: 'text', text: '.' }
		]);
	});

	it('leaves a pencilled tally alone, which is not a redaction', () => {
		expect(blocks[1].lines[0].segments.map((segment) => segment.type)).toEqual(['text', 'insert']);
	});
});

describe('annotations by where they stand', () => {
	it('lists each annotation in reading order with its block, line and segment', () => {
		expect(annotationsIn(parseBody(fixtures.redacted, fixtures.tokens))).toEqual([{ key: '1.0.1', text: 'RY 30: 212 filed', struck: false, by: 1 }]);
	});

	it('says which have been struck out', () => {
		expect(annotationsIn(parseBody(fixtures.struckAnnotation, fixtures.tokens))).toEqual([{ key: '0.0.1', text: 'to be burned', struck: true, by: 1 }]);
	});
});

describe('a sheet with more than one annotator', () => {
	const segments = parseBody(fixtures.twoAnnotators, fixtures.tokens)[0].lines[0].segments;

	it('gives each correction to its annotator, the first unless it is numbered, and drops the number', () => {
		expect(segments.flatMap((segment) => (segment.type === 'correction' ? [[segment.struck, segment.text, segment.by]] : []))).toEqual([
			['9', '7', 1],
			['12', '13', 2],
			['4', '', 2]
		]);
	});

	it('does the same for words put in', () => {
		expect(segments.flatMap((segment) => (segment.type === 'insert' ? [[segment.text, segment.by, !!segment.struck]] : []))).toEqual([
			['put in', 1, false],
			['put in and struck', 2, true]
		]);
	});
});

describe('words printed heavy within a line', () => {
	it('keeps the marks inside them and leaves the rest of the line alone', () => {
		const line = parseBody(fixtures.heavyWords, fixtures.tokens)[0].lines[0];
		expect(line.tone).toBeUndefined();
		expect(line.segments.map(({ type }) => type)).toEqual(['heavy', 'text', 'heavy']);
		expect(line.segments[0]).toMatchObject({ segments: [{ type: 'text', text: 'Mr ' }, { type: 'slip', slip: 'tibbs' }] });
	});
});

describe("the annotators' notes at the foot", () => {
	const numbered = (body: string, spilled: string[]): [number, string | undefined][] => footNotes(parseBody(body, fixtures.tokens), spilled).map(({ number, key, mark }) => [number, key ?? mark]);

	it('are numbered in the order a reader comes to their marks', () => {
		const [first, second] = annotationsIn(parseBody(fixtures.mixedNotes, fixtures.tokens)).map(({ key }) => key);
		expect(numbered(fixtures.mixedNotes, [second, first])).toEqual([[1, first], [2, '1'], [3, second]]);
		expect(numbered(fixtures.mixedNotes, [])).toEqual([[1, '1']]);
	});

	it("pass over the numbers of the paper's own footnotes", () => {
		expect(numbered(`Typed[^1] words. {{+[^2]}}\n\n[^1] Theirs.\n\n! [^2] Mine.`, [])).toEqual([[2, '2']]);
	});
});

describe('every document', () => {
	it("draws an annotator's footnotes by the numbers they are written with", () => {
		for (const { id, body } of DOCUMENTS) for (const { number, mark } of footNotes(parseBody(body, fixtures.tokens), [])) expect(String(number), id).toBe(mark);
	});
});
