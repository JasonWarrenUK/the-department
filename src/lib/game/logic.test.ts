import { describe, expect, it } from 'vitest';
import { DOCUMENTS, LEDGER_CELLS, LEDGER_SECTION, PERSONS, PERSON_BY_ID, RELATIONS, RETURNS, SECTIONS, WITHHELD_PERSON } from '#lib/case/content/index.ts';
import * as fixtures from '../../../tests/fixtures/logic';
import { HINTS, IDENTITIES, SECTION_BY_ID, SIDE_IDENTITIES, SIDE_RETURNS, SLIPS, hintRegister, nameLevel, personLabel } from '#lib/case/content/index.ts';
import * as logic from './logic';
import type { Save, Verdict } from './logic';
import { slipLabel } from './markup';

describe('the whole file', () => {
	it('can be closed by an honest clerk using only what the papers give', () => {
		const save = fixtures.startedSave();
		fixtures.playThrough(save);

		expect(save.countersigned).toEqual(SECTIONS.map((section) => section.id));
		expect(save.ledgerSigned).toBe(true);
		expect(save.ended).toBe(true);
		expect(DOCUMENTS.filter((document) => !save.pulled.includes(document.id)).map((document) => document.id)).toEqual([]);

		const established = save.cards.filter((card) => card.locked).map((card) => logic.cardPerson(card));
		expect(new Set(established)).toEqual(new Set(PERSONS.map((person) => person.id)));
		expect(save.strings.filter((string) => string.locked)).toHaveLength(RELATIONS.length);
	});

	it('issues heads one at a time and holds the fifth until Schedule A is signed', () => {
		const save = fixtures.startedSave();
		expect(logic.issuedSections(save)).toEqual(['s1']);
		save.countersigned.push('s1', 's2', 's3', 's4');
		expect(logic.issuedSections(save)).toEqual(['s1', 's2', 's3', 's4']);
		save.ledgerSigned = true;
		expect(logic.issuedSections(save)).toContain('s5');
	});
});

