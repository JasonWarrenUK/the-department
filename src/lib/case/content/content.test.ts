import { describe, expect, it } from 'vitest';
import { slipsIn } from '#lib/game/markup.ts';
import { DOCUMENTS, HINTS, LEDGER_CELLS, LIKENESSES, PERSONS, PERSON_NAMES, RELATIONS, SECTIONS, SLIP_BY_ID, WITHHELD_PERSON } from './index';

const marked = new Set(DOCUMENTS.flatMap((document) => slipsIn(`${document.body}\n${document.particulars}`)));

describe('the case content', () => {
	it('marks only slips that exist', () => {
		expect([...marked].filter((id) => !SLIP_BY_ID[id])).toEqual([]);
	});

	it('lets every slip be found in some paper', () => {
		expect(Object.keys(SLIP_BY_ID).filter((id) => !marked.has(id))).toEqual([]);
	});

	it('asks only for answers of the right kind', () => {
		for (const blank of SECTIONS.flatMap((section) => section.blanks)) {
			if (typeof blank.answer === 'string') expect(SLIP_BY_ID[blank.answer]?.kind, blank.id).toBe(blank.kind);
			else expect(blank.kind).toBe('date');
		}
		for (const cell of LEDGER_CELLS) {
			if (cell.state !== 'closed') expect(SLIP_BY_ID[cell.answer as string]?.kind).toBe('place');
		}
	});

	it('uses every blank of a head exactly once in its text', () => {
		for (const section of SECTIONS) {
			const used = [...section.text.matchAll(/\{([a-z0-9-]+)\}/g)].map((match) => match[1]);
			expect(used.sort()).toEqual(section.blanks.map((blank) => blank.id).sort());
		}
	});

	it('shows each likeness in exactly one paper, of a known person', () => {
		const shown = DOCUMENTS.flatMap((document) => document.likenesses ?? []);
		expect(shown.sort()).toEqual(LIKENESSES.map((likeness) => likeness.id).sort());
		for (const likeness of LIKENESSES) expect(PERSONS.some((person) => person.id === likeness.person)).toBe(true);
	});

	it('keeps a personal file for everyone the Registry can establish', () => {
		for (const person of PERSONS) {
			const hasFile = DOCUMENTS.some((document) => document.source.type === 'personal' && document.source.person === person.id);
			expect(hasFile, person.id).toBe(person.id !== WITHHELD_PERSON);
		}
	});

	it('ties strings only between persons who have cards', () => {
		for (const relation of RELATIONS) {
			expect(PERSONS.some((person) => person.id === relation.from)).toBe(true);
			expect(PERSONS.some((person) => person.id === relation.to)).toBe(true);
		}
	});

	it("keeps the clerk's two spellings to papers typed on Machine No. 14", () => {
		const tell = /\b(shew|shewn|shewed|connexions?)\b/i;
		const offenders = DOCUMENTS.filter((document) => tell.test(document.body) && document.face !== 'machine-14').map((document) => document.id);
		expect(offenders).toEqual([]);
		expect(DOCUMENTS.filter((document) => document.face === 'machine-14').every((document) => tell.test(document.body))).toBe(true);
	});

	it("keeps a record in the card index for each of the Department's people and those who answer to it", () => {
		const staff = ['sault', 'hask', 'pell', 'tibbs', 'gribble', 'scrape', 'lanyard', 'bellwether'];
		for (const person of staff) {
			const filed = DOCUMENTS.some(
				(document) => document.source.type === 'index' && document.source.terms.includes(person) && slipsIn(document.body).includes(person)
			);
			expect(filed, person).toBe(true);
		}
	});

	it('keeps a record in the card index for every thing the papers name', () => {
		const filed = (id: string): boolean => DOCUMENTS.some((document) => document.source.type === 'index' && slipsIn(`${document.body}\n${document.particulars}`).includes(id));
		const things = Object.values(SLIP_BY_ID).filter((slip) => slip.kind === 'thing');
		expect(things.filter((slip) => !filed(slip.id)).map((slip) => slip.id)).toEqual([]);
	});

	it('gives every footnote mark in a document its note, numbered in the order the marks come', () => {
		for (const document of DOCUMENTS) {
			// An annotator's footnote answers to the same rule as the author's.
			const lines = document.body.split('\n').map((line) => line.trim().replace(/^!(?:@\d+)? (?=\[\^)/, ''));
			const notes = lines.flatMap((line) => /^\[\^([A-Za-z0-9]+)\]\s/.exec(line)?.[1] ?? []);
			const marks = lines.flatMap((line) => [...line.replace(/^\[\^[A-Za-z0-9]+\]\s/, '').matchAll(/\[\^([A-Za-z0-9]+)\]/g)].map((match) => match[1]));
			expect(notes, document.id).toEqual(marks);
			expect(marks, document.id).toEqual(marks.map((_, index) => String(index + 1)));
		}
	});

	it('never begins the title of a document or a slip with "the"', () => {
		const article = /^"?the /i;
		expect(DOCUMENTS.filter((document) => article.test(document.title)).map((document) => document.id)).toEqual([]);
		expect(Object.values(SLIP_BY_ID).filter((slip) => article.test(slip.label)).map((slip) => slip.id)).toEqual([]);
	});

	it('keeps a service sheet and an issue card for every writing machine, and says who holds one only on its card', () => {
		const byId = Object.fromEntries(DOCUMENTS.map((document) => [document.id, document]));
		for (const machine of [3, 9, 11, 14, 17]) {
			expect(byId[`service-${machine}`], `service-${machine}`).toBeDefined();
			expect(byId[`issue-${machine}`], `issue-${machine}`).toBeDefined();
			// The mender writes given names only: no surname of an officer appears on a service sheet.
			expect(slipsIn(byId[`service-${machine}`].body).filter((id) => SLIP_BY_ID[id].kind === 'person')).toEqual([]);
		}
		expect(slipsIn(byId['machine-register'].body).filter((id) => SLIP_BY_ID[id].kind === 'person')).toEqual([]);
	});

	it('uses the machine from the cupboard for one late paper and no other', () => {
		const typed = DOCUMENTS.filter((document) => document.face === 'machine-17');
		expect(typed.map((document) => document.id)).toEqual(['unsigned-note']);
		expect(typed[0].source).toEqual({ type: 'box', box: 3 });
	});

	it('gives the full name of no machine-holder outright', () => {
		const everything = DOCUMENTS.map((document) => document.body).join('\n');
		for (const full of ['Barnaby Hask', 'HASK, Barnaby', 'Octavia Pell', 'PELL, Octavia', 'Dunmow Tibbs', 'TIBBS, Dunmow']) expect(everything.includes(full), full).toBe(false);
	});

	it('keeps an entry in the Nomenclatorial Register for every house, filed under the surname and saying nothing of its people', () => {
		const entries = DOCUMENTS.filter((document) => document.shelf === 'Nomenclatorial Register' && document.id !== 'names-registry');
		const filed = (surname: string): boolean => entries.some((document) => document.source.type === 'index' && document.source.terms.includes(surname));
		// A name taken by deed is entered under the house it was taken from, so it has no entry of its own.
		const byDeed = ['Ambrose'];
		const surnames = [...new Set(Object.values(PERSON_NAMES).map((name) => name.surname))].filter((surname) => !byDeed.includes(surname));
		expect(surnames.filter((surname) => !filed(surname.toLowerCase()))).toEqual([]);
		expect(byDeed.filter((surname) => filed(surname.toLowerCase()))).toEqual([]);
		for (const document of entries) {
			const marked = slipsIn(document.body).map((id) => SLIP_BY_ID[id]);
			expect(marked.filter((slip) => slip.kind === 'person' || slip.kind === 'post').map((slip) => slip.id), document.id).toEqual([]);
			expect(marked.some((slip) => slip.kind === 'body'), document.id).toBe(true);
		}
		const givenNames = Object.values(PERSON_NAMES).flatMap((name) => (name.given && name.given !== '{given}' ? [name.given] : []));
		for (const document of entries.filter((candidate) => candidate.id !== 'names-register')) {
			expect(givenNames.filter((given) => document.body.includes(given)), document.id).toEqual([]);
		}
	});

	it("gives the same tallies on the Nomenclatorial Register card as are pencilled on the Edict of Nomenclatorial Parity", () => {
		const act = DOCUMENTS.find((document) => document.id === 'names-act-summary')!.body;
		const card = DOCUMENTS.find((document) => document.id === 'names-registry')!.body;
		const pencilled = (label: string): string => new RegExp(`${label}: (\\d+)`).exec(act)![1];
		expect(card).toContain(`Old Names Standardised: ${pencilled('Old names standardised to date')}`);
		expect(card).toContain(`New Names Resulting: ${pencilled('New names resulting')}`);
		expect(card).toContain(`Standardisations Outstanding: ${pencilled('Outstanding standardisations')}`);
		// The houses in the case that were standardised are a handful of that number.
		const standardised = DOCUMENTS.filter((document) => document.shelf === 'Nomenclatorial Register' && /Standardised: RY \d+/.test(document.body));
		// The Act is of RY 4 and uptake was slow: none of them conformed in its first year.
		for (const document of standardised) expect(Number(/Standardised: RY (\d+)/.exec(document.body)![1]), document.id).toBeGreaterThan(4);
		expect(standardised).toHaveLength(3);
		expect(standardised.length).toBeLessThanOrEqual(Number(pencilled('Old names standardised to date')));
	});

	it('offers hints only for units that exist', () => {
		const units = new Set(['general', 'board', 'ledger', ...SECTIONS.map((section) => section.id)]);
		expect(HINTS.filter((hint) => !units.has(hint.unit))).toEqual([]);
	});

	it('holds to the house style: no em-dashes anywhere in the papers', () => {
		const everything = JSON.stringify([DOCUMENTS, SECTIONS, HINTS]);
		expect(everything.includes('—')).toBe(false);
	});
});
