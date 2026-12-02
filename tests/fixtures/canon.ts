import { playerTokens } from '../../src/lib/game/markup';

export const tokens = playerTokens('Ada', 'woman');

export const rename = { slip: 'names-act', from: 'Names Act', to: "Clerk's Act" };

/** A card, with the name in a title, in capitals, in a mark, as a search word and as an id, and a longer word it is part of. */
export const source = `import { x } from './Names Act';
export const card = {
	id: 'names-act',
	title: 'Names Act, RY 4',
	source: { type: 'index', terms: ['names act', 'names act of year four', 'names'] },
	body: \`# [[names-act|NAMES ACT]]

Under the [[names-act|Names Act]], and the Names Acts.\`
};
`;

/** A card found only by parts of its name. */
export const partial = `const card = { source: { type: 'index', terms: ['names'] }, body: \`# [[names-act|NAMES ACT]]\` };`;

export const corrections = JSON.stringify({
	a: { original: 'The Names Act.', note: 'Names Act', updated: '1' },
	b: { original: 'Other.', updated: '1' }
});