describe('the Registrar', () => {
	const fill = (save: logic.Save, head: number): void => {
		for (const blank of SECTIONS[head].blanks) save.report[blank.id] = blank.answer;
	};

	it('returns a head with no sentence filled', () => {
		const save = fixtures.startedSave();
		expect(logic.submitSection(save, 's1').outcome).toBe('incomplete');
	});

	it('ticks a part that is right and fixes it, without waiting for the rest', () => {
		const save = fixtures.startedSave();
		save.countersigned.push('s1');
		for (const id of ['s2-comp', 's2-comp-post', 's2-office']) save.report[id] = SECTIONS[1].blanks.find((blank) => blank.id === id)!.answer;
		const verdict = logic.submitSection(save, 's2');
		expect(verdict).toMatchObject({ outcome: 'progress', ticked: 1 });
		expect(verdict.note).toContain('1 of 3 now stand');
		expect(save.ticked.sort()).toEqual(['s2-comp', 's2-comp-post', 's2-office']);
		expect(save.countersigned).toEqual(['s1']);
	});

	it('takes back the ticks of a part that an older save holds too much of to settle the rest together', () => {
		for (const section of SECTIONS) {
			for (const part of logic.partsOf(section)) {
				const ids = part.map((blank) => blank.id);
				// Every way of holding the first or the last few gaps of the part and no others.
				for (let held = 0; held <= ids.length; held += 1) {
					for (const ticks of [ids.slice(0, held), ids.slice(ids.length - held)]) {
						const save = fixtures.startedSave();
						save.ticked = [...ticks, 'a-gap-the-case-no-longer-has'];
						for (const id of ids) save.report[id] = 'written';
						logic.mendParts(save);
						const left = ids.filter((id) => !save.ticked.includes(id)).length;
						expect(left === 0 || left >= 3, `${section.id}: ${held} of ${ids.length}`).toBe(true);
						// A part that could still be settled together keeps its ticks, and nothing written is lost.
						if (held === ids.length || ids.length - held >= 3) expect(save.ticked).toEqual([...ticks, 'a-gap-the-case-no-longer-has']);
						for (const id of ids) expect(save.report[id]).toBe('written');
					}
				}
			}
		}
		const signed = fixtures.startedSave();
		const half = logic.partsOf(SECTIONS[0])[0].slice(1).map((blank) => blank.id);
		signed.countersigned.push(SECTIONS[0].id);
		signed.ticked = [...half];
		logic.mendParts(signed);
		expect(signed.ticked).toEqual(half);
	});

	it('clears the note under a Finding or Schedule A whose ticks were taken back, and keeps it otherwise', () => {
		const [first, second] = SECTIONS;
		const mended = fixtures.startedSave();
		mended.ticked = logic.partsOf(first)[0].slice(1).map((blank) => blank.id);
		mended.returns[first.id] = 'a note that counted the parts';
		mended.returns[second.id] = 'a note on a Finding left alone';
		mended.ledgerRows = ['sub-d', 'penhallow'];
		mended.returns.ledger = 'a note that counted the rows';
		logic.mendParts(mended);
		expect(mended.returns).toEqual({ [second.id]: 'a note on a Finding left alone' });

		const whole = fixtures.startedSave();
		whole.ticked = logic.partsOf(first)[0].map((blank) => blank.id);
		whole.returns[first.id] = 'a note that still holds';
		whole.ledgerRows = ['sub-d', 'penhallow', 'sub-f'];
		whole.returns.ledger = 'a note that still holds';
		logic.mendParts(whole);
		expect(whole.returns).toEqual({ [first.id]: 'a note that still holds', ledger: 'a note that still holds' });
	});

	it('takes back the rows of a part of Schedule A that an older save holds too much of', () => {
		for (const part of logic.ledgerParts()) {
			for (let held = 0; held <= part.length; held += 1) {
				const save = fixtures.startedSave();
				save.ledgerRows = part.slice(0, held);
				logic.mendParts(save);
				const open = (row: string): number => LEDGER_CELLS.filter((cell) => cell.row === row && cell.state === 'open').length;
				const left = part.filter((row) => !save.ledgerRows.includes(row)).reduce((sum, row) => sum + open(row), 0);
				expect(left === 0 || left >= 3, `${part.join()}: ${held}`).toBe(true);
			}
		}
		const signed = fixtures.startedSave();
		signed.ledgerSigned = true;
		signed.ledgerRows = ['sub-d'];
		logic.mendParts(signed);
		expect(signed.ledgerRows).toEqual(['sub-d']);
	});

	it('never settles fewer than three gaps at once, in any head or in the schedule', () => {
		for (const section of SECTIONS) {
			const parts = logic.partsOf(section);
			expect(parts.flat().length).toBe(section.blanks.length);
			for (const part of parts) expect(part.length, section.id).toBeGreaterThanOrEqual(3);
		}
		expect(logic.ledgerParts()).toEqual([['crake'], ['nell'], ['fenn'], ['sub-d', 'penhallow', 'sub-f']]);
		const save = fixtures.startedSave();
		save.report['s1-alias'] = 'wick';
		expect(logic.submitSection(save, 's1')).toMatchObject({ outcome: 'incomplete', ticked: 0 });
		expect(save.ticked).toEqual([]);
	});

	it('gives every alias one identity, stated by a Finding or ruled on from the notebook (Jason, 2026-12-10)', () => {
		const stated = IDENTITIES.map((identity) => identity.alias);
		const side = SIDE_IDENTITIES.map((identity) => identity.alias);
		expect(new Set(side).size).toBe(side.length);
		for (const slip of SLIPS.filter((candidate) => candidate.kind === 'alias')) {
			expect(Number(stated.includes(slip.id)) + Number(side.includes(slip.id)), slip.id).toBe(1);
		}
		for (const identity of SIDE_IDENTITIES) {
			const kind = SLIPS.find((slip) => slip.id === identity.is)?.kind;
			expect(logic.LINKABLE_KINDS, identity.is).toContain(kind);
			expect(kind, identity.is).not.toBe('alias');
		}
	});

	it('rules on the notebook only three identities or more at once, all or none, and needs none of them', () => {
		const free = SIDE_IDENTITIES.filter((identity) => !logic.heldIdentity(fixtures.startedSave(), identity));
		const [one, two, three, four] = free;
		const mark = (save: Save, identities: { alias: string; is: string }[]): void => {
			for (const identity of identities) {
				save.slips.push(identity.alias, identity.is);
				logic.linkSlips(save, identity.alias, identity.is);
			}
		};

		const save = fixtures.startedSave();
		expect(logic.submitIdentities(save)).toMatchObject({ outcome: 'incomplete', note: RETURNS.incomplete, ticked: 0 });
		mark(save, [one, two]);
		expect(logic.submitIdentities(save)).toMatchObject({ outcome: 'incomplete', note: RETURNS.incomplete, ticked: 0 });
		expect(logic.inkedIdentities(save)).toEqual({});
		mark(save, [three]);
		expect(logic.submitIdentities(save)).toMatchObject({ outcome: 'progress', note: SIDE_RETURNS.reconciled, ticked: 3 });
		expect(logic.inkedIdentities(save)).toEqual(Object.fromEntries([one, two, three].map((identity) => [identity.alias, identity.is])));
		mark(save, [four]);
		expect(logic.submitIdentities(save)).toMatchObject({ outcome: 'incomplete', ticked: 0 });
		expect(save.reconciled).not.toContain(four.alias);

		const wrong = (among: number, mistaken: number[]): Verdict => {
			const attempt = fixtures.startedSave();
			mark(attempt, free.slice(0, among));
			for (const index of mistaken) logic.linkSlips(attempt, free[index].alias, free[index].is === 'tibbs' ? 'pell' : 'tibbs');
			const verdict = logic.submitIdentities(attempt);
			expect(attempt.reconciled).toEqual([]);
			return verdict;
		};
		const notes = [wrong(3, [0]), wrong(3, [2]), wrong(3, [0, 1, 2]), wrong(5, [4]), wrong(5, [0, 3])];
		for (const verdict of notes) expect(verdict).toEqual({ outcome: 'returned', note: RETURNS.amiss, released: [], ticked: 0 });

		const closed = fixtures.startedSave();
		fixtures.playThrough(closed);
		expect(closed.ended).toBe(true);
		expect(closed.reconciled).toEqual([]);
	});

	it('does not rule from the notebook on an identity that a Finding still open asks for', () => {
		const answers = (sectionId: string): string[] => SECTION_BY_ID[sectionId].blanks.flatMap((blank) => (typeof blank.answer === 'string' ? [blank.answer] : []));
		for (const identity of SIDE_IDENTITIES) {
			const asking = SECTIONS.filter((section) => answers(section.id).includes(identity.is)).map((section) => section.id);
			const save = fixtures.startedSave();
			expect(logic.heldIdentity(save, identity), identity.alias).toBe(asking.length > 0);
			save.countersigned.push(...asking.slice(0, -1));
			expect(logic.heldIdentity(save, identity), identity.alias).toBe(asking.length > 0);
			save.countersigned.push(...asking.slice(-1));
			expect(logic.heldIdentity(save, identity), identity.alias).toBe(false);
		}

		const start = fixtures.startedSave();
		const held = SIDE_IDENTITIES.filter((identity) => logic.heldIdentity(start, identity));
		const free = SIDE_IDENTITIES.filter((identity) => !logic.heldIdentity(start, identity));
		const save = fixtures.startedSave();
		for (const identity of [...held.slice(0, 3), ...free.slice(0, 2)]) {
			save.slips.push(identity.alias, identity.is);
			logic.linkSlips(save, identity.alias, identity.is);
		}
		expect(logic.submitIdentities(save)).toMatchObject({ outcome: 'incomplete', note: `${SIDE_RETURNS.withheld} ${SIDE_RETURNS.few}`, ticked: 0 });
		const third = free[2];
		save.slips.push(third.alias, third.is);
		logic.linkSlips(save, third.alias, third.is);
		expect(logic.submitIdentities(save)).toMatchObject({ outcome: 'progress', note: `${SIDE_RETURNS.withheld} ${SIDE_RETURNS.reconciled}`, ticked: 3 });
		for (const identity of held.slice(0, 3)) expect(save.reconciled).not.toContain(identity.alias);

		const cover = IDENTITIES[0];
		const stated = fixtures.startedSave();
		stated.slips.push(cover.alias, cover.is);
		logic.linkSlips(stated, cover.alias, cover.is);
		expect(logic.submitIdentities(stated)).toMatchObject({ outcome: 'incomplete', note: SIDE_RETURNS.withheld, ticked: 0 });
		expect(logic.inkedIdentities(stated)).toEqual({});
	});

	it('does not send up a link that ends at another alias', () => {
		const free = SIDE_IDENTITIES.filter((identity) => !logic.heldIdentity(fixtures.startedSave(), identity));
		const save = fixtures.startedSave();
		for (const identity of free.slice(0, 4)) save.slips.push(identity.alias, identity.is);
		logic.linkSlips(save, free[0].alias, free[0].is);
		logic.linkSlips(save, free[1].alias, free[1].is);
		logic.linkSlips(save, free[2].alias, free[3].alias);
		expect(logic.submitIdentities(save)).toMatchObject({ outcome: 'incomplete', note: RETURNS.incomplete, ticked: 0 });
		expect(save.reconciled).toEqual([]);
	});

	it('gives a part one note, however many of its points are wrong and whichever they are', () => {
		SECTIONS.forEach((section, head) => {
			for (const part of logic.partsOf(section)) {
				const notes = part.flatMap((_, first) =>
					part.slice(first).map((_, extra) => {
						const save = fixtures.startedSave();
						save.countersigned.push(...SECTIONS.slice(0, head).map((earlier) => earlier.id));
						save.ledgerSigned = true;
						fill(save, head);
						for (const blank of part.slice(first, first + extra + 1)) {
							save.report[blank.id] = typeof blank.answer === 'string' ? 'no-such-slip' : { month: 1, day: 1 };
						}
						const verdict = logic.submitSection(save, section.id);
						for (const blank of part) expect(save.ticked, blank.id).not.toContain(blank.id);
						return verdict.note;
					})
				);
				expect(new Set(notes).size, section.id).toBe(1);
				expect(notes[0], section.id).toContain(RETURNS.amiss);
			}
		});
	});

	it('countersigns when every part stands, and sends down the next box', () => {
		const save = fixtures.startedSave();
		fill(save, 0);
		const verdict = logic.submitSection(save, 's1');
		expect(verdict.outcome).toBe('countersigned');
		expect(verdict.released).toContain('hask-schedule');
		expect(logic.issuedSections(save)).toEqual(['s1', 's2']);
	});

	it('will not take a later head out of turn', () => {
		const save = fixtures.startedSave();
		fill(save, 6);
		expect(logic.submitSection(save, 's7').outcome).toBe('incomplete');
		expect(save.ended).toBe(false);
	});

	it('ticks Schedule A a few rows at a time', () => {
		const save = fixtures.startedSave();
		save.countersigned.push('s1', 's2', 's3');
		save.ledger['sub-f@19'] = 'bleed-bridge';
		save.ledger['sub-f@20'] = 'st-vanes';
		expect(logic.submitLedger(save)).toMatchObject({ outcome: 'incomplete', ticked: 0 });
		save.ledger['crake@19'] = 'crakes-yard';
		save.ledger['crake@20'] = 'crakes-yard';
		save.ledger['crake@21'] = 'ram-retort';
		expect(logic.submitLedger(save)).toMatchObject({ outcome: 'progress', ticked: 1 });
		expect(save.ledgerRows).toEqual(['crake']);
		expect(save.ledgerSigned).toBe(false);
	});

	it('gives a part of Schedule A with three cells one note, however many are wrong', () => {
		const cells = ['crake@19', 'crake@20', 'crake@21'];
		const notes = [1, 2, 3].map((mistakes) => {
			const save = fixtures.startedSave();
			save.countersigned.push('s1', 's2', 's3');
			save.ledger['crake@19'] = 'crakes-yard';
			save.ledger['crake@20'] = 'crakes-yard';
			save.ledger['crake@21'] = 'ram-retort';
			for (const cell of cells.slice(0, mistakes)) save.ledger[cell] = 'no-such-place';
			const verdict = logic.submitLedger(save);
			expect(save.ledgerRows).toEqual([]);
			return verdict.note;
		});
		expect(new Set(notes).size).toBe(1);
		expect(notes[0]).toContain(RETURNS.amiss);
	});
});

