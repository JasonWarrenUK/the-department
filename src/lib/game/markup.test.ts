import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/markup';
import { footnoteMark, parseBody, slipsIn } from './markup';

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
