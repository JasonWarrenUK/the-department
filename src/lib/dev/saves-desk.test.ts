import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/saves-desk';
import { answer, isSaveName } from './saves-desk';

describe('the dev server saves desk', () => {
	it('takes only plain .json names directly in the folder', () => {
		for (const name of ['ada.json', 'saves.json', 'before-finding-iii.json', 'Ada (2).json']) expect(isSaveName(name), name).toBe(true);
		for (const name of ['../x.json', '..', 'sub/x.json', '/etc/x.json', '.hidden.json', 'x.txt', 'x.json/', '', 'x\\..\\y.json', `${'a'.repeat(120)}.json`, 7]) {
			expect(isSaveName(name), String(name)).toBe(false);
		}
	});

	it('writes a save, lists it and reads it back', () => {
		const folder = fixtures.folder();
		expect(answer(folder, fixtures.post('ada.json', '{"version":2}')).status).toBe(200);
		expect(JSON.parse(answer(folder, fixtures.get()).body)).toEqual({ folder, names: ['ada.json'] });
		expect(answer(folder, fixtures.get('ada.json')).body).toBe('{"version":2}');
	});

	it('makes the folder on the first write, and lists nothing before it', () => {
		const folder = join(fixtures.folder(), 'not-yet');
		expect(JSON.parse(answer(folder, fixtures.get()).body).names).toEqual([]);
		answer(folder, fixtures.post('ada.json', '{}'));
		expect(existsSync(join(folder, 'ada.json'))).toBe(true);
	});

	it('never writes outside the folder', () => {
		const folder = join(fixtures.folder(), 'saves');
		const reply = answer(folder, fixtures.post('../escaped.json', '{}'));
		expect(reply.status).toBe(400);
		expect(existsSync(join(dirname(folder), 'escaped.json'))).toBe(false);
	});

	it('never reads outside the folder', () => {
		const folder = join(fixtures.folder(), 'saves');
		writeFileSync(join(dirname(folder), 'secret.json'), '{}');
		expect(answer(folder, fixtures.get('../secret.json')).status).toBe(400);
	});

	it('refuses a write that another site could send without asking', () => {
		const folder = fixtures.folder();
		expect(answer(folder, fixtures.post('ada.json', '{}', 'text/plain')).status).toBe(415);
		expect(existsSync(join(folder, 'ada.json'))).toBe(false);
	});

	it('refuses text that is not JSON, and leaves the file as it was', () => {
		const folder = fixtures.folder();
		answer(folder, fixtures.post('ada.json', '{"kept":true}'));
		expect(answer(folder, fixtures.post('ada.json', 'not json')).status).toBe(400);
		expect(readFileSync(join(folder, 'ada.json'), 'utf8')).toBe('{"kept":true}');
	});

	it('replaces a save whole, leaving nothing half written beside it', () => {
		const folder = fixtures.folder();
		answer(folder, fixtures.post('ada.json', '{"version":1}'));
		answer(folder, fixtures.post('ada.json', '{"version":2}'));
		expect(readFileSync(join(folder, 'ada.json'), 'utf8')).toBe('{"version":2}');
		expect(readdirSync(folder)).toEqual(['ada.json']);
	});

	it('keeps the old save, and does not list the remains, when a write was cut short', () => {
		const folder = fixtures.folder();
		answer(folder, fixtures.post('ada.json', '{"kept":true}'));
		// What a write stopped part way through leaves behind.
		writeFileSync(join(folder, 'ada.json.tmp'), '{"kep');
		expect(answer(folder, fixtures.get('ada.json')).body).toBe('{"kept":true}');
		expect(JSON.parse(answer(folder, fixtures.get()).body).names).toEqual(['ada.json']);
	});

	it('passes over files that are not saves when listing', () => {
		const folder = fixtures.folder();
		writeFileSync(join(folder, 'notes.txt'), '');
		writeFileSync(join(folder, '.hidden.json'), '{}');
		expect(JSON.parse(answer(folder, fixtures.get()).body).names).toEqual([]);
	});

	it('answers a missing save as missing', () => {
		expect(answer(fixtures.folder(), fixtures.get('nobody.json')).status).toBe(404);
	});
});
