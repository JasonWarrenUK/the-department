import { describe, expect, it } from 'vitest';
import { REGISTER } from '../../../docs/SPOILERS-authors';
import * as fixtures from '../../../tests/fixtures/hand-names';
import { DOCUMENT_BY_ID, DOCUMENTS } from '#lib/case/content/index.ts';
import { newSave } from '#lib/game/logic.ts';
import { describeWriting, handsOfDocument, makerOf, numberOf } from './hands';
import { changesIn, describeRow, formsIn, NO_ONE, peopleFor, rowsFor, SOMEONE_NEW, waysIn, withBlank, type Known } from './rows';

const knownOf = (id: string, read = DOCUMENTS.map((document) => document.id)): Known => ({ save: { ...newSave(), read }, tokens: fixtures.tokens, register: REGISTER, document: DOCUMENT_BY_ID[id] });

describe('the rows that say who made a document', () => {
	it('has a row for every hand, one blank row, and nothing changed to begin with', () => {
		for (const document of DOCUMENTS) {
			for (const known of [knownOf(document.id), knownOf(document.id, [document.id])]) {
				const rows = rowsFor(known);
				expect(rows.slice(0, -1).map(({ hand }) => hand), document.id).toEqual(handsOfDocument(REGISTER, document).filter((hand) => hand !== 'paper'));
				expect(rows.filter(({ who }) => who === NO_ONE)).toEqual([rows.at(-1)]);
				for (const row of rows.slice(0, -1)) expect(describeRow(known, row), document.id).toBeTruthy();
				expect(changesIn(known, rows), document.id).toEqual({});
			}
		}
	});

	it('starts each annotator with what they write with now', () => {
		for (const document of DOCUMENTS) {
			const known = knownOf(document.id);
			for (const row of rowsFor(known).filter(({ hand, added }) => !added && numberOf(hand))) {
				const notes = REGISTER.authors[document.annotators![numberOf(row.hand)! - 1]].handAnnotated!;
				const way = waysIn(known, row)[row.wayAt];
				// What was added in type is in the fount it was set in, its own or the sheet's; anything else is in the annotator's hand.
				if (notes.instrument === 'press') expect(way.face, document.id).toBe(notes.fount ?? document.face);
				else expect(way.label.split(',')[0], document.id).toBe(describeWriting(notes).split(',')[0]);
			}
		}
	});

	it('puts every saved choice back from its words', () => {
		const known = knownOf(DOCUMENTS.find((document) => document.annotators?.length)!.id);
		const rows = rowsFor(known);
		const blank = rows.at(-1)!;
		for (const [who, person] of peopleFor(known, blank).entries()) {
			for (const form of formsIn(known, { ...blank, who })) {
				const changed = withBlank([...rows.slice(0, -1), { ...blank, who, form }]);
				const saved = changesIn(known, changed);
				expect(changesIn(known, rowsFor(known, saved.made, saved.hands)), person.label).toEqual(saved);
				expect(rowsFor(known, saved.made, saved.hands)).toEqual(changed);
			}
		}
	});

	it('keeps someone new by name, adds a fresh blank row, and takes the row away when set back to no one', () => {
		const known = knownOf('tibbs-note', ['tibbs-note']);
		const rows = rowsFor(known);
		const added = withBlank([...rows.slice(0, -1), { ...rows.at(-1)!, who: SOMEONE_NEW, name: 'Ann Other: clerk' }]);
		expect(added).toHaveLength(rows.length + 1);
		const saved = changesIn(known, added);
		expect(Object.values(saved.hands!)).toEqual(['Ann Other: clerk: by hand, ink, a hand you have not seen']);
		expect(rowsFor(known, undefined, saved.hands)).toEqual(added);
		expect(withBlank(added.map((row) => (row.who === SOMEONE_NEW ? { ...row, who: NO_ONE } : row)))).toEqual(rows);
	});

	it('gives the author of a sheet someone else made a row of who and nothing else', () => {
		const document = DOCUMENTS.find((candidate) => makerOf(REGISTER, candidate))!;
		const known = knownOf(document.id);
		const rows = rowsFor(known);
		const author = rows.find(({ hand }) => hand === 'body')!;
		expect(author.whoOnly).toBe(true);
		const saved = changesIn(known, rows.map((row) => (row === author ? { ...row, who: 1 } : row)));
		expect(saved).toEqual({ hands: { Author: peopleFor(known, author)[1].label } });
		expect(changesIn(known, rowsFor(known, undefined, saved.hands))).toEqual(saved);
	});

	it('keeps a saved choice the lists no longer hold', () => {
		const known = knownOf('tibbs-note', ['tibbs-note']);
		const made = 'Tibbs, M.: typed, in a way long gone';
		expect(changesIn(known, rowsFor(known, made)).made).toBe(made);
	});
});
