import { UI_TEXT } from './ui-text';
import type { Likeness, Person, Relation, StringType } from '../types';

/** Persons who can be established on the pinboard, with the post and the place that complete the card. */
export const PERSONS: Person[] = [
	{ id: 'loake', post: 'bookseller', places: ['bleed-bridge', 'loakes-stall'] },
	{ id: 'crake', post: 'master-printer', places: ['crakes-yard', 'tallow-stairs'] },
	{ id: 'nell', post: 'press-hand', places: ['crakes-yard', 'tallow-stairs'] },
	{ id: 'marl', post: 'compositor', places: ['crakes-yard', 'tallow-stairs'] },
	{ id: 'fenn', post: 'student-law', places: ['thrupps', 'sump-stairs'] },
	{ id: 'penhallow', post: 'curate', places: ['st-vanes'] },
	{ id: 'ambrose', post: 'lect-juris', places: ['quillet'] },
	{ id: 'thrupp', post: 'lodging-keeper', places: ['thrupps', 'sump-stairs'] },
	{ id: 'orrin', post: 'student-natphil', places: ['thrupps', 'sump-stairs'] },
	{ id: 'thackaberry', post: 'dean', places: ['quillet'] },
	{ id: 'varley', post: 'lect-civil', places: ['quillet'] },
	{ id: 'quode', post: 'porter', places: ['lodge', 'quillet'] },
	{ id: 'garrick', post: 'salon', places: ['garricks', 'canon-sump'] },
	{ id: 'sault', post: 'examining-clerk', places: ['chancery-row', 'mantle-court'] }
];

export const PERSON_BY_ID: Record<string, Person> = Object.fromEntries(PERSONS.map((person) => [person.id, person]));

/** The one card the Registry never confirms in a batch: it is settled by the last head. */
export const WITHHELD_PERSON = 'sault';

export const LIKENESSES: Likeness[] = [
	{
		id: 'lk-loake',
		person: 'loake',
		caption: 'Bridge Watch charge sheet. The stallholder.',
		style: 'sketch',
		features: { build: 'thin', age: 'mid', hair: 'short', tone: 'dark', facial: 'moustache', hat: 'bowler', collar: 'scarf', mark: 'eyepatch' }
	},
	{
		id: 'lk-a',
		person: 'crake',
		caption: 'Post 4. "A." The master.',
		style: 'sketch',
		features: { build: 'stout', age: 'mid', hair: 'bald', tone: 'dark', facial: 'whiskers', specs: 'round', collar: 'apron' }
	},
	{
		id: 'lk-b',
		person: 'nell',
		caption: 'Post 4. "B." The girl. Hair touched in with red chalk.',
		style: 'sketch',
		features: { build: 'thin', age: 'young', hair: 'short', tone: 'red', hat: 'cap', collar: 'apron', mark: 'freckles' }
	},
	{
		id: 'lk-c',
		person: 'fenn',
		caption: 'Post 4. "C." Soldier\'s coat.',
		style: 'sketch',
		features: { build: 'thin', age: 'young', hair: 'short', tone: 'fair', collar: 'soldier', mark: 'scar' }
	},
	{
		id: 'lk-m',
		person: 'marl',
		caption: 'Post 4. The old compositor. No letter.',
		style: 'sketch',
		features: { build: 'thin', age: 'old', hair: 'long', tone: 'white', facial: 'moustache', specs: 'ribbon', collar: 'apron' }
	},
	{
		id: 'lk-e',
		person: 'penhallow',
		caption: 'Post 7. "E."',
		style: 'sketch',
		features: { build: 'thin', age: 'mid', hair: 'short', tone: 'dark', collar: 'clerical', mark: 'winemark' }
	},
	{
		id: 'lk-d',
		person: 'ambrose',
		caption: 'Post 7. "D." Veiled.',
		style: 'sketch',
		features: { build: 'thin', age: 'mid', hair: 'bun', tone: 'dark', whiteLock: true, specs: 'round', hat: 'veil', collar: 'high' }
	},
	{
		id: 'lk-f',
		person: 'sault',
		caption: 'Post 7. "F." Face not got.',
		style: 'sketch',
		features: { build: 'thin', age: 'mid', hair: 'hidden', tone: 'dark', hat: 'brim', collar: 'muffler' }
	},
	{
		id: 'lk-t',
		person: 'thrupp',
		caption: 'Post 7. Stout woman of the lodging-house.',
		style: 'sketch',
		features: { build: 'stout', age: 'old', hair: 'short', tone: 'grey', hat: 'bonnet', collar: 'plain' }
	},
	{
		id: 'lk-o',
		person: 'orrin',
		caption: 'Post 7. Young woman with satchel.',
		style: 'sketch',
		features: { build: 'thin', age: 'young', hair: 'curly', tone: 'dark', collar: 'scarf', mark: 'chinburn' }
	},
	{
		id: 'lk-c2',
		person: 'fenn',
		caption: 'Post 7. Young man, cap. No letter given.',
		style: 'sketch',
		features: { build: 'thin', age: 'young', hair: 'short', tone: 'fair', hat: 'cap', collar: 'soldier', mark: 'scar' }
	},
	{
		id: 'lk-p1',
		person: 'thackaberry',
		caption: 'Law supper, Year 23. Standing, left.',
		style: 'photograph',
		features: { build: 'stout', age: 'old', hair: 'bald', tone: 'white', facial: 'beard', specs: 'ribbon', collar: 'cravat' }
	},
	{
		id: 'lk-p2',
		person: 'ambrose',
		caption: 'Law supper, Year 23. Standing, centre.',
		style: 'photograph',
		features: { build: 'thin', age: 'young', hair: 'bun', tone: 'dark', whiteLock: true, specs: 'round', collar: 'high' }
	},
	{
		id: 'lk-p3',
		person: 'varley',
		caption: 'Law supper, Year 23. Standing, right.',
		style: 'photograph',
		features: { build: 'thin', age: 'young', hair: 'curly', tone: 'dark', facial: 'moustache', collar: 'cravat' }
	},
	{
		id: 'lk-p4',
		person: 'quode',
		caption: 'Law supper, Year 23. Behind, with the tray.',
		style: 'photograph',
		features: { build: 'thin', age: 'mid', hair: 'short', tone: 'dark', facial: 'moustache', hat: 'cap', collar: 'plain' }
	},
	{
		id: 'lk-g',
		person: 'garrick',
		caption: 'The Looking-Glass. The hostess.',
		style: 'engraving',
		features: { build: 'thin', age: 'old', hair: 'high', tone: 'white', collar: 'cravat' }
	},
	{
		id: 'lk-g2',
		person: 'thackaberry',
		caption: 'The Looking-Glass. "A learned gentleman of the Quillet."',
		style: 'engraving',
		features: { build: 'stout', age: 'old', hair: 'bald', tone: 'white', facial: 'beard', specs: 'ribbon', hat: 'topper', collar: 'cravat' }
	}
];

