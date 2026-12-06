import type { CaseDocument } from '../types';

/**
 * The Nomenclatorial Register: a card for the register itself and one entry for
 * every house (family) in the case, found in the card index under the surname
 * or the entry's number. Entry 4417, the one a Finding rests on, is kept with
 * the other index documents in `docs-index.ts` and is in the same form.
 *
 * An entry is about the name and nothing else. It gives no given name, no
 * post, no member of the house and no tie between people, because each of
 * those is something the player works out elsewhere.
 */
interface HouseEntry {
	/** The surname the entry is filed under, in lower case. */
	surname: string;
	number: number;
	/** The house as marked on the sheet. A standardised house is marked by its old, doubled name. */
	house: string;
	quarter: string;
	entered?: string;
	standardised?: string;
	sworn?: string;
	persons: string;
	struck?: string;
	/** Anything set out beneath the fields. */
	more?: string;
	/** The surnames in the title, where it is not the surname alone: a divided house names each of its parts. */
	titled?: string;
	/** Further surnames it is filed under: a divided house is filed under each of its parts. */
	alsoFiled?: string[];
	/** For a house entered anew at a division, whose surname already files the house it came from. */
	descendant?: boolean;
}

const capital = (word: string): string => word[0].toUpperCase() + word.slice(1);

function entry(house: HouseEntry): CaseDocument {
	const fields = [
		`Quarter: ${house.quarter}`,
		`First Entered: ${house.entered ?? 'RY 1'}`,
		`Standardised: ${house.standardised ?? 'not required'}`,
		`Head Sworn: ${house.sworn ?? 'yes'}`,
		`Persons Entered: ${house.persons}`,
		`Struck Off: ${house.struck ?? 'none'}`
	];
	const body = [`# Nomenclatorial Register: Entry ${house.number}\n## House of ${house.house}`, ...fields, ...(house.more ? [house.more] : [])].join('\n\n');
	const pencilled = body.includes('{{+') || body.includes('! ');
	return {
		id: house.descendant ? `names-${house.surname}-${house.number}` : `names-${house.surname}`,
		title: `Nomenclatorial Register: ${house.titled ?? capital(house.surname)} (entry ${house.number})`,
		shelf: 'Nomenclatorial Register',
		form: 'typed',
		face: 'machine-3',
		...(pencilled ? { annotators: ['registry-pencil'] } : {}),
		source: { type: 'index', terms: [house.surname, ...(house.alsoFiled ?? []), String(house.number), `entry ${house.number}`] },
		heads: [],
		particulars: `A Registry copy, typed without flaw.${pencilled ? ' Annotated in pencil.' : ''}`,
		body
	};
}

