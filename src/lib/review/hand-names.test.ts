import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/hand-names';
import * as logic from '#lib/game/logic.ts';
import { handName, marksOfHand } from './hand-names';

const save = (): logic.Save => logic.newSave();

describe('naming a hand as far as the clerk can know it', () => {
	it('keeps to the lines a hand wrote when it looks for what the hand gives', () => {
		expect(marksOfHand(fixtures.initialled, 'added:1').map((mark) => mark.slip)).toEqual(['d-h']);
		expect(marksOfHand(fixtures.initialled, 'body')).toEqual([]);
	});

	it('gives initials as initials, whatever else the clerk has gathered of the person', () => {
		const clerk = save();
		clerk.slips.push('hask');
		clerk.names.hask = 2;
		expect(handName(clerk, fixtures.tokens, fixtures.examiner, 'added:1', fixtures.initialled)).toBe('H.');
	});

	it('names the person, to the extent the name is known, once the clerk has joined the initials to them', () => {
		const clerk = save();
		clerk.slips.push('hask', 'd-h');
		clerk.links['d-h'] = 'hask';
		expect(handName(clerk, fixtures.tokens, fixtures.examiner, 'added:1', fixtures.initialled)).toBe('Hask');
		clerk.names.hask = 1;
		expect(handName(clerk, fixtures.tokens, fixtures.examiner, 'added:1', fixtures.initialled)).toBe('Hask, B.');
		clerk.names.hask = 2;
		expect(handName(clerk, fixtures.tokens, fixtures.examiner, 'added:1', fixtures.initialled)).toBe('Hask, Barnaby');
	});

	it('says an unknown hand where the hand gives no name', () => {
		const clerk = save();
		clerk.slips.push('hask');
		clerk.names.hask = 2;
		expect(handName(clerk, fixtures.tokens, fixtures.examiner, 'added:1', fixtures.unsigned)).toBe('an unknown hand');
	});

	it('names a signed hand by what the signature shows, and more once the clerk has marked more of the name', () => {
		expect(handName(save(), fixtures.tokens, fixtures.watcher, 'body', fixtures.signedInFull)).toBe('Gribble, A.');
		const clerk = save();
		clerk.names.gribble = 2;
		expect(handName(clerk, fixtures.tokens, fixtures.watcher, 'body', fixtures.signedInFull)).toBe('Gribble, Amos');
	});

	it('names an institution or a voice by what it is', () => {
		expect(handName(save(), fixtures.tokens, fixtures.registry, 'added:1', fixtures.unsigned)).toBe("The Registry's pencil");
	});
});