describe('Mr Tibbs', () => {
	it('words a hint by how many had been asked for before it, growing curt as his manner does', () => {
		expect([0, 5, 6, 11, 12, 40].map((asked) => hintRegister(asked))).toEqual([0, 0, 1, 1, 2, 2]);
		for (const topic of HINTS) for (const tier of topic.tiers) expect(tier[2].length, topic.id).toBeLessThanOrEqual(tier[0].length);
	});
});

describe('blank cards', () => {
	it('stands in for a person with no face, carries strings, and is never established', () => {
		const save = fixtures.startedSave();
		logic.readDocument(save, 'lanyard');
		logic.pinLikeness(save, 'lk-loake');
		const face = save.cards[0].id;
		const blank = logic.addBlankCard(save);
		expect(logic.tieString(save, blank, face, 'parent')).toBe(true);
		save.cards[1].name = 'loake';
		expect(logic.confirmBoard(save).persons).toEqual([]);
		expect(logic.removeBlankCard(save, face)).toBe(false);
		expect(logic.removeBlankCard(save, blank)).toBe(true);
		expect(save.strings).toEqual([]);
	});

	it('keeps its strings when it is joined to the face it turned out to be', () => {
		const save = fixtures.startedSave();
		save.cards = [
			{ id: 'a', likenesses: ['lk-a'], locked: false, x: 0, y: 0 },
			{ id: 'b', likenesses: ['lk-b'], locked: false, x: 0, y: 0 }
		];
		const blank = logic.addBlankCard(save);
		logic.tieString(save, blank, 'b', 'parent');
		expect(logic.mergeCards(save, blank, 'a')).toBe(true);
		expect(save.strings).toMatchObject([{ from: 'a', to: 'b', type: 'parent' }]);
	});
});

describe('tidying the board', () => {
	const pinned = (): logic.Save => {
		const save = fixtures.startedSave();
		save.cards = Array.from({ length: 9 }, (_, index) => ({ id: `c${index}`, likenesses: [`l${index}`], locked: false, x: 0, y: 0 }));
		return save;
	};
	const places = (save: logic.Save): string[] => save.cards.map((card) => `${card.x},${card.y}`);
	const apart = (save: logic.Save, a: string, b: string): number => {
		const [from, to] = [a, b].map((id) => save.cards.find((card) => card.id === id)!);
		return Math.abs(from.x - to.x) / 232 + Math.abs(from.y - to.y) / 400;
	};

	it('never leaves two cards in one place', () => {
		const save = pinned();
		save.strings = [
			{ id: 's1', from: 'c0', to: 'c8', type: 'parent', locked: false },
			{ id: 's2', from: 'c8', to: 'c4', type: 'lodges', locked: false },
			{ id: 's3', from: 'c2', to: 'c6', type: 'employs', locked: false }
		];
		logic.tidyBoard(save, 3);
		expect(new Set(places(save)).size).toBe(9);
	});

	it('brings tied cards next to one another', () => {
		const save = pinned();
		save.strings = [
			{ id: 's1', from: 'c0', to: 'c8', type: 'parent', locked: false },
			{ id: 's2', from: 'c8', to: 'c4', type: 'lodges', locked: false },
			{ id: 's3', from: 'c2', to: 'c6', type: 'employs', locked: false }
		];
		logic.tidyBoard(save, 3);
		expect(apart(save, 'c0', 'c8')).toBe(1);
		expect(apart(save, 'c8', 'c4')).toBe(1);
		expect(apart(save, 'c2', 'c6')).toBe(1);
	});

	it('lays plain rows when no string is tied', () => {
		const save = pinned();
		logic.tidyBoard(save, 3);
		expect(places(save).slice(0, 4)).toEqual(['12,12', '244,12', '476,12', '12,412']);
	});
});

