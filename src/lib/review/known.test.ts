import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/hand-names';
import * as logic from '#lib/game/logic.ts';
import { handName } from './hand-names';
import { knownOf, newDetails } from './known';

describe('what has come to light since a review', () => {
	it('finds nothing when nothing has changed, or when no details were kept', () => {
		expect(newDetails({ Author: 'Hask, B.' }, { Author: 'Hask, B.' })).toEqual([]);
		expect(newDetails(undefined, { Author: 'Hask, B.' })).toEqual([]);
	});

	it('finds a hand or a source that has been named, and a name that has filled out', () => {
		expect(newDetails({ Author: 'an unknown hand', Paper: 'an unknown source' }, { Author: 'Hask', Paper: 'Diocesan Stationery Office' })).toEqual([
			{ label: 'Author', was: 'an unknown hand', now: 'Hask' },
			{ label: 'Paper', was: 'an unknown source', now: 'Diocesan Stationery Office' }
		]);
		expect(newDetails({ Author: 'Hask' }, { Author: 'Hask, B.' })).toHaveLength(1);
	});

	it('finds nothing when less is known than before, as in a new game', () => {
		for (const now of ['Hask', 'an unknown hand']) expect(newDetails({ Author: 'Hask, B.' }, { Author: now })).toEqual([]);
		expect(newDetails({ Author: 'Hask, Barnaby' }, { Author: 'Hask, B.' })).toEqual([]);
		expect(newDetails({ Paper: 'Stores' }, { Paper: 'an unknown source' })).toEqual([]);
	});

	it('takes no notice of a hand that has been added to the document or taken from it', () => {
		expect(newDetails({ Author: 'Hask' }, { Author: 'Hask', 'Annotator 1': 'O.P.' })).toEqual([]);
		expect(newDetails({ Author: 'Hask', 'Annotator 1': 'O.P.' }, { Author: 'Hask' })).toEqual([]);
	});

	it('finds a pair of initials that the clerk has joined to a person', () => {
		const clerk = logic.newSave();
		const seen = () => knownOf([{ hand: 'added:1', name: handName(clerk, fixtures.tokens, fixtures.examiner, 'added:1', fixtures.initialled) }]);
		const reviewed = seen();
		clerk.slips.push('hask', 'd-h');
		expect(newDetails(reviewed, seen())).toEqual([]);
		clerk.links['d-h'] = 'hask';
		expect(newDetails(reviewed, seen())).toEqual([{ label: 'Annotator 1', was: 'H.', now: 'Hask' }]);
	});
});
