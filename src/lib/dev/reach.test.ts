import { describe, expect, it } from 'vitest';
import { DOCUMENTS, DOCUMENT_BY_ID, SECTIONS } from '#lib/case/content/index.ts';
import * as logic from '#lib/game/logic.ts';
import { bring, chainOf, needsOf, parentsOf, reach, rollBack, type Milestone } from './reach';

const MILESTONES: Milestone[] = SECTIONS.flatMap((_, finding) => [
	{ finding, after: false },
	{ finding, after: true }
]);

describe('the dev tools: what can be reached by a milestone', () => {
	const all = MILESTONES.map((milestone) => reach(milestone, 'Ada', 'woman'));
	const before = all.filter((found) => !found.milestone.after);
	const name = (milestone: Milestone): string => `${milestone.after ? 'after' : 'before'} ${milestone.finding}`;

	it('gets every Finding countersigned on what the documents give, and guesses no date', () => {
		for (const found of all) {
			expect(found.stuck, name(found.milestone)).toEqual([]);
			expect(found.guessed, name(found.milestone)).toEqual([]);
		}
	});

	it('has only the first box and what follows from it before Finding I is sent up', () => {
		for (const id of before[0].documents) {
			const source = DOCUMENT_BY_ID[id].source;
			if (source.type === 'box') expect(source.box, id).toBe(0);
			expect(source.type === 'index' && source.gate, id).toBeFalsy();
		}
	});

	it('gives a reason for every document, resting only on documents reached before it', () => {
		for (const found of all) {
			for (const [position, id] of found.documents.entries()) {
				expect(found.origins[id], id).toBeDefined();
				for (const parent of parentsOf(found.origins[id])) {
					if (!parent.startsWith('finding:')) expect(found.documents.indexOf(parent), `${id} from ${parent}`).toBeLessThan(position);
				}
				expect(chainOf(found, id, (slip) => slip).at(-1)).toContain(DOCUMENT_BY_ID[id].title);
			}
		}
	});

	it('adds on countersigning only what is sent down with the countersignature', () => {
		for (const [finding, section] of SECTIONS.entries()) {
			const early = all[finding * 2];
			const late = all[finding * 2 + 1];
			const added = late.documents.filter((id) => !early.documents.includes(id));
			for (const id of added) {
				const origin = late.origins[id];
				expect(origin.how === 'attachment' || ((origin.how === 'box' || origin.how === 'notice') && origin.after === section.id), id).toBe(true);
			}
			if (finding + 1 < SECTIONS.length) for (const id of late.documents) expect(all[finding * 2 + 2].documents, id).toContain(id);
		}
		expect(all.at(-1)!.documents).toHaveLength(DOCUMENTS.length);
	});

	it('brings a new save to any milestone by replaying the play that leads there', () => {
		for (const found of all) {
			const save = logic.newSave();
			logic.startGame(save, 'Ada', 'woman');
			const brought = bring(save, found, found.documents, false, true);
			expect(brought.forced, name(found.milestone)).toEqual([]);
			expect([...save.pulled].sort(), name(found.milestone)).toEqual([...found.documents].sort());
			expect(save.countersigned, name(found.milestone)).toHaveLength(found.milestone.finding + (found.milestone.after ? 1 : 0));
			expect(save.read).toEqual([]);
			if (found.milestone.finding > 3) expect(save.ledgerSigned, name(found.milestone)).toBe(true);
		}
	});

	it('rolls a save back to an earlier milestone, keeping what was read that is still to hand', () => {
		const save = logic.newSave();
		logic.startGame(save, 'Ada', 'woman');
		bring(save, all[5], all[5].documents, false, true);
		save.read = [...save.pulled];
		save.settings.sound = true;
		const back = rollBack(save, all[2]);
		expect([...back.save.pulled].sort()).toEqual([...all[2].documents].sort());
		expect(back.save.countersigned).toHaveLength(1);
		expect([...back.save.read].sort()).toEqual([...all[2].documents].sort());
		expect(back.removed).toBe(all[5].documents.length - all[2].documents.length);
		expect(back.save.settings.sound).toBe(true);
		expect(back.save.clerk.given).toBe('Ada');
	});

	it('brings what one document needs and no more', () => {
		const found = before[2];
		const wanted = found.documents.filter((id) => found.origins[id].how === 'personal').slice(0, 1);
		const needs = needsOf(found, wanted);
		expect(needs.persons).toHaveLength(1);
		expect(needs.documents.length).toBeLessThan(found.documents.length);
		const save = logic.newSave();
		logic.startGame(save, 'Ada', 'woman');
		const brought = bring(save, found, wanted, false);
		expect(brought.forced).toEqual([]);
		expect(save.pulled).toContain(wanted[0]);
		expect(save.cards.filter((card) => card.locked)).toHaveLength(1);
		expect(save.pulled.length).toBeLessThan(found.documents.length);
	});

	it('counts the Finding a held document waits on among what it needs', () => {
		const found = all[all.length - 1];
		let held = 0;
		for (const document of DOCUMENTS) {
			const source = document.source;
			if (source.type !== 'index' || source.gate === undefined || !found.origins[document.id]) continue;
			held += 1;
			const gate = source.gate;
			expect(needsOf(found, [document.id]).findings, document.id).toBeGreaterThanOrEqual(SECTIONS.findIndex((section) => section.id === gate) + 1);
		}
		expect(held).toBeGreaterThan(0);
	});

	it('files every slip of the wanted documents when asked', () => {
		const found = before[1];
		const save = logic.newSave();
		logic.startGame(save, 'Ada', 'woman');
		bring(save, found, found.documents, true);
		expect([...save.slips].sort()).toEqual(found.slips.map((entry) => entry.slip).sort());
	});
});