describe('the Registry', () => {
	const ids = (documents: { id: string }[]): string[] => documents.map((document) => document.id);

	it('finds a head whatever its case, article or possessive, and inside a fuller phrase', () => {
		const save = fixtures.startedSave();
		expect(ids(logic.searchIndex(save, ' Canon Laid. ').found)).toEqual(['allocation']);
		expect(ids(logic.searchIndex(save, 'The Quillet').withdrawn)).toEqual(['lodge-book']);
		expect(ids(logic.searchIndex(save, 'Josiah Crake').found)).toEqual(['licence-register', 'names-crake']);
		expect(ids(logic.searchIndex(save, "Crake's yard").found)).toEqual(['licence-register', 'names-crake']);
		expect(ids(logic.searchIndex(save, 'canon laid paper').found)).toEqual(['allocation']);
	});

	it('leaves a card on the counter for what it finds and remembers what was asked', () => {
		const save = fixtures.startedSave();
		expect(logic.searchIndex(save, 'canon laid').dealt).toBe(1);
		logic.searchIndex(save, 'nonsense');
		expect(save.pulled).not.toContain('allocation');
		expect(save.indexCards).toEqual([{ term: 'canon laid', document: 'allocation' }]);
		expect(save.searches).toEqual([
			{ term: 'nonsense', found: 0 },
			{ term: 'canon laid', found: 1 }
		]);
	});

	it('keeps a card through later searches and sends the document up only when the card is taken', () => {
		const save = fixtures.startedSave();
		logic.searchIndex(save, 'canon laid');
		logic.searchIndex(save, 'marl');
		expect(logic.searchIndex(save, 'diocese').dealt).toBe(0);
		expect(save.indexCards.map((card) => card.document)).toEqual(['allocation', 'pension-list', 'names-marl']);
		expect(logic.takeIndexCard(save, 'allocation')).toEqual(['allocation']);
		expect(save.pulled).toContain('allocation');
		expect(save.indexCards.map((card) => card.document)).toEqual(['pension-list', 'names-marl']);
		expect(logic.searchIndex(save, 'canon laid')).toMatchObject({ dealt: 0, waiting: 0 });
		expect(logic.searchIndex(save, 'marl')).toMatchObject({ dealt: 0, waiting: 2 });
		expect(save.indexCards).toHaveLength(2);
	});

	it("turns up the clerk's own entry in the Nomenclatorial Register under the surname, and holds it back", () => {
		const save = fixtures.startedSave();
		const result = logic.searchIndex(save, 'Sault');
		expect(ids(result.found)).toEqual(['staff-sault']);
		expect(ids(result.withdrawn)).toEqual(['names-register']);
		expect(logic.takeIndexCard(save, 'names-register')).toEqual([]);
		// The register itself answers to its own name with one card, not with every entry in it.
		expect(ids(logic.searchIndex(save, 'Nomenclatorial Register').found)).toEqual(['names-registry']);
	});

	it('will not give up a withdrawn card until its section is countersigned', () => {
		const save = fixtures.startedSave();
		logic.searchIndex(save, '4417');
		expect(logic.takeIndexCard(save, 'names-register')).toEqual([]);
		expect(save.indexCards).toHaveLength(1);
		save.countersigned.push('s5');
		expect(logic.takeIndexCard(save, 'names-register')).toEqual(['names-register']);
	});

	it('never tells a person slip that nothing is filed, however much of the name the slip shows', () => {
		const nothing: string[] = [];
		for (const slip of SLIPS.filter((candidate) => candidate.kind === 'person')) {
			for (const level of [0, 1, 2] as const) {
				const label = (personLabel(slip.id, level) ?? slip.label).replace('{given}', 'Jo');
				for (const asked of [logic.slipHead('person', label), logic.slipHead('person', `${label.split(',')[0]}, Jo?`)]) {
					const result = logic.searchIndex(fixtures.startedSave(), asked);
					if (result.found.length + result.withdrawn.length === 0) nothing.push(`${slip.id}: ${asked}`);
				}
			}
		}
		expect(nothing).toEqual([]);
	});

	it('never files a word under one document alone when that document is the only place the word is read (Jason, 2026-12-05)', () => {
		// A head the clerk can only have read in the one document it finds would lead nowhere new, so it must find a second.
		// A document's own title and opening heading are exempt: the clerk sees those only once the document is in hand.
		const save = { ...fixtures.startedSave(), countersigned: SECTIONS.map((section) => section.id) };
		const padded = (text: string): string => ` ${logic.normaliseTerm(text)} `;
		const readIn = (document: (typeof DOCUMENTS)[number]): string => {
			const text = logic.documentText(document).split('\n').filter((line) => !line.startsWith('# '));
			return padded(text.slice(1).join('\n'));
		};
		const texts = new Map(DOCUMENTS.map((document) => [document.id, readIn(document)]));
		const findings = padded(SECTIONS.map((section) => `${section.text} ${section.countersign ?? ''}`).join('\n'));
		const heads = [
			...DOCUMENTS.flatMap((document) => (document.source.type === 'index' ? document.source.terms : [])),
			...SLIPS.filter((slip) => slip.kind !== 'alias').map((slip) => logic.slipHead(slip.kind, slipLabel(slip.id, fixtures.tokens, 0)))
		];
		const deadEnds = [...new Set(heads)].filter((head) => {
			const result = logic.searchIndex(structuredClone(save), head);
			const found = [...result.found, ...result.withdrawn].map((document) => document.id);
			if (found.length !== 1) return false;
			const word = ` ${logic.normaliseTerm(head)} `;
			const readWhere = DOCUMENTS.filter((document) => texts.get(document.id)!.includes(word)).map((document) => document.id);
			return readWhere.length > 0 && readWhere.every((id) => id === found[0]) && !findings.includes(word);
		});
		expect(deadEnds).toEqual([]);
	});

	it('finds something for every slip that is not a mystery, from the word its look-up button asks for', () => {
		// A cover name, a description, a set of initials or a loose given name is something the clerk is meant to work out, so the index holds nothing under it.
		const nothing = SLIPS.filter((slip) => slip.kind !== 'alias')
			.filter((slip) => {
				const result = logic.searchIndex(fixtures.startedSave(), logic.slipHead(slip.kind, slipLabel(slip.id, fixtures.tokens, 0)));
				return result.found.length + result.withdrawn.length === 0;
			})
			.map((slip) => slip.id);
		expect(nothing).toEqual([]);
	});

	it('finds the same cards from a slip as from the plain word typed', () => {
		const ids = (term: string): string[] => logic.searchIndex(fixtures.startedSave(), term).found.map((document) => document.id);
		expect(ids(logic.slipHead('person', 'Crake (Nell)'))).toEqual(ids('crake'));
		// A doubled house is looked up by both its parts, so it finds both houses entered at its division.
		expect(ids(logic.slipHead('body', 'the house of Garrick-Thorne'))).toEqual([...new Set([...ids('garrick'), ...ids('thorne')])]);
		// Only its own card: the bare "No. 9" does not turn up the register of machines.
		expect(ids(logic.slipHead('place', 'No. 9 Chancery Row'))).toEqual(['card-chancery-row']);
		expect(ids('No. 9')).toEqual(['service-9', 'issue-9']);
		// The fuller head wins: asking for one machine by number does not also bring the register of them all.
		expect(ids('Machine No. 9')).toEqual(['service-9', 'issue-9']);
		expect(ids('machine')).toEqual(['machine-register']);
	});

	it('suggests a near head only if the clerk has already read it somewhere', () => {
		const save = fixtures.startedSave();
		expect(logic.searchIndex(save, 'canon').suggestions).toEqual(['canon laid', 'canon sump']);
		expect(logic.searchIndex(save, 'crak').suggestions).toEqual([]);
	});

	it('keeps entry 4417 in the strongroom until the fifth head is countersigned', () => {
		const save = fixtures.startedSave();
		expect(logic.searchIndex(save, '4417')).toMatchObject({ found: [], withdrawn: [{ id: 'names-register' }] });
		expect(save.pulled).not.toContain('names-register');
		save.countersigned.push('s5');
		expect(ids(logic.searchIndex(save, '4417').found)).toEqual(['names-register']);
	});

	it("sends the Registrar's notice to the Intray when a countersignature frees a card already on the counter (Jason, 2026-12-05)", () => {
		const searched = fixtures.startedSave();
		logic.searchIndex(searched, '4417');
		expect(logic.releaseNotices(searched, 's5')).toEqual(['strongroom-notice']);
		expect(searched.pulled).toContain('strongroom-notice');
		expect(searched.read).not.toContain('strongroom-notice');

		const unsearched = fixtures.startedSave();
		expect(logic.releaseNotices(unsearched, 's5')).toEqual([]);
		expect(unsearched.pulled).not.toContain('strongroom-notice');
	});

	it("gives every Registrar's notice a document of the card index to answer for, held back and sent in no box", () => {
		const notices = DOCUMENTS.filter((document) => document.source.type === 'notice');
		expect(notices.length).toBeGreaterThan(0);
		for (const notice of notices) {
			const gate = notice.source.type === 'notice' ? notice.source.gate : '';
			const held = DOCUMENTS.filter((document) => document.source.type === 'index' && document.source.gate === gate && document.source.box === undefined);
			expect(held.length, notice.id).toBeGreaterThan(0);
			// Its card on the counter is what sends the notice.
			const save = fixtures.startedSave();
			logic.searchIndex(save, held[0].source.type === 'index' ? held[0].source.terms[0] : '');
			expect(logic.releaseNotices(save, gate), notice.id).toEqual([notice.id]);
		}
	});

	it("files the Registrar's notice in the Lamp File under the Finding it follows", () => {
		const save = fixtures.startedSave();
		save.countersigned.push('s1', 's2', 's3', 's4', 's5');
		save.ledgerSigned = true;
		const shelved = logic.cabinet(save, ['strongroom-notice']);
		expect(shelved.lampFile.map((entry) => [entry.section, entry.ids])).toEqual([['s5', ['strongroom-notice']]]);
		expect(shelved.referenceMaterials).toEqual([]);
	});

	it('clears the clerk for no class of record at first, and for each as its Finding is countersigned', () => {
		const save = fixtures.startedSave();
		expect(logic.clearedClasses(save)).toEqual([]);
		expect(logic.requisition(save, 'examination', ['loake'])).toEqual({ status: 'uncleared' });
		expect(save.pulled).not.toContain('exam-loake');
		save.countersigned.push('s1');
		expect(logic.clearedClasses(save)).toEqual(['examination', 'post']);
		expect(logic.requisition(save, 'examination', ['loake'])).toMatchObject({ status: 'released' });
		expect(logic.requisition(save, 'seizure', ['thrupps'])).toEqual({ status: 'uncleared' });
		save.countersigned.push('s2', 's3');
		expect([...logic.clearedClasses(save)].sort()).toEqual(['examination', 'post', 'seizure', 'watch']);
	});

	it('issues no Finding that a document bears on before the document can be had', () => {
		const issuedAt = (sectionId: string): number => SECTIONS.findIndex((section) => section.id === sectionId);
		const early: string[] = [];
		for (const document of DOCUMENTS) {
			const source = document.source;
			// The Finding whose countersignature makes the document available: none for what is open from the start.
			const after = source.type === 'record' ? SECTIONS.find((section) => section.clears?.includes(source.recordClass))?.id : source.type === 'index' ? source.gate : source.type === 'box' ? SECTIONS.find((section) => section.releasesBox === source.box)?.id : undefined;
			if (!after) continue;
			for (const head of document.heads) if (issuedAt(head) <= issuedAt(after)) early.push(`${document.id} bears on ${head} but waits on ${after}`);
		}
		expect(early).toEqual([]);
	});

	it('holds every boxed document of the card index behind the Finding that sends its box', () => {
		const boxed = DOCUMENTS.filter((document) => document.source.type === 'index' && document.source.box !== undefined);
		expect(boxed.length).toBeGreaterThan(0);
		for (const document of boxed) {
			const source = document.source as { gate?: string; box?: number };
			expect(source.gate, document.id).toBeDefined();
			expect(SECTIONS.find((section) => section.releasesBox === source.box)?.id, document.id).toBe(source.gate);
		}
	});

	it('sends down in its box a document held back from the card index, and takes its card off the counter', () => {
		const save = fixtures.startedSave();
		expect(ids(logic.searchIndex(save, 'bleed bridge').withdrawn)).toEqual(['bridge-book']);
		expect(save.indexCards.map((card) => card.document)).toContain('bridge-book');
		save.countersigned.push('s1');
		for (const blank of SECTIONS[1].blanks) save.report[blank.id] = blank.answer;
		const verdict = logic.submitSection(save, 's2');
		expect(verdict.released).toEqual(['bridge-book']);
		expect(save.indexCards.map((card) => card.document)).not.toContain('bridge-book');
		expect(logic.cabinet(save, ['bridge-book']).lampFile).toEqual([{ section: 's3', current: true, ids: ['bridge-book'] }]);
	});

	it('gives every countersignature before the last something to send down or a class to clear', () => {
		const save = fixtures.startedSave();
		const empty: string[] = [];
		for (const section of SECTIONS.slice(0, -1)) {
			const gated = DOCUMENTS.some((document) => document.source.type === 'index' && document.source.gate === section.id);
			if (section.releasesBox === undefined && !section.clears?.length && !gated) empty.push(section.id);
			if (section.releasesBox !== undefined) expect(logic.releaseBox(save, section.releasesBox).length, section.id).toBeGreaterThan(0);
		}
		expect(empty).toEqual([]);
	});

	it('releases a record only when the slip means one record', () => {
		const save = fixtures.clearedSave();
		expect(logic.requisition(save, 'watch', []).status).toBe('vague');
		expect(logic.requisition(save, 'watch', ['crakes-yard'])).toEqual({ status: 'several', count: 2 });
		expect(logic.requisition(save, 'watch', [], { month: 9, day: 14 })).toEqual({ status: 'several', count: 2 });
		const released = logic.requisition(save, 'watch', ['crakes-yard'], { month: 9, day: 14 });
		expect(released).toMatchObject({ status: 'released', already: false, document: { id: 'watch-4-14' } });
		expect(logic.requisition(save, 'post', ['wick'])).toEqual({ status: 'several', count: 2 });
		expect(logic.requisition(save, 'post', ['wick', 'bleed-bridge'])).toMatchObject({ status: 'released' });
	});

	it('names the particular that spoiled an over-careful slip', () => {
		const save = fixtures.clearedSave();
		expect(logic.requisition(save, 'examination', ['loake', 'quillet'])).toEqual({ status: 'none', dead: ['quillet'] });
		expect(logic.requisition(save, 'examination', ['loake'], { month: 9, day: 3 })).toEqual({ status: 'none', dead: ['date'] });
		expect(logic.requisition(save, 'examination', ['loake', 'thrupps'])).toEqual({ status: 'none', dead: [] });
	});

	it('brings up what is pinned behind a seizure list', () => {
		const save = fixtures.clearedSave();
		logic.requisition(save, 'seizure', ['thrupps']);
		expect(save.pulled).toContain('essay');
	});
});

