/** Kinds of slip the clerk can file in the tray. A blank accepts exactly one kind. */
export type SlipKind = 'person' | 'alias' | 'place' | 'post' | 'body' | 'thing';

export interface Slip {
	id: string;
	kind: SlipKind;
	/** May contain player tokens such as {given}. */
	label: string;
}

/** A date in the Republican calendar: twelve months of thirty days. */
export interface RepublicanDate {
	month: number;
	day: number;
}

export type RecordClass = 'watch' | 'examination' | 'post' | 'seizure';

export type DocumentSource =
	| { type: 'box'; box: number }
	/**
	 * Filed in the card index. With `gate`, held in the strongroom until that Finding is countersigned.
	 * With `box` as well, sent down in that box on the countersignature, whether or not its card was ever turned up.
	 */
	| { type: 'index'; terms: string[]; gate?: string; box?: number }
	| { type: 'record'; recordClass: RecordClass; keys: string[]; date: RepublicanDate }
	| { type: 'personal'; person: string }
	/** Sent up from the Registry's cross-index once this many strings on the board are confirmed. */
	| { type: 'cross'; strings: number }
	/** The Registrar's notice, sent when this Finding is countersigned if a card it releases from the strongroom is already on the counter. */
	| { type: 'notice'; gate: string }
	| { type: 'attachment'; parent: string };

export type DocumentForm = 'typed' | 'hand' | 'print';

export interface CaseDocument {
	id: string;
	title: string;
	/** Where the paper came from, as shown in the desk list. */
	shelf: string;
	form: DocumentForm;
	/** A hand, a writing machine or a fount, depending on form. */
	face: string;
	source: DocumentSource;
	/** Heads of the Finding this paper bears on, for the file tracker. */
	heads: string[];
	body: string;
	/** The Department's own label on a paper it did not write, shown apart from the paper. */
	docket?: string;
	/** The paper itself: its stock, as it looks. Named in the particulars and drawn on the sheet. */
	stock?: string;
	/** What has been done to the sheet: torn, cut, stained, pinned and so on. */
	wear?: string[];
	/** Who has added to the sheet since it was written, by their ids in `annotators.ts`. A mark is the first one's unless it is numbered. */
	annotators?: string[];
	/** What it is written with, where that is not plain black ink or type. */
	medium?: string;
	/** What the paper shows when held to the light. */
	particulars: string;
	likenesses?: string[];
}

export interface PortraitFeatures {
	build: 'thin' | 'stout';
	age: 'young' | 'mid' | 'old';
	hair: 'bald' | 'short' | 'long' | 'bun' | 'curly' | 'high' | 'hidden';
	tone: 'dark' | 'fair' | 'white' | 'grey' | 'red';
	whiteLock?: boolean;
	facial?: 'whiskers' | 'moustache' | 'beard';
	specs?: 'round' | 'ribbon';
	hat?: 'cap' | 'bonnet' | 'veil' | 'topper' | 'bowler' | 'brim';
	collar: 'apron' | 'clerical' | 'cravat' | 'high' | 'soldier' | 'scarf' | 'plain' | 'muffler';
	mark?: 'scar' | 'winemark' | 'chinburn' | 'eyepatch' | 'freckles';
}

export interface Likeness {
	id: string;
	/** Person slip id of the sitter. */
	person: string;
	caption: string;
	style: 'sketch' | 'photograph' | 'engraving';
	features: PortraitFeatures;
}

export interface Person {
	/** Person slip id. */
	id: string;
	/** Post slip id that completes this person's card. */
	post: string;
	/** Place slips, any one of which rightly says where this person is to be found. */
	places: string[];
}

export type StringType =
	| 'parent'
	| 'betrothed'
	| 'betrothed-former'
	| 'married'
	| 'married-former'
	| 'employs'
	| 'supplies'
	| 'lodges'
	| 'shields'
	| 'informs'
	| 'carries';

export interface Relation {
	from: string;
	type: StringType;
	to: string;
}

export interface Blank {
	id: string;
	kind: SlipKind | 'date';
	answer: string | RepublicanDate;
}

export interface Section {
	id: string;
	numeral: string;
	title: string;
	/** Clerk's prose with {blankId} placeholders. */
	text: string;
	blanks: Blank[];
	/** The Registrar's note on countersigning. */
	countersign: string;
	/** Box of papers sent down on countersignature, if any. */
	releasesBox?: number;
	/** Classes of record the clerk is cleared to requisition once this Finding is countersigned. */
	clears?: RecordClass[];
}

export interface LedgerCell {
	row: string;
	hour: number;
	state: 'open' | 'given' | 'closed';
	/** Place slip id for open and given cells. */
	answer?: string;
	note?: string;
}

export interface LedgerRow {
	id: string;
	label: string;
}

export type HintLine = [courteous: string, brisk: string, curt: string];

export interface HintTopic {
	id: string;
	/** Section id, 'ledger', 'board' or 'general'. */
	unit: string;
	question: string;
	/** Three steps, each written three ways: courteous, brisk and curt. */
	tiers: [HintLine, HintLine, HintLine];
}
