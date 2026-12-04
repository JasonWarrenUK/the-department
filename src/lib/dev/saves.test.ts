import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/saves';
import { MANIFEST, connect, fileName, keep, listSaves, load, parseSave, readManifest, setDefault, unload } from './saves';

describe('saves kept in a folder', () => {
	it('keeps an unfiled save in play as soon as the folder is chosen, and makes it the default', async () => {
		const folder = fixtures.memoryFolder();
		const slot = fixtures.slot(fixtures.saveText('Ada', 2));
		await connect(folder, slot);
		expect(slot.loaded).toBe('ada-playthrough.json');
		expect(folder.files['ada-playthrough.json']).toBe(slot.text);
		expect((await readManifest(folder)).default).toBe('ada-playthrough.json');
	});

	it('does not keep a second copy when the folder is chosen again', async () => {
		const folder = fixtures.memoryFolder({ 'ada.json': fixtures.saveText('Ada') });
		const slot = fixtures.slot(fixtures.saveText('Ada'), 'ada.json');
		await connect(folder, slot);
		expect(Object.keys(folder.files)).toEqual(['ada.json']);
	});

	it('lists only saves, A to Z, with how far each has gone', async () => {
		const folder = fixtures.memoryFolder({ 'zed.json': fixtures.saveText('Zed', 3), 'notes.json': '{"x":1}', [MANIFEST]: '{}', 'ada.json': fixtures.saveText('Ada') });
		const kept = await listSaves(folder);
		expect(kept.map((save) => save.name)).toEqual(['ada.json', 'zed.json']);
		expect(kept[1].summary.findings).toBe(3);
	});

	it('refuses to put a save in play over one that is in no file', async () => {
		const folder = fixtures.memoryFolder({ 'b.json': fixtures.saveText('Bea') });
		const slot = fixtures.slot(fixtures.saveText('Ada'));
		const outcome = await load(folder, slot, 'b.json');
		expect(outcome.done).toBe(false);
		expect(parseSave(slot.text)?.clerk.given).toBe('Ada');
	});

	it('writes the save in play back to its file before loading another', async () => {
		const folder = fixtures.memoryFolder({ 'a.json': fixtures.saveText('Ada'), 'b.json': fixtures.saveText('Bea') });
		const slot = fixtures.slot(fixtures.saveText('Ada', 4), 'a.json');
		await load(folder, slot, 'b.json');
		expect(parseSave(folder.files['a.json'])?.countersigned).toHaveLength(4);
		expect(slot.loaded).toBe('b.json');
		expect(parseSave(slot.text)?.clerk.given).toBe('Bea');
	});

	it('puts the default back in play on unloading, and nothing when the default itself is unloaded', async () => {
		const folder = fixtures.memoryFolder({ 'a.json': fixtures.saveText('Ada'), 'b.json': fixtures.saveText('Bea') });
		await setDefault(folder, 'a.json');
		const slot = fixtures.slot(fixtures.saveText('Bea', 1), 'b.json');
		await unload(folder, slot);
		expect(parseSave(folder.files['b.json'])?.countersigned).toHaveLength(1);
		expect(slot.loaded).toBe('a.json');
		await unload(folder, slot);
		expect(slot).toEqual({ text: null, loaded: null });
	});

	it('will not keep a save under a name already taken', async () => {
		const folder = fixtures.memoryFolder({ 'ada.json': fixtures.saveText('Ada') });
		const outcome = await keep(folder, fixtures.slot(fixtures.saveText('Ada'), 'ada.json'), 'Ada');
		expect(outcome.done).toBe(false);
		expect(fileName('  Before Finding III! ')).toBe('before-finding-iii.json');
	});
});