describe('the desk', () => {
	it('can mark a whole paper at once and say where a slip came from', () => {
		const save = fixtures.startedSave();
		expect(logic.markAll(save, 'lanyard')).toEqual({ slips: 7, faces: 1 });
		expect(logic.markAll(save, 'lanyard')).toEqual({ slips: 0, faces: 0 });
		expect(logic.papersMentioning(save, 'loake')).toEqual(['lanyard']);
	});

	it('walks a new player through the first steps and then falls silent', () => {
		const save = fixtures.startedSave();
		expect(logic.coach(save)).toContain('Intray');
		logic.readDocument(save, 'minute');
		expect(logic.coach(save)).toContain('dotted underline');
		logic.collectSlip(save, 'wick');
		expect(logic.coach(save)).toContain('Finding');
		save.report['s1-alias'] = 'wick';
		expect(logic.coach(save)).toContain('Send the Finding Up');
		fixtures.playThrough(save);
		expect(logic.coach(save)).toBeUndefined();
	});
});

describe('the board', () => {
	const boardSave = (): logic.Save => {
		const save = fixtures.startedSave();
		logic.releaseBox(save, 1);
		for (const id of [...save.pulled]) logic.markAll(save, id);
		return save;
	};
	const cardOf = (save: logic.Save, likeness: string): logic.Card => save.cards.find((card) => card.likenesses.includes(likeness))!;
	const establish = (save: logic.Save, likeness: string, name: string, post: string, place = PERSON_BY_ID[name]?.places[0]): void => {
		Object.assign(cardOf(save, likeness), { name, post, place });
	};

	it('pins a face only when the player marks it, and only from a paper on the desk', () => {
		const save = fixtures.startedSave();
		logic.readDocument(save, 'lanyard');
		expect(save.cards).toEqual([]);
		expect(logic.pinLikeness(save, 'lk-a')).toBe(false);
		expect(logic.pinLikeness(save, 'lk-loake')).toBe(true);
		expect(logic.pinLikeness(save, 'lk-loake')).toBe(false);
		expect(logic.marksOf(save, 'lanyard')).toEqual({ marked: 1, total: 8 });
		logic.releaseBox(save, 1);
		expect(logic.markAll(save, 'post4-faces')).toEqual({ slips: 5, faces: 4 });
		expect(save.cards).toHaveLength(5);
		expect(boardSave().cards).toHaveLength(11);
	});

	it('settles a card on its own once its three gaps are right, and sends up the file', () => {
		const save = boardSave();
		establish(save, 'lk-a', 'crake', 'master-printer', 'quillet');
		expect(logic.confirmBoard(save).persons).toEqual([]);
		establish(save, 'lk-a', 'crake', 'bookseller');
		expect(logic.confirmBoard(save).persons).toEqual([]);
		establish(save, 'lk-a', 'crake', 'master-printer', 'tallow-stairs');
		expect(logic.confirmBoard(save)).toMatchObject({ persons: ['crake'], files: ['file-crake'] });
		expect(cardOf(save, 'lk-a').locked).toBe(true);
	});

	it('will not settle a card with a gap left empty', () => {
		const save = boardSave();
		Object.assign(cardOf(save, 'lk-b'), { name: 'nell', post: 'press-hand', place: undefined });
		expect(logic.confirmBoard(save).persons).toEqual([]);
	});

	it('never settles the muffled card', () => {
		const save = boardSave();
		establish(save, 'lk-f', WITHHELD_PERSON, 'examining-clerk');
		establish(save, 'lk-a', 'crake', 'master-printer');
		expect(logic.confirmBoard(save).persons).toEqual(['crake']);
		expect(cardOf(save, 'lk-f').locked).toBe(false);
	});

	it('treats a card joining two different people as wrong, and lets it be separated', () => {
		const save = boardSave();
		logic.mergeCards(save, cardOf(save, 'lk-c').id, cardOf(save, 'lk-a').id);
		const joined = cardOf(save, 'lk-a');
		Object.assign(joined, { name: 'crake', post: 'master-printer', place: 'crakes-yard' });
		expect(logic.cardPerson(joined)).toBeUndefined();
		expect(logic.splitCard(save, joined.id)).toBe(true);
		expect(logic.cardPerson(joined)).toBe('crake');
	});

	it('folds a second likeness into an established card', () => {
		const save = boardSave();
		establish(save, 'lk-a', 'crake', 'master-printer');
		establish(save, 'lk-b', 'nell', 'press-hand');
		establish(save, 'lk-c', 'fenn', 'student-law');
		logic.confirmBoard(save);
		establish(save, 'lk-c2', 'fenn', 'student-law');
		establish(save, 'lk-m', 'marl', 'compositor');
		establish(save, 'lk-e', 'penhallow', 'curate');
		logic.confirmBoard(save);
		expect(cardOf(save, 'lk-c').likenesses.sort()).toEqual(['lk-c', 'lk-c2']);
		expect(save.cards).toHaveLength(10);
	});

	it('confirms strings in threes, in the right direction only', () => {
		const save = boardSave();
		for (const [likeness, name, post] of [
			['lk-a', 'crake', 'master-printer'],
			['lk-b', 'nell', 'press-hand'],
			['lk-m', 'marl', 'compositor'],
			['lk-e', 'penhallow', 'curate'],
			['lk-c', 'fenn', 'student-law'],
			['lk-t', 'thrupp', 'lodging-keeper']
		]) {
			establish(save, likeness, name, post);
		}
		logic.confirmBoard(save);
		const id = (likeness: string): string => cardOf(save, likeness).id;
		logic.tieString(save, id('lk-a'), id('lk-b'), 'parent');
		logic.tieString(save, id('lk-a'), id('lk-m'), 'employs');
		logic.tieString(save, id('lk-a'), id('lk-e'), 'supplies');
		expect(logic.confirmBoard(save).strings).toBe(0);
		logic.tieString(save, id('lk-e'), id('lk-a'), 'supplies');
		expect(save.pulled).not.toContain('cross-3');
		const confirmation = logic.confirmBoard(save);
		expect(confirmation).toMatchObject({ strings: 3, sheets: ['cross-3'] });
		expect(save.strings.filter((string) => string.locked)).toHaveLength(3);
		expect(save.pulled).toContain('cross-3');
		expect(save.pulled).not.toContain('cross-6');
	});
});

