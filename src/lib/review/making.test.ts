import { describe, expect, it } from 'vitest';
import { REGISTER } from '../../../docs/SPOILERS-authors';
import * as fixtures from '../../../tests/fixtures/hand-names';
import { DOCUMENT_BY_ID, DOCUMENTS, FACE_FLAWS } from '#lib/case/content/index.ts';
import type { DocumentForm } from '#lib/case/types.ts';
import { newSave, type Save } from '#lib/game/logic.ts';
import { UNKNOWN_HAND } from './hand-names';
import { authorshipOf, creditsFor, makerOf } from './hands';
import { choiceOf, describeMaking, formsKnown, makersKnown, makingOf, sameWay, waysKnown } from './making';

const reading = (...ids: string[]): Save => ({ ...newSave(), read: ids });
const everything = (): Save => reading(...DOCUMENTS.map(({ id }) => id));
const makers = (save: Save, id: string) => makersKnown(save, fixtures.tokens, REGISTER, DOCUMENT_BY_ID[id]);
const ways = (save: Save, id: string, form: DocumentForm) => waysKnown(save, REGISTER, makers(save, id)[0], DOCUMENT_BY_ID[id], form);

describe('choosing how a document was made', () => {
	it('tells five ways of Tibbs making a document apart', () => {
		const save = everything();
		const tibbs = makers(save, 'tibbs-note')[0];
		const choices = (['hand', 'typed', 'print'] as const).flatMap((form) => waysKnown(save, REGISTER, tibbs, DOCUMENT_BY_ID['tibbs-note'], form)).filter(({ face }) => face !== 'unseen').map((way) => makingOf(tibbs, way));
		const five = [
			{ author: 'tibbs', form: 'hand', face: 'neat' },
			{ author: 'tibbs', form: 'typed', face: 'machine-11' },
			{ author: 'tibbs', form: 'typed', face: 'machine-14' },
			{ author: 'tibbs', form: 'print', face: 'fount-crake' },
			{ author: 'tibbs', form: 'print', face: 'fount-plain' }
		];
		for (const making of five) expect(choices).toContainEqual(making);
		const register = { ...REGISTER, documents: { ...REGISTER.documents, test: { body: 'tibbs' } } };
		const materials = choices.map((making) => creditsFor(register, { id: 'test', body: 'Text.', ...making })[0].material);
		expect(new Set(materials).size).toBe(choices.length);
	});

	it('starts every document as it is now, whatever little the player has read', () => {
		for (const save of [everything(), undefined]) {
			for (const document of DOCUMENTS) {
				const known = save ?? reading(document.id);
				const [current] = makers(known, document.id);
				expect(current.author, document.id).toBe(makerOf(REGISTER, document) ?? authorshipOf(REGISTER, document.id)!.body);
				expect(formsKnown(known, REGISTER, current, document), document.id).toContain(document.form);
				expect(waysKnown(known, REGISTER, current, document, document.form).filter((way) => sameWay(way, document)), document.id).toHaveLength(1);
			}
		}
	});

	it('offers only machines, presses and people met in what has been read', () => {
		const save = reading('tibbs-note');
		expect(makers(save, 'tibbs-note').map(({ author }) => author)).toEqual(['tibbs']);
		expect(formsKnown(save, REGISTER, makers(save, 'tibbs-note')[0], DOCUMENT_BY_ID['tibbs-note'])).toEqual(['hand']);
		const more = reading('tibbs-note', 'hask-schedule');
		expect(ways(more, 'tibbs-note', 'typed').map(({ face }) => face)).toEqual(['machine-9']);
		expect(ways(more, 'tibbs-note', 'print')).toEqual([]);
		expect(makers(more, 'tibbs-note').map(({ author }) => author)).toContain('hask');
	});

	it('offers a machine whose service sheet has been read, though no sheet typed on it has', () => {
		const typed = (...ids: string[]): string[] => ways(reading('tibbs-note', ...ids), 'tibbs-note', 'typed').map(({ face }) => face);
		expect(typed()).not.toContain('machine-11');
		expect(typed('service-11')).toEqual(['machine-11']);
	});

	it('offers someone no handwriting of theirs that has not been seen', () => {
		const [current] = makers(reading('hask-schedule'), 'hask-schedule');
		expect(current.hands).toEqual([]);
		const pencilOnly = makers(reading('post4-faces'), 'post4-faces')[0];
		expect(pencilOnly.hands.map(({ medium }) => medium)).toEqual(['pencil-soft']);
	});

	it('lets anyone write by hand, in their own hand once their notes have been seen', () => {
		const notes = makers(reading('exam-loake', 'exam-nell', 'names-register', 'minute'), 'minute').find(({ label }) => label === 'H.');
		expect(notes?.hands.map(({ face }) => face)).toEqual(['backhand']);
		const typedOnly = ways(reading('hask-memo'), 'hask-memo', 'hand');
		expect(typedOnly.map(({ face }) => face)).toEqual(['unseen', 'unseen']);
		for (const document of DOCUMENTS) expect(formsKnown(reading(document.id), REGISTER, makers(reading(document.id), document.id)[0], document), document.id).toContain('hand');
		// A signature is in the same hand as the letters, so it is one choice and not two.
		const dean = makers(reading('referral', 'committee-minute'), 'committee-minute')[0];
		expect(dean.hands).toHaveLength(1);
	});

	it('keeps a cover name apart from the person until the player has joined them', () => {
		const save = reading('post-uncle', 'committee-minute');
		const apart = makers(save, 'committee-minute').filter(({ author }) => author === 'thackaberry');
		expect(apart).toHaveLength(2);
		save.slips.push('uncle', 'thackaberry');
		save.links.uncle = 'thackaberry';
		expect(makers(save, 'committee-minute').filter(({ author }) => author === 'thackaberry')).toHaveLength(1);
	});

	it('finds every choice again from the words alone, so that no id need be saved', () => {
		const save = everything();
		const document = DOCUMENT_BY_ID['tibbs-note'];
		for (const [makerAt, maker] of makers(save, document.id).entries()) {
			for (const form of formsKnown(save, REGISTER, maker, document)) {
				for (const [wayAt, way] of waysKnown(save, REGISTER, maker, document, form).entries()) {
					expect(choiceOf(save, fixtures.tokens, REGISTER, document, describeMaking(maker, way))).toEqual({ makerAt, form, wayAt });
				}
			}
		}
		const asNow = { makerAt: 0, form: 'hand', wayAt: 0 };
		expect(choiceOf(save, fixtures.tokens, REGISTER, document)).toEqual(asNow);
		expect(choiceOf(save, fixtures.tokens, REGISTER, document, 'Nobody: typed, badly')).toEqual(asNow);
	});

	it('names no machine, owner or printer, offers no unknown hand but the present one, and never shows two choices alike', () => {
		const save = everything();
		for (const document of DOCUMENTS) {
			const known = makers(save, document.id);
			expect(known.slice(1).map(({ label }) => label)).not.toContain(UNKNOWN_HAND);
			expect(new Set(known.map(({ label }) => label)).size, document.id).toBe(known.length);
			for (const form of ['hand', 'typed', 'print'] as const) {
				const labels = waysKnown(save, REGISTER, known[0], document, form).map(({ label }) => label);
				expect(new Set(labels).size, `${document.id}: ${labels}`).toBe(labels.length);
				for (const label of labels) expect(label).not.toMatch(/Machine No|Crake|Hask|Tibbs|Sault/);
			}
		}
	});

	it('draws a fault on every machine but the flawless one and the one of another pattern', () => {
		const faultless = Object.keys(REGISTER.means).filter((face) => REGISTER.means[face].form === 'typed' && !FACE_FLAWS[face]);
		expect(faultless).toEqual(['machine-3', 'machine-committee']);
	});
});
