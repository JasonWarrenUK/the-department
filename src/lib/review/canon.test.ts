import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/canon';
import { DOCUMENTS, SLIP_BY_ID } from '#lib/case/content/index.ts';
import { newSave, slipsOfDocument } from '#lib/game/logic.ts';
import { NAME_PATTERN, canRename, canonItems } from './canon';
import { allowed } from './canon-desk';
import { renameCorrections, renameSource, renameText } from './rename';

const reading = (...ids: string[]) => ({ ...newSave(), read: ids });

describe('the names the canon verifier shows', () => {
	it('shows none to a player who has read nothing', () => {
		expect(canonItems(newSave(), fixtures.tokens)).toEqual([]);
	});

	it('shows only names, lines and other forms from what has been read', () => {
		for (const document of DOCUMENTS) {
			const items = canonItems(reading(document.id), fixtures.tokens);
			const known = slipsOfDocument(document.id);
			for (const item of items) {
				expect([...known, ...(document.docket ? [item.slip] : [])], document.id).toContain(item.slip);
				expect(item.places.every((place) => place.title === document.title)).toBe(true);
			}
		}
	});

	it('does not say more of a person than the player has marked', () => {
		const person = canonItems(reading('garrick-file'), fixtures.tokens).find((item) => item.slip === 'hask');
		expect(person?.name).toBe('Mr Hask');
		expect(person?.direct).toBe(false);
	});

	it('leaves people, posts, houses, machines and common words to be done by hand', () => {
		for (const id of ['hask', 'curate', 'house-hask', 'machine-9', 'registry', 'crakes-yard', 'ambrose-sault']) expect(canRename(SLIP_BY_ID[id]), id).toBe(false);
		for (const id of ['names-act', 'treason-act', 'barricade-medal']) expect(canRename(SLIP_BY_ID[id]), id).toBe(true);
	});
});

describe('changing a name', () => {
	it('changes it in titles, marks, capitals and search words, and nothing that only resembles it', () => {
		const changed = renameSource(fixtures.source, fixtures.rename);
		expect(changed).toContain("title: 'Clerk\\'s Act, RY 4'");
		expect(changed).toContain("[[names-act|CLERK'S ACT]]");
		expect(changed).toContain("Under the [[names-act|Clerk's Act]], and the Names Acts.");
		expect(changed).toContain(`terms: ["clerk act", "clerk act of year four", 'names']`);
		expect(changed).toContain("id: 'names-act'");
		expect(changed).toContain("from './Names Act'");
	});

	it('lets the card be found by its new name where it was found by parts of the old', () => {
		expect(renameSource(fixtures.partial, fixtures.rename)).toContain(`['names', "clerk act"]`);
	});

	it('changes another form of a name only where it is marked so', () => {
		expect(renameText('[[a|the Act]] the Act [[b|the Act]]', { slip: 'a', from: 'the Act', to: 'the Law', form: true })).toBe('[[a|the Law]] the Act [[b|the Act]]');
	});

	it('carries it into the saved reviews, and leaves notes and other reviews alone', () => {
		const after = JSON.parse(renameCorrections(fixtures.corrections, fixtures.rename, '2'));
		expect(after.a).toEqual({ original: "The Clerk's Act.", note: 'Names Act', updated: '2' });
		expect(after.b.updated).toBe('1');
	});

	it('refuses a name that could be code or markup, that is in use, or for the wrong thing', () => {
		for (const name of ['a`b', '${x}', '[[x|y]]', 'a"b', 'a\\b', '{given}', 'a\nb', ' ', '']) expect(NAME_PATTERN.test(name), name).toBe(false);
		const label = SLIP_BY_ID['names-act'].label;
		expect(allowed({ slip: 'names-act', from: label, to: 'Some Quite New Act' })).toBe(true);
		expect(allowed({ slip: 'names-act', from: label, to: SLIP_BY_ID['treason-act'].label })).toBe(false);
		expect(allowed({ slip: 'names-act', from: 'Something Else', to: 'Some Quite New Act' })).toBe(false);
		expect(allowed({ slip: 'hask', from: SLIP_BY_ID.hask.label, to: 'Some Quite New Man' })).toBe(false);
	});
});