describe('the concordance rule and the almanac', () => {
	const set = (save: logic.Save, republican: number, old: number, dayName: number, weekday: number): void => {
		save.rule = { republican, old, dayName: 350 + dayName, weekday: 350 + weekday };
	};

	it('slides each of its four strips on its own', () => {
		const save = fixtures.startedSave();
		logic.slideStrip(save, 'old', 35);
		logic.slideStrip(save, 'weekday', 2);
		logic.slideStrip(save, 'dayName', -1);
		expect(save.rule).toEqual({ republican: 240, old: 275, dayName: 349, weekday: 352 });
		expect(logic.ruleReading(save.rule)).toEqual({ old: 275, dayName: 9, weekday: 2 });
		logic.slideStrip(save, 'republican', 999);
		logic.slideStrip(save, 'old', -999);
		expect(save.rule).toMatchObject({ republican: 364, old: 0 });
	});

	it('reads true only when every strip is set right, and cannot tell when one is not', () => {
		const save = fixtures.startedSave();
		set(save, 240, 275, 0, 0);
		logic.carryRule(save, 13);
		expect(logic.ruleReading(save.rule)).toEqual({ old: 288, dayName: 3, weekday: 6 });
		set(save, 240, 275, 0, 3);
		logic.carryRule(save, 13);
		logic.pencilAlmanac(save);
		expect(save.almanac[253]).toEqual({ old: 288, dayName: 3, weekday: 2 });
	});

	it('carries the four together to either end of the year without disturbing how they are set', () => {
		const save = fixtures.startedSave();
		set(save, 240, 275, 0, 0);
		logic.carryRule(save, -999);
		expect(save.rule).toMatchObject({ republican: 0, old: 35 });
		expect(logic.ruleReading(save.rule)).toEqual({ old: 35, dayName: 0, weekday: 5 });
		logic.carryRule(save, 999);
		expect(logic.ruleReading(save.rule)).toEqual({ old: 399, dayName: 4, weekday: 5 });
	});

	it('keeps the endless strips from running off their ends', () => {
		const save = fixtures.startedSave();
		for (let turn = 0; turn < 300; turn += 1) logic.slideStrip(save, 'weekday', 9);
		expect(save.rule.weekday).toBeGreaterThanOrEqual(140);
		expect(save.rule.weekday).toBeLessThan(logic.LOOP_CELLS - 140);
		expect(save.rule.weekday % 7).toBe((350 + 2700) % 7);
	});

	it('inks a date only once the Registrar has ticked it, and will not be pencilled over', () => {
		const save = fixtures.startedSave();
		expect(logic.inkedAlmanac(save)).toEqual({});
		for (const blank of SECTIONS[0].blanks) save.report[blank.id] = blank.answer;
		logic.submitSection(save, 's1');
		expect(logic.inkedAlmanac(save)).toEqual({ 244: { old: 279, dayName: 4, weekday: 4 } });
		set(save, 244, 100, 0, 0);
		expect(logic.pencilAlmanac(save)).toBe(false);
	});

	it('pencils in only the parts of a reading the clerk is sure of, and sets only those strips from the square', () => {
		const save = fixtures.startedSave();
		set(save, 240, 275, 0, 3);
		logic.carryRule(save, 13);
		expect(logic.pencilAlmanac(save, [])).toBe(false);
		logic.pencilAlmanac(save, ['weekday']);
		expect(save.almanac[253]).toEqual({ weekday: 2 });
		logic.carryRule(save, -13);
		logic.slideStrip(save, 'weekday', 2);
		logic.slideStrip(save, 'old', 4);
		logic.turnRuleTo(save, 253);
		// The weekday comes from the square; the old date is carried along as the rule stood.
		expect(logic.ruleReading(save.rule)).toMatchObject({ weekday: 2, old: 292 });
	});

	it('sets the rule only from the clerk\'s own pencil, never from ink', () => {
		const save = fixtures.startedSave();
		save.almanac[250] = { old: 290, dayName: 7, weekday: 1 };
		logic.turnRuleTo(save, 250);
		expect(save.rule).toMatchObject({ republican: 250, old: 290 });
		expect(logic.ruleReading(save.rule)).toEqual({ old: 290, dayName: 7, weekday: 1 });
		logic.turnRuleTo(save, 100);
		expect(logic.ruleReading(save.rule)).toEqual({ old: 140, dayName: 7, weekday: 5 });
		for (const blank of SECTIONS[0].blanks) save.report[blank.id] = blank.answer;
		logic.submitSection(save, 's1');
		logic.turnRuleTo(save, 244);
		expect(logic.ruleReading(save.rule)).toEqual({ old: 284, dayName: 1, weekday: 2 });
	});
});

