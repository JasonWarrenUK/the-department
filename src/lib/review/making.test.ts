import { describe, expect, it } from 'vitest';
import { REGISTER } from '../../../docs/SPOILERS-authors';
import { DOCUMENTS, FACE_FLAWS } from '$lib/case/content';
import { authorshipOf, creditsFor, makerOf } from './hands';
import { resolveMaking, writtenMaking } from './making';

const made = (written: string, by = 'hask') => {
	const resolved = resolveMaking(REGISTER, written, by);
	if (!resolved.ok) throw new Error(resolved.problem);
	return resolved.making;
};

describe('how a document was made', () => {
	it('tells five ways of Tibbs making a document apart, from what Jason writes', () => {
		const five = ['Tibbs, by hand', 'Tibbs, typed', 'Tibbs, typed on mine', 'Tibbs, printed on Crake', 'Tibbs, printed on H'].map((written) => made(written));
		expect(five).toEqual([
			{ author: 'tibbs', form: 'hand', face: 'neat', medium: undefined },
			{ author: 'tibbs', form: 'typed', face: 'machine-11' },
			{ author: 'tibbs', form: 'typed', face: 'machine-14' },
			{ author: 'tibbs', form: 'print', face: 'fount-crake' },
			{ author: 'tibbs', form: 'print', face: 'fount-plain' }
		]);
		// Each is credited to Tibbs, and each looks different.
		const register = { ...REGISTER, documents: { ...REGISTER.documents, test: { body: 'tibbs' } } };
		const credits = five.map((making) => creditsFor(register, { id: 'test', body: 'Text.', ...making })[0]);
		expect(credits.every((credit) => credit.author === 'tibbs')).toBe(true);
		expect(new Set(credits.map((credit) => credit.material)).size).toBe(5);
	});

	it('draws a fault on every machine but the flawless one and the one of another pattern', () => {
		const faultless = Object.keys(REGISTER.means).filter((face) => REGISTER.means[face].form === 'typed' && !FACE_FLAWS[face]);
		expect(faultless).toEqual(['machine-3', 'machine-committee']);
	});

	it('keeps the author when no name is given', () => {
		expect(made('typed on mine', 'tibbs').author).toBe('tibbs');
		expect(made('typed', 'hask').face).toBe('machine-9');
	});

	it('asks when what is written is not enough', () => {
		for (const written of ['Gribble, by hand', 'Tibbs, printed', 'Nobody, typed', 'carved', 'typed on H']) expect(resolveMaking(REGISTER, written, 'hask').ok, written).toBe(false);
		expect(made('Gribble, by hand in pencil').medium).toBe('pencil-soft');
	});

	it('writes every document in the case in words that resolve back to it', () => {
		for (const document of DOCUMENTS) {
			const by = makerOf(REGISTER, document) ?? authorshipOf(REGISTER, document.id)!.body!;
			const written = writtenMaking(REGISTER, document);
			expect(made(written, by), document.id).toEqual({ author: by, form: document.form, face: document.face, ...(document.form === 'hand' ? { medium: document.medium } : {}) });
		}
	});
});
