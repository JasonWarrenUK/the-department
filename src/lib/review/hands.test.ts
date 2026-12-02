import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/markup';
import { annotatorsIn } from './hands';

describe('the annotators of a document', () => {
	it('counts an addition as the first annotator\'s unless it is numbered', () => {
		expect(annotatorsIn(fixtures.twoAnnotators)).toEqual([1, 2]);
		expect(annotatorsIn('Nothing added.')).toEqual([]);
	});
});