describe('who is who', () => {
	it('lets a description be said to be the same as a person, a place or another description', () => {
		const save = fixtures.startedSave();
		expect(logic.linkSlips(save, 'd-curate', 'penhallow')).toBe(true);
		expect(logic.identify(save, 'd-curate')).toEqual({ is: 'penhallow', inked: false });
		expect(logic.linkSlips(save, 'd-ram', 'ram-retort')).toBe(true);
		expect(logic.linkSlips(save, 'd-w', 'wick')).toBe(true);
		expect(logic.linkSlips(save, 'wick', 'd-veiled')).toBe(true);
		expect(logic.linkSlips(save, 'd-veiled', 'ambrose')).toBe(true);
		expect(logic.identify(save, 'd-w')).toEqual({ is: 'ambrose', inked: false });
	});

	it('refuses what is not a description, what is not a thing a description can be, and a circle', () => {
		const save = fixtures.startedSave();
		expect(logic.linkSlips(save, 'penhallow', 'd-curate')).toBe(false);
		expect(logic.linkSlips(save, 'd-curate', 'curate')).toBe(false);
		logic.linkSlips(save, 'd-w', 'wick');
		expect(logic.linkSlips(save, 'wick', 'd-w')).toBe(false);
		expect(logic.linkSlips(save, 'd-w', undefined)).toBe(true);
		expect(logic.identify(save, 'd-w')).toBeUndefined();
	});

	it('never checks the clerk, and writes in ink only what the Registrar has ticked in the Finding', () => {
		const save = fixtures.startedSave();
		logic.linkSlips(save, 'chandler', 'marl');
		expect(logic.identify(save, 'chandler')).toEqual({ is: 'marl', inked: false });
		expect(logic.inkedIdentities(save)).toEqual({});
		save.ticked.push('s2-printer', 's2-printer-alias');
		expect(logic.identify(save, 'chandler')).toEqual({ is: 'crake', inked: true });
		logic.linkSlips(save, 'd-master', 'chandler');
		expect(logic.identify(save, 'd-master')).toEqual({ is: 'crake', inked: false });
	});
});

describe('how much of a name a slip says', () => {
	it('says only the surname when only the surname has been marked', () => {
		const save = fixtures.startedSave();
		logic.collectSlip(save, 'crake', 'Crake');
		expect(logic.knownLevel(save, 'crake')).toBe(0);
		expect(slipLabel('crake', fixtures.tokens, logic.knownLevel(save, 'crake'))).toBe('Crake');
	});

	it('grows to the initial and then the given name as fuller mentions are marked, and never shrinks', () => {
		const save = fixtures.startedSave();
		logic.collectSlip(save, 'gribble', 'Gribble');
		expect(logic.isMarked(save, 'gribble', 'A. Gribble')).toBe(false);
		expect(logic.collectSlip(save, 'gribble', 'A. Gribble')).toBe(true);
		expect(slipLabel('gribble', fixtures.tokens, logic.knownLevel(save, 'gribble'))).toBe('Gribble, A.');
		logic.collectSlip(save, 'loake', 'Phineas Loake');
		logic.collectSlip(save, 'loake', 'Loake');
		expect(slipLabel('loake', fixtures.tokens, logic.knownLevel(save, 'loake'))).toBe('Loake, Phineas');
		expect(logic.collectSlip(save, 'loake', 'Loake')).toBe(false);
	});

	it('reads initials and given names as the papers write them', () => {
		expect(nameLevel('thackaberry', 'PROF. THACKABERRY')).toBe(0);
		expect(nameLevel('thackaberry', 'THACKABERRY, C.')).toBe(1);
		expect(nameLevel('varley', 'Mr J. Varley')).toBe(1);
		expect(nameLevel('nell', 'Nell')).toBe(1);
		expect(nameLevel('nell', 'CRAKE, Eleanor, called Nell')).toBe(2);
		expect(nameLevel('sault', '{title} Sault')).toBe(0);
		expect(nameLevel('sault', '{given} Sault')).toBe(2);
		expect(nameLevel('hobday', 'HOBDAY, Wm.')).toBe(1);
	});

	it('counts a paper as unmarked while it shows more of a name than the slip says', () => {
		const save = fixtures.startedSave();
		logic.collectSlip(save, 'lanyard', 'Lanyard');
		expect(logic.marksOf(save, 'lanyard').marked).toBe(0);
		logic.collectSlip(save, 'lanyard', 'Constable H. Lanyard');
		expect(logic.marksOf(save, 'lanyard').marked).toBe(1);
	});

	it('gives the full name when the Registry establishes the person and sends up the file', () => {
		const save = fixtures.startedSave();
		fixtures.playThrough(save);
		expect(logic.knownLevel(save, 'quode')).toBe(2);
		expect(slipLabel('sault', fixtures.tokens, logic.knownLevel(save, 'sault'))).toBe('Sault, Ada');
	});
});