export const LIKENESS_BY_ID: Record<string, Likeness> = Object.fromEntries(LIKENESSES.map((likeness) => [likeness.id, likeness]));

export interface StringKind {
	/** How the first person stands to the second: "employs". */
	label: string;
	/** The same tie read from the other end: "employed by". Absent where the tie reads one way only. */
	inverse?: string;
	/** True where the tie is the same from both ends, so that either order of the two cards answers. */
	symmetric: boolean;
}

const MUTUAL: StringType[] = ['betrothed', 'betrothed-former', 'married', 'married-former'];

/** Each kind of tie, from the review table: "forward/inverse" on one line. */
export const STRING_TYPES = Object.fromEntries(
	Object.entries(UI_TEXT.terms.strings).map(([type, text]) => {
		const [label, inverse] = text.split('/');
		return [type, { label, inverse, symmetric: MUTUAL.includes(type as StringType) }];
	})
) as Record<StringType, StringKind>;

/** Every connexion the Registry will confirm. */
export const RELATIONS: Relation[] = [
	{ from: 'crake', type: 'parent', to: 'nell' },
	{ from: 'crake', type: 'employs', to: 'marl' },
	{ from: 'penhallow', type: 'supplies', to: 'crake' },
	{ from: 'fenn', type: 'lodges', to: 'thrupp' },
	{ from: 'orrin', type: 'lodges', to: 'thrupp' },
	{ from: 'fenn', type: 'carries', to: 'crake' },
	{ from: 'nell', type: 'carries', to: 'ambrose' },
	{ from: 'thackaberry', type: 'shields', to: 'ambrose' },
	{ from: 'quode', type: 'informs', to: 'ambrose' },
	{ from: 'quode', type: 'informs', to: 'thackaberry' },
	{ from: 'ambrose', type: 'betrothed-former', to: 'varley' }
];
