import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SECTIONS } from '#lib/case/content/index.ts';
import * as fixtures from '../../../tests/fixtures/logic';
import * as logic from './logic';

/** The browser's storage, stood in for by a plain record. */
const stored: Record<string, string> = {};
vi.stubGlobal('localStorage', {
	getItem: (key: string): string | null => stored[key] ?? null,
	setItem: (key: string, value: string): void => {
		stored[key] = value;
	},
	removeItem: (key: string): void => {
		delete stored[key];
	}
});

describe('the desk: a save brought back from the browser', () => {
	beforeEach(() => {
		for (const key of Object.keys(stored)) delete stored[key];
	});

	it('mends the parts of a save made before they were cut afresh', async () => {
		const { game } = await import('./game.svelte');
		const part = logic.partsOf(SECTIONS[0])[0].map((blank) => blank.id);
		const older = fixtures.startedSave();
		older.ticked = part.slice(1);
		for (const id of part) older.report[id] = 'written';
		older.returns[SECTIONS[0].id] = 'a note that counted the parts';
		stored[logic.SAVE_KEY] = JSON.stringify(older);

		game.restore();

		expect(game.save.started).toBe(true);
		expect(game.save.ticked).toEqual([]);
		expect(game.save.returns).toEqual({});
		for (const id of part) expect(game.save.report[id]).toBe('written');
	});

	it('leaves a save whose parts are whole as it was', async () => {
		const { game } = await import('./game.svelte');
		const part = logic.partsOf(SECTIONS[0])[0].map((blank) => blank.id);
		const whole = fixtures.startedSave();
		whole.ticked = [...part];
		whole.returns[SECTIONS[0].id] = 'a note that still holds';
		stored[logic.SAVE_KEY] = JSON.stringify(whole);

		game.restore();

		expect(game.save.ticked).toEqual(part);
		expect(game.save.returns).toEqual({ [SECTIONS[0].id]: 'a note that still holds' });
	});
});