export const NAMES_DOCUMENTS: CaseDocument[] = [
	{
		id: 'names-registry',
		annotators: ['registry-pencil'],
		title: 'Nomenclatorial Register',
		shelf: 'Nomenclatorial Register',
		form: 'typed',
		face: 'machine-3',
		// Also filed under the one doubled house whose name is read only in its own withheld entry, so that asking for it leads somewhere.
		source: { type: 'index', terms: ['nomenclatorial register', 'ambrose-sault'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[names-register|NOMENCLATORIAL REGISTER]]

Established: RY 1

Holds: one entry for every house of the Republic {{+this division only}}

Filed By: the name of the house

Ask For: an entry by the name of its house, or by its number

Houses Entered: 9,611

Names Taken by Deed: entered under the house of origin

Houses Divided at Standardisation: closed, and each part entered anew

### Under the [[names-act|Edict of Nomenclatorial Parity]]

Old Names Standardised: 63

New Names Resulting: 97

Standardisations Outstanding: 81

Open To: officers of this Department {{+and to the house itself, on application; none yet granted}}`
	},
	entry({ surname: "crake", number: 2291, house: "[[house-crake|CRAKE]]", quarter: "[[tallowdrip|Tallowdrip]]", persons: "3", struck: "1 {{+RY 19}}" }),
	entry({ surname: "marl", number: 7740, house: "[[house-marl|MARL]]", quarter: "[[tallowdrip|Tallowdrip]]", sworn: "no {{+declined, RY 1; file opened}}", persons: "1" }),
	entry({ surname: "penhallow", number: 8102, house: "[[house-penhallow|PENHALLOW]]", quarter: "[[liberty|St Vane's Liberty]]", entered: "RY 22 {{+transferred from another division}}", persons: "1" }),
	entry({ surname: "thackaberry", number: 1582, house: "[[thackaberry-lisle|THACKABERRY-LISLE]]", quarter: "[[canon-sump|Canon Sump]] {{+house let since RY 6}}", standardised: "RY 9, under the [[names-act|Edict of Nomenclatorial Parity]]", sworn: "yes {{+promptly}}", persons: "3", titled: "Thackaberry & Lisle", alsoFiled: ["lisle"], more: "### Of the House at Standardisation\n\nThe head, taking THACKABERRY.\nTwo others, electing LISLE.\n\n### Houses Entered at Division\n\nEntry 7826: [[house-thackaberry|THACKABERRY]]\n\nEntry 2364: [[house-lisle|LISLE]]" }),
	entry({ surname: "thackaberry", number: 7826, descendant: true, house: "[[house-thackaberry|THACKABERRY]]", quarter: "[[canon-sump|Canon Sump]]", entered: "RY 9", persons: "1" }),
	entry({ surname: "lisle", number: 2364, descendant: true, house: "[[house-lisle|LISLE]]", quarter: "[[tallowdrip|Tallowdrip]]", entered: "RY 9", persons: "2" }),
	entry({ surname: "fenn", number: 6035, house: "[[house-fenn|FENN]]", quarter: "[[retorts|the Retorts]]", persons: "4", struck: "1 {{+RY 30}}", more: "! One of the house in default, RY 31." }),
	entry({ surname: "orrin", number: 6871, house: "[[house-orrin|ORRIN]]", quarter: "[[retorts|the Retorts]]", persons: "5 {{+one an augur, unlicensed}}" }),
	entry({ surname: "quode", number: 3920, house: "[[house-quode|QUODE]]", quarter: "[[scrivel-hook|Scrivel Hook]]", persons: "2" }),
	entry({ surname: "loake", number: 512, house: "[[house-loake|LOAKE]]", quarter: "[[liberty|St Vane's Liberty]]", persons: "6", struck: "2" }),
	entry({ surname: "thrupp", number: 5348, house: "[[house-thrupp|THRUPP]]", quarter: "[[liberty|St Vane's Liberty]]", persons: "2", struck: "1 {{+a serjeant of the Watch}}" }),
	entry({ surname: "garrick", number: 2907, house: "[[garrick-thorne|GARRICK-THORNE]]", quarter: "[[canon-sump|Canon Sump]]", standardised: "RY 17, under the [[names-act|Edict of Nomenclatorial Parity]] {{+third notice; no choice made, the registering officer chose}}", persons: "5", struck: "2", titled: "Garrick & Thorne", alsoFiled: ["thorne"], more: "### Of the House at Standardisation\n\nThe head, a widow, taking GARRICK.\nTwo others, electing THORNE.\n\n### Houses Entered at Division\n\nEntry 6458: [[house-garrick|GARRICK]]\n\nEntry 1937: [[house-thorne|THORNE]]" }),
	entry({ surname: "garrick", number: 6458, descendant: true, house: "[[house-garrick|GARRICK]]", quarter: "[[canon-sump|Canon Sump]]", entered: "RY 17", persons: "1" }),
	entry({ surname: "thorne", number: 1937, descendant: true, house: "[[house-thorne|THORNE]]", quarter: "[[scrivel-hook|Scrivel Hook]]", entered: "RY 17", persons: "2" }),
	entry({ surname: "varley", number: 7213, house: "[[house-varley|VARLEY]]", quarter: "[[scrivel-hook|Scrivel Hook]]", persons: "3", struck: "1 {{+front works, RY 24}}" }),
	entry({ surname: "hask", number: 4980, house: "[[house-hask|HASK]]", quarter: "[[retorts|the Retorts]]", persons: "1 {{+no kin entered}}" }),
	entry({ surname: "pell", number: 37, house: "[[house-pell|PELL]]", quarter: "[[scrivel-hook|Scrivel Hook]]", persons: "1" }),
	entry({ surname: "gribble", number: 5666, house: "[[house-gribble|GRIBBLE]]", quarter: "[[retorts|the Retorts]]", persons: "4 {{+one called to the colours, RY 31}}" }),
	entry({ surname: "scrape", number: 6209, house: "[[house-scrape|SCRAPE]]", quarter: "[[retorts|the Retorts]]", persons: "2" }),
	entry({ surname: "tibbs", number: 1123, house: "[[house-tibbs|TIBBS]]", quarter: "[[scrivel-hook|Scrivel Hook]]", persons: "1" }),
	entry({ surname: "lanyard", number: 3391, house: "[[house-lanyard|LANYARD]]", quarter: "[[tallowdrip|Tallowdrip]]", persons: "7", struck: "1 {{+RY 28}}" }),
	entry({ surname: "tolladay", number: 846, house: "[[house-tolladay|TOLLADAY]]", quarter: "[[canon-sump|Canon Sump]]", entered: "RY 5 {{+on the second sweep}}", persons: "2" }),
	entry({ surname: "vetch", number: 7488, house: "[[house-vetch|VETCH]]", quarter: "[[scrivel-hook|Scrivel Hook]]", entered: "RY 12", persons: "3" }),
	entry({ surname: "pellow", number: 9015, house: "[[house-pellow|PELLOW]]", quarter: "[[scrivel-hook|Scrivel Hook]]", entered: "RY 14 {{+transferred from another division}}", persons: "5" }),
	entry({ surname: "coyle", number: 264, house: "[[house-coyle|COYLE]]", quarter: "[[liberty|St Vane's Liberty]]", persons: "9", struck: "8 {{+the house will close with the head}}" }),
	entry({ surname: "bellwether", number: 4126, house: "[[house-bellwether|BELLWETHER]]", quarter: "[[scrivel-hook|Scrivel Hook]]", persons: "4" }),
	entry({ surname: "hobday", number: 3057, house: "[[house-hobday|HOBDAY]]", quarter: "[[tallowdrip|Tallowdrip]]", entered: "RY 2", persons: "3" }),
	entry({ surname: "nance", number: 3058, house: "[[house-nance|NANCE]]", quarter: "[[tallowdrip|Tallowdrip]]", entered: "RY 2", sworn: "yes {{+twice}}", persons: "2" }),
	entry({ surname: "eade", number: 5871, house: "[[house-eade|EADE]]", quarter: "[[liberty|St Vane's Liberty]]", sworn: "yes {{+assent presumed}}", persons: "1" })
];