describe('a given name found loose', () => {
	const marks = (id: string): { slip: string; text: string }[] => {
		const document = DOCUMENTS.find((candidate) => candidate.id === id)!;
		return [...`${document.body}\n${document.particulars}`.matchAll(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g)].map((match) => ({ slip: match[1], text: match[2] }));
	};

	it('is never handed over with a surname for the three whose initial is J', () => {
		for (const document of DOCUMENTS) {
			if (document.source.type === 'personal') continue;
			for (const mark of marks(document.id)) {
				if (['crake', 'varley', 'vetch'].includes(mark.slip)) expect(nameLevel(mark.slip, mark.text), `${document.id}: ${mark.text}`).toBeLessThan(2);
			}
		}
	});

	it('gives three surnames with one initial and three given names to be matched to them', () => {
		const save = fixtures.startedSave();
		for (const [slip, text] of [['crake', 'CRAKE, J.'], ['varley', 'VARLEY, J.'], ['vetch', 'VETCH, J.']]) logic.collectSlip(save, slip, text);
		for (const slip of ['g-josiah', 'g-jonas', 'g-jabez']) expect(logic.collectSlip(save, slip)).toBe(true);
		expect(logic.pencilledGiven(save, 'varley')).toBeUndefined();
		logic.linkSlips(save, 'g-jabez', 'varley');
		expect(logic.pencilledGiven(save, 'varley')).toBe('g-jabez');
		logic.linkSlips(save, 'g-jabez', 'vetch');
		logic.linkSlips(save, 'g-jonas', 'varley');
		expect(logic.pencilledGiven(save, 'varley')).toBe('g-jonas');
		expect(logic.knownLevel(save, 'varley')).toBe(1);
	});
});

describe('the Kalendar', () => {
	it('is to hand only once its document has been read, and slides within its bounds', () => {
		const save = fixtures.startedSave();
		expect(logic.kalendarHeld(save)).toBe(false);
		expect(logic.fullReading(save).church).toBeUndefined();
		save.pulled.push(logic.KALENDAR_DOCUMENT);
		logic.readDocument(save, logic.KALENDAR_DOCUMENT);
		expect(logic.kalendarHeld(save)).toBe(true);
		logic.slideKalendar(save, -500);
		expect(save.kalendar).toBe(logic.KALENDAR_BOUNDS.first);
		logic.slideKalendar(save, 500);
		expect(save.kalendar).toBe(logic.KALENDAR_BOUNDS.last);
	});

	it("pencils the Church's day, beside an inked date too, and never inks it", () => {
		const save = fixtures.startedSave();
		save.pulled.push(logic.KALENDAR_DOCUMENT);
		logic.readDocument(save, logic.KALENDAR_DOCUMENT);
		save.rule = { ...save.rule, republican: 241, old: 276 };
		save.kalendar = 100;
		expect(logic.pencilAlmanac(save, logic.KALENDAR_PARTS)).toBe(true);
		expect(save.almanac[241]).toMatchObject({ old: 276, church: 176 });
		// A confirmed date is inked without any Church's day, whatever Easter truly is.
		save.ticked.push('s7-date');
		expect(logic.inkedAlmanac(save)[241]).not.toHaveProperty('church');
		expect(logic.pencilAlmanac(save, ['old'])).toBe(false);
		save.kalendar = 106;
		expect(logic.pencilAlmanac(save, ['church'])).toBe(true);
		expect(save.almanac[241]).toEqual({ church: 170 });
		// Turning to the square sets the tape back to how it stood when the day was pencilled.
		save.kalendar = 90;
		logic.turnRuleTo(save, 241);
		expect(save.kalendar).toBe(106);
	});
});

describe('listing documents', () => {
	it('puts titles in order from A to Z, and numbers by their size', () => {
		const titles = ['Stove coal: enquiry', 'Machine No. 11', 'establishment book: Pell', 'Machine No. 9', 'Establishment book: Hask'];
		expect(titles.sort(logic.byTitle)).toEqual(['Establishment book: Hask', 'establishment book: Pell', 'Machine No. 9', 'Machine No. 11', 'Stove coal: enquiry']);
	});

	it('gives every shelf a place in the Filing Cabinet', () => {
		const save = fixtures.startedSave();
		save.countersigned.push(...SECTIONS.map((section) => section.id));
		save.ledgerSigned = true;
		const laid = logic.cabinet(save, DOCUMENTS.map((document) => document.id));
		const placed = [...laid.lampFile.flatMap((finding) => finding.ids), ...laid.referenceMaterials.flatMap((group) => group.drawers.flatMap((drawer) => drawer.ids))];
		expect(placed.sort()).toEqual(DOCUMENTS.map((document) => document.id).sort());
	});

	it('keeps each box under the Finding it was sent down for, the current one first and open', () => {
		const save = fixtures.startedSave();
		save.countersigned.push('s1');
		const boxed = (box: number): string[] => DOCUMENTS.filter((document) => document.source.type === 'box' && document.source.box === box).map((document) => document.id);
		const laid = logic.cabinet(save, [...boxed(0), ...boxed(1)]);
		expect(laid.lampFile.map((finding) => [finding.section, finding.current])).toEqual([
			['s2', true],
			['s1', false]
		]);
		expect(laid.lampFile[0].ids.sort()).toEqual(boxed(1).sort());
	});

	it('keeps the latest Finding open while Schedule A is still to be signed', () => {
		const save = fixtures.startedSave();
		const schedule = SECTIONS.findIndex((section) => section.id === LEDGER_SECTION);
		save.countersigned.push(...SECTIONS.slice(0, schedule + 1).map((section) => section.id));
		const ids = DOCUMENTS.filter((document) => document.source.type === 'box').map((document) => document.id);
		expect(logic.cabinet(save, ids).lampFile[0]).toMatchObject({ section: LEDGER_SECTION, current: true });
		save.ledgerSigned = true;
		const after = logic.cabinet(save, ids).lampFile;
		expect(after[0]).toMatchObject({ section: SECTIONS[schedule + 1].id, current: true });
		expect(after.filter((finding) => finding.current)).toHaveLength(1);
	});

	it('names no Finding that has not been issued', () => {
		const save = fixtures.startedSave();
		const late = DOCUMENTS.filter((document) => document.source.type === 'box' && document.source.box !== 0).map((document) => document.id);
		const laid = logic.cabinet(save, late);
		expect(laid.lampFile.map((finding) => finding.section)).toEqual(['s1']);
	});
});
