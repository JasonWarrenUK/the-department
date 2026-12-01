import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DOCUMENTS } from './index';

interface Authorship {
	body: string;
	red?: string;
	pencil?: string;
	violet?: string;
	correction?: string;
}

interface Register {
	authors: Record<string, { who: string; wit: string; markers: string[] }>;
	documents: Record<string, Authorship>;
	byPrefix: Record<string, Authorship>;
}

const register = JSON.parse(readFileSync('docs/SPOILERS-authors.json', 'utf8')) as Register;

const entryFor = (id: string): Authorship | undefined =>
	register.documents[id] ?? Object.entries(register.byPrefix).find(([prefix]) => id.startsWith(prefix))?.[1];

/** Which other hands a document's markup shows, beside the one that wrote the body. */
function handsIn(body: string): (keyof Authorship)[] {
	const lines = body.split('\n').map((line) => line.trim());
	const hands: (keyof Authorship)[] = [];
	if (lines.some((line) => line.startsWith('!r '))) hands.push('red');
	if (lines.some((line) => line.startsWith('!p ')) || body.includes('{{+')) hands.push('pencil');
	if (lines.some((line) => line.startsWith('! '))) hands.push('violet');
	if (/\{\{[^+}][^}]*=>/.test(body)) hands.push('correction');
	return hands;
}

describe('the register of authors', () => {
	it('names who wrote every document, and every other hand on it', () => {
		for (const document of DOCUMENTS) {
			const entry = entryFor(document.id);
			expect(entry, document.id).toBeDefined();
			for (const hand of ['body', ...handsIn(document.body)] as (keyof Authorship)[]) {
				expect(entry![hand], `${document.id}: ${hand}`).toBeDefined();
				expect(register.authors[entry![hand]!], `${document.id}: ${hand}`).toBeDefined();
			}
		}
	});

	it('gives every author markers to match a new document against', () => {
		for (const [id, author] of Object.entries(register.authors)) expect(author.markers?.length ?? 0, id).toBeGreaterThan(0);
	});

	it('lists no document that does not exist and no author who wrote nothing', () => {
		const ids = new Set(DOCUMENTS.map((document) => document.id));
		expect(Object.keys(register.documents).filter((id) => !ids.has(id))).toEqual([]);
		const used = new Set(DOCUMENTS.flatMap((document) => Object.values(entryFor(document.id) ?? {})));
		expect(Object.keys(register.authors).filter((author) => !used.has(author))).toEqual([]);
	});
});
