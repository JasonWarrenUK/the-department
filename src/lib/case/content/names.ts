/**
 * How much of a person's name the clerk has seen so far. A slip says no more
 * than that: a surname, then an initial, then the given name.
 */
export type NameLevel = 0 | 1 | 2;

interface PersonName {
	surname: string;
	/** As it is abbreviated in the papers, without the full stop: "J", or "Wm". */
	initial?: string;
	/** The given name, or "{given}" for the clerk. */
	given?: string;
	/** A name the person goes by, which a paper may use alone. */
	called?: string;
}

export const PERSON_NAMES: Record<string, PersonName> = {
	sault: { surname: 'Sault', given: '{given}' },
	ambrose: { surname: 'Ambrose', initial: 'H', given: 'Hesper' },
	crake: { surname: 'Crake', initial: 'J', given: 'Josiah' },
	nell: { surname: 'Crake', initial: 'E', given: 'Eleanor', called: 'Nell' },
	marl: { surname: 'Marl', initial: 'E', given: 'Ezekiel' },
	penhallow: { surname: 'Penhallow', initial: 'A', given: 'Aldous' },
	thackaberry: { surname: 'Thackaberry', initial: 'C', given: 'Cornelius' },
	fenn: { surname: 'Fenn', initial: 'T', given: 'Tobias' },
	orrin: { surname: 'Orrin', initial: 'M', given: 'Maud' },
	quode: { surname: 'Quode', initial: 'S', given: 'Silas' },
	loake: { surname: 'Loake', initial: 'P', given: 'Phineas' },
	thrupp: { surname: 'Thrupp', initial: 'A', given: 'Abigail' },
	garrick: { surname: 'Garrick', initial: 'E', given: 'Euphemia' },
	varley: { surname: 'Varley', initial: 'J', given: 'Jonas' },
	hask: { surname: 'Hask', initial: 'B', given: 'Barnaby' },
	pell: { surname: 'Pell', initial: 'O', given: 'Octavia' },
	gribble: { surname: 'Gribble', initial: 'A', given: 'Amos' },
	scrape: { surname: 'Scrape', initial: 'O', given: 'Ottoline' },
	tibbs: { surname: 'Tibbs', initial: 'D', given: 'Dunmow' },
	lanyard: { surname: 'Lanyard', initial: 'H', given: 'Hob' },
	tolladay: { surname: 'Tolladay', initial: 'H', given: 'Hieronymus' },
	vetch: { surname: 'Vetch', initial: 'J', given: 'Jabez' },
	pellow: { surname: 'Pellow', initial: 'C', given: 'Crispin' },
	coyle: { surname: 'Coyle' },
	bellwether: { surname: 'Bellwether' },
	hobday: { surname: 'Hobday', initial: 'Wm', given: 'William' },
	nance: { surname: 'Nance', initial: 'Thos', given: 'Thomas' },
	eade: { surname: 'Eade', initial: 'L', given: 'Lemuel' }
};

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * How much of a person's name one mention of them shows. The text is the
 * mention as written in the paper's markup, before the clerk's own name is
 * filled in.
 */
export function nameLevel(personId: string, mention: string): NameLevel {
	const name = PERSON_NAMES[personId];
	if (!name) return 0;
	if (name.given && new RegExp(`(?<![A-Za-z])${escape(name.given)}(?![A-Za-z])`, 'i').test(mention)) return 2;
	if (name.called && new RegExp(`\\b${escape(name.called)}\\b`, 'i').test(mention)) return 1;
	if (name.initial && new RegExp(`(?<![A-Za-z])${escape(name.initial)}\\.`).test(mention)) return 1;
	return 0;
}

/** What a person's slip says, given how much of the name the clerk has seen. May contain {given}. */
export function personLabel(personId: string, level: NameLevel): string | undefined {
	const name = PERSON_NAMES[personId];
	if (!name) return undefined;
	const called = name.called ? ` (${name.called})` : '';
	if (level >= 2 && name.given) return `${name.surname}, ${name.given}${called}`;
	if (level >= 1 && name.called && !name.initial) return name.called;
	if (level >= 1 && name.called) return `${name.surname}${called}`;
	if (level >= 1 && name.initial) return `${name.surname}, ${name.initial}.`;
	return name.surname;
}
