import type { LedgerCell, LedgerRow, Section } from '../types';
import { UI_TEXT } from './ui-text';

/** The sections of the Finding, issued one at a time as the Registrar countersigns. */
export const SECTIONS: Section[] = [
	{
		id: 's1',
		numeral: 'I',
		title: 'The Instrument',
		text: 'The papers styled "The Unlit Lamp" are signed "{s1-alias}", an obvious alias. The sample we are aware of claims to be the seventh edition; it was taken on {s1-date}, upon {s1-place}. It was found on the stall of {s1-person}, {s1-post}, and is printed upon {s1-paper} paper, which is not publicly available for purchase.',
		blanks: [
			{ id: 's1-alias', kind: 'alias', answer: 'wick' },
			{ id: 's1-date', kind: 'date', answer: { month: 9, day: 5 } },
			{ id: 's1-place', kind: 'place', answer: 'bleed-bridge' },
			{ id: 's1-person', kind: 'person', answer: 'loake' },
			{ id: 's1-post', kind: 'post', answer: 'bookseller' },
			{ id: 's1-paper', kind: 'thing', answer: 'canon-laid' }
		],
		countersign: 'I am pleased to see that you are able to read a watermark and to reconcile one calendar with another, which has not been true of every clerk entrusted with a first file. Mr Hask\'s returns are sent down to you herewith, although you may find that they bear rather more upon later Findings than upon the next. You are cleared, from this morning, to requisition examinations and opened post; the seizure lists and the watch returns I shall keep by me a little longer, it being my experience that a clerk upon a first file is better served by two classes of record than by four. In the matter of the press, you may think it profitable to begin with the paper and with the question of to whom it is issued. Mr Tibbs has been good enough to lend you his concordance rule and to pin a blank almanac above your desk, so that the Department need not rely upon your arithmetic a second time.',
		releasesBox: 1,
		clears: ['examination', 'post']
	},
	{
		id: 's2',
		numeral: 'II',
		title: 'The Press',
		text: 'We are satisfied that the Lamp is printed at {s2-place} by {s2-printer}, {s2-printer-post}, who is known to the other parties as "{s2-printer-alias}". The type appears to be set by {s2-comp}, {s2-comp-post}, who was formerly in the employ of {s2-office}. The paper is drawn from the Diocesan allocation to {s2-church} and is, we believe, diverted by {s2-priest}, {s2-priest-post}, who is known to the other parties as "{s2-priest-alias}".',
		blanks: [
			{ id: 's2-place', kind: 'place', answer: 'crakes-yard' },
			{ id: 's2-printer', kind: 'person', answer: 'crake' },
			{ id: 's2-printer-post', kind: 'post', answer: 'master-printer' },
			{ id: 's2-printer-alias', kind: 'alias', answer: 'chandler' },
			{ id: 's2-comp', kind: 'person', answer: 'marl' },
			{ id: 's2-comp-post', kind: 'post', answer: 'compositor' },
			{ id: 's2-office', kind: 'body', answer: 'kings-printing-office' },
			{ id: 's2-church', kind: 'place', answer: 'st-vanes' },
			{ id: 's2-priest', kind: 'person', answer: 'penhallow' },
			{ id: 's2-priest-post', kind: 'post', answer: 'curate' },
			{ id: 's2-priest-alias', kind: 'alias', answer: 'verger' }
		],
		countersign: 'It would appear that a believer in the Republic, an adherent of the late King and a priest have found it possible to share a single press. I trust you will not think it improper of me to observe that Mr Hask\'s theory of the affair made provision for only the second of them. You are now cleared to requisition the seizure lists, and I send down with this a day book which I had thought it prudent to keep by me until the press was found.',
		releasesBox: 2,
		clears: ['seizure']
	},
	{
		id: 's3',
		numeral: 'III',
		title: 'The Carriage',
		text: 'The eighth edition is understood to have been printed on {s3-date}. The author\'s fair copy is conveyed to the press by {s3-copy}, who is known to the other parties as "{s3-copy-alias}". Printed copies are carried from the yard by {s3-carrier}, {s3-carrier-post}, to the crypt of {s3-crypt}, and are afterwards distributed at the Schools by {s3-giver}. It may be noted that the carrier and the distributor both lodge at {s3-lodging}.',
		blanks: [
			{ id: 's3-date', kind: 'date', answer: { month: 9, day: 14 } },
			{ id: 's3-copy', kind: 'person', answer: 'nell' },
			{ id: 's3-copy-alias', kind: 'alias', answer: 'sparrow' },
			{ id: 's3-carrier', kind: 'person', answer: 'fenn' },
			{ id: 's3-carrier-post', kind: 'post', answer: 'student-law' },
			{ id: 's3-crypt', kind: 'place', answer: 'st-vanes' },
			{ id: 's3-giver', kind: 'person', answer: 'orrin' },
			{ id: 's3-lodging', kind: 'place', answer: 'thrupps' }
		],
		countersign: 'You have now followed the paper from a veil to a handcart, from a handcart to a crypt and from a crypt to a satchel, and I am obliged to you. I must next ask you to account for a single evening of it, hour by hour; Schedule A is accordingly issued with your next Finding. You are cleared to requisition the watch returns for the purpose, and two day books of that evening, which I have held until you should have a use for them, are sent down to you herewith.',
		releasesBox: 3,
		clears: ['watch']
	},
	{
		id: 's4',
		numeral: 'IV',
		title: 'The Night of the Fourteenth',
		text: 'The return of Post 4 cannot be relied upon for the period between a quarter to eight and a quarter past nine, its watcher ({s4-watcher}) having been absent from the post and present, for the whole of that period, at {s4-pub}. The young man observed at the chapel by Post 7 is the party designated {s4-letter}. We identify him as {s4-man}; and in the porch after evensong, the fair copy of the ninth edition was passed by {s4-giver} to {s4-taker}. The movements of the parties throughout the evening are set out in Schedule A.',
		blanks: [
			{ id: 's4-watcher', kind: 'person', answer: 'gribble' },
			{ id: 's4-pub', kind: 'place', answer: 'ram-retort' },
			{ id: 's4-letter', kind: 'alias', answer: 'sub-c' },
			{ id: 's4-man', kind: 'person', answer: 'fenn' },
			{ id: 's4-giver', kind: 'alias', answer: 'sub-d' },
			{ id: 's4-taker', kind: 'person', answer: 'nell' }
		],
		countersign: 'I have thought it proper to send for Mr Gribble. I expect that he will have a great deal to say on the subject of his evening, and I intend to give him every opportunity of saying it. In the meantime I send down a standing file of Mr Hask\'s, which I had not thought it useful to put before you until the evening was accounted for.',
		releasesBox: 4
	},
	{
		id: 's5',
		numeral: 'V',
		title: 'The Protection',
		text: 'Warning that the Committee had referred the matter upward was conveyed to the parties by {s5-uncle}, {s5-uncle-post}, who is known to them as "{s5-uncle-alias}"; he is himself the sitting member of {s5-committee} and is received as a guest at the table of {s5-host}. The Department\'s informant LINNET is to be identified as {s5-linnet}, {s5-linnet-post}. The anonymous information of Year 24 against {s5-victim} was typed upon {s5-machine}, a machine which was then, and remains now, on issue to {s5-typist}.',
		blanks: [
			{ id: 's5-uncle', kind: 'person', answer: 'thackaberry' },
			{ id: 's5-uncle-post', kind: 'post', answer: 'dean' },
			{ id: 's5-uncle-alias', kind: 'alias', answer: 'uncle' },
			{ id: 's5-committee', kind: 'body', answer: 'committee-of-letters' },
			{ id: 's5-host', kind: 'person', answer: 'garrick' },
			{ id: 's5-linnet', kind: 'person', answer: 'quode' },
			{ id: 's5-linnet-post', kind: 'post', answer: 'porter' },
			{ id: 's5-victim', kind: 'person', answer: 'varley' },
			{ id: 's5-machine', kind: 'thing', answer: 'machine-14' },
			{ id: 's5-typist', kind: 'person', answer: 'sault' }
		],
		countersign: 'I will own that I had wondered whether you would bring yourself to write the last name. You will now have need of entry 4417 of the Nomenclatorial Register, which I have accordingly had brought down from my strongroom for your use.'
	},
	{
		id: 's6',
		numeral: 'VI',
		title: 'The Author',
		text: 'The party signing as "WICK" is {s6-author}, {s6-author-post}, who appears in the watch returns as {s6-letter}. The fair copy of the ninth edition is, on comparison, in her hand. She was at one time to have married {s6-betrothed}. She is the elder child of {s6-house}, a house since standardised under the Edict of Nomenclatorial Parity. The younger child of that house is {s6-younger}.',
		blanks: [
			{ id: 's6-author', kind: 'person', answer: 'ambrose' },
			{ id: 's6-author-post', kind: 'post', answer: 'lect-juris' },
			{ id: 's6-letter', kind: 'alias', answer: 'sub-d' },
			{ id: 's6-betrothed', kind: 'person', answer: 'varley' },
			{ id: 's6-house', kind: 'body', answer: 'ambrose-sault' },
			{ id: 's6-younger', kind: 'person', answer: 'sault' }
		],
		countersign: 'I note that you have left nothing out, although Mr Hask was good enough to assure me that you would. One Finding remains to be made. The documents that bear upon it were, until this morning, in Mr Hask\'s keeping, and I have thought it best to relieve him of them.',
		releasesBox: 6
	},
	{
		id: 's7',
		numeral: 'VII',
		title: 'Subject F',
		text: 'The party designated Subject F is {s7-f}, {s7-post} of this Department, upon whom a file was opened by {s7-opener}. That file was opened on {s7-date}. At nine o\'clock on the night of the Fourteenth, F was in fact at {s7-true} and cannot have been at {s7-false}. The line in the return of Post 4 which asserts otherwise is, on inspection, in the hand of {s7-forger}.',
		blanks: [
			{ id: 's7-f', kind: 'person', answer: 'sault' },
			{ id: 's7-post', kind: 'post', answer: 'examining-clerk' },
			{ id: 's7-opener', kind: 'person', answer: 'hask' },
			{ id: 's7-date', kind: 'date', answer: { month: 9, day: 2 } },
			{ id: 's7-true', kind: 'place', answer: 'mantle-court' },
			{ id: 's7-false', kind: 'place', answer: 'crakes-yard' },
			{ id: 's7-forger', kind: 'person', answer: 'hask' }
		],
		countersign: 'Countersigned.'
	}
];

/**
 * Identities the Finding itself states. Once the Registrar has ticked every
 * gap an identity rests on, it is written in ink wherever the cover name occurs.
 */
export const IDENTITIES: { alias: string; is: string; blanks: string[] }[] = [
	{ alias: 'chandler', is: 'crake', blanks: ['s2-printer', 's2-printer-alias'] },
	{ alias: 'verger', is: 'penhallow', blanks: ['s2-priest', 's2-priest-alias'] },
	{ alias: 'sparrow', is: 'nell', blanks: ['s3-copy', 's3-copy-alias'] },
	{ alias: 'sub-c', is: 'fenn', blanks: ['s4-letter', 's4-man'] },
	{ alias: 'uncle', is: 'thackaberry', blanks: ['s5-uncle', 's5-uncle-alias'] },
	{ alias: 'linnet', is: 'quode', blanks: ['s5-linnet'] },
	{ alias: 'wick', is: 'ambrose', blanks: ['s6-author'] },
	{ alias: 'sub-d', is: 'ambrose', blanks: ['s6-author', 's6-letter'] },
	{ alias: 'sub-f', is: 'sault', blanks: ['s7-f'] }
];

/**
 * Identities no Finding states: every other cover name, loose given name,
 * set of initials and description in the papers (Jason, 2026-12-10: every
 * row of the Inventory of Aliases can be ruled on). The Registrar reconciles
 * them when the clerk sends the notebook's links up, three or more at once
 * and all or none; none is needed to close the file. One whose answer a
 * Finding still open asks for is held until that Finding is countersigned
 * (`heldIdentity` in `logic.ts`).
 */
export const SIDE_IDENTITIES: { alias: string; is: string }[] = [
	{ alias: 'sub-a', is: 'crake' },
	{ alias: 'sub-b', is: 'nell' },
	{ alias: 'sub-e', is: 'penhallow' },
	{ alias: 'g-barnaby', is: 'hask' },
	{ alias: 'g-octavia', is: 'pell' },
	{ alias: 'g-dunmow', is: 'tibbs' },
	{ alias: 'g-josiah', is: 'crake' },
	{ alias: 'g-jonas', is: 'varley' },
	{ alias: 'g-jabez', is: 'vetch' },
	{ alias: 'g-hesper', is: 'ambrose' },
	{ alias: 'g-clerk', is: 'sault' },
	{ alias: 'magpie', is: 'loake' },
	{ alias: 'corncrake', is: 'scrape' },
	{ alias: 'd-writer', is: 'tibbs' },
	{ alias: 'd-compositor', is: 'marl' },
	{ alias: 'd-old-man', is: 'marl' },
	{ alias: 'd-master', is: 'crake' },
	{ alias: 'd-girl', is: 'nell' },
	{ alias: 'd-curate', is: 'penhallow' },
	{ alias: 'd-incumbent', is: 'eade' },
	{ alias: 'd-soldier', is: 'fenn' },
	{ alias: 'd-lodgings-girl', is: 'orrin' },
	{ alias: 'd-satchel', is: 'orrin' },
	{ alias: 'd-stout', is: 'thrupp' },
	{ alias: 'd-own-man', is: 'gribble' },
	{ alias: 'd-ram', is: 'ram-retort' },
	{ alias: 'd-dean', is: 'thackaberry' },
	{ alias: 'd-dean-quillet', is: 'thackaberry' },
	{ alias: 'd-ct', is: 'thackaberry' },
	{ alias: 'd-young-gent', is: 'varley' },
	{ alias: 'd-jv', is: 'varley' },
	{ alias: 'd-lady-lecturer', is: 'ambrose' },
	{ alias: 'd-veiled', is: 'ambrose' },
	{ alias: 'd-lady', is: 'ambrose' },
	{ alias: 'd-w', is: 'ambrose' },
	{ alias: 'd-ha', is: 'ambrose' },
	{ alias: 'd-clerkly', is: 'sault' },
	{ alias: 'd-typist', is: 'sault' },
	{ alias: 'd-h', is: 'hask' },
	{ alias: 'd-op', is: 'pell' }
];

/** The Registrar's notes on links sent up from the notebook, other than the two a Finding's return shares with it. */
export const SIDE_RETURNS = {
	reconciled: 'I have compared the identities before me with the records of the Registry and find that they agree; they have accordingly been entered in ink.',
	withheld: 'Such identities as bear upon a Finding I have not yet countersigned are returned as they stand; I shall consider them once that Finding has been made.',
	few: 'The remainder are too few to justify the time of the Registry.'
};

/** The Registrar's note when every side identity stands. */
export const SIDE_COUNTERSIGN = 'I find that your notebook now agrees with the Registry in every identity the Registry is in a position to vouch for. I had not asked it of you, and I have thought it proper to have the fact entered upon your file.';

/** Where the Registrar's return on the notebook is kept among the returns. */
export const SIDE_RETURN = 'who';

export const SECTION_BY_ID: Record<string, Section> = Object.fromEntries(SECTIONS.map((section) => [section.id, section]));

/** Schedule A is issued with this section and must be countersigned before the next is issued. */
export const LEDGER_SECTION = 's4';

export const LEDGER_HOURS = [18, 19, 20, 21, 22];

export const LEDGER_ROWS: LedgerRow[] = [
	{ id: 'crake', label: 'Crake, J.' },
	{ id: 'nell', label: 'Crake (Nell)' },
	{ id: 'fenn', label: 'Fenn, T.' },
	{ id: 'sub-d', label: 'Subject D' },
	{ id: 'penhallow', label: 'Fr Penhallow' },
	{ id: 'sub-f', label: 'Subject F' }
];

const given = (row: string, hour: number, answer: string): LedgerCell => ({ row, hour, state: 'given', answer });
const open = (row: string, hour: number, answer: string): LedgerCell => ({ row, hour, state: 'open', answer });
const closed = (row: string, hour: number, note = UI_TEXT.terms.ledgerNotes.notRequired): LedgerCell => ({ row, hour, state: 'closed', note });

export const LEDGER_CELLS: LedgerCell[] = [
	given('crake', 18, 'crakes-yard'),
	open('crake', 19, 'crakes-yard'),
	open('crake', 20, 'crakes-yard'),
	open('crake', 21, 'ram-retort'),
	closed('crake', 22),

	given('nell', 18, 'crakes-yard'),
	open('nell', 19, 'bleed-bridge'),
	open('nell', 20, 'st-vanes'),
	open('nell', 21, 'st-vanes'),
	open('nell', 22, 'crakes-yard'),

	open('fenn', 18, 'thrupps'),
	open('fenn', 19, 'crakes-yard'),
	open('fenn', 20, 'st-vanes'),
	open('fenn', 21, 'thrupps'),
	closed('fenn', 22),

	// Given, so that the Schedule can be completed without knowing who D is: that is Finding VI's to settle.
	given('sub-d', 18, 'quillet'),
	given('sub-d', 19, 'quillet'),
	open('sub-d', 20, 'st-vanes'),
	open('sub-d', 21, 'st-vanes'),
	closed('sub-d', 22),

	given('penhallow', 18, 'st-vanes'),
	given('penhallow', 19, 'st-vanes'),
	given('penhallow', 20, 'st-vanes'),
	open('penhallow', 21, 'st-vanes'),
	open('penhallow', 22, 'thrupps'),

	closed('sub-f', 18),
	open('sub-f', 19, 'bleed-bridge'),
	open('sub-f', 20, 'st-vanes'),
	closed('sub-f', 21, UI_TEXT.terms.ledgerNotes.disputed),
	closed('sub-f', 22)
];

export const LEDGER_COUNTERSIGN = 'I am glad to say that Schedule A agrees with the documents in every particular, which is a courtesy the documents have not always extended to one another.';

/** The Registrar's returns, in red pencil. */
export const RETURNS = {
	incomplete: 'Returned unprocessed. Kindly do not make demands of my time until you have more significant progress to report.',
	amiss: 'As for the other particulars, this seems a fantastical concoction of the most base assumptions.',
	unfilled: 'You have given me nothing else to consider thus far.'
};

export const ENDING = {
	registrar: `Countersigned.

I am able to say that your seven Findings are complete, and that I have reconciled every particular of them with the documents. I do not think it excessive to call it the most thorough work to have come out of your room during my time in this office, and I record the fact here because I do not expect to have another occasion to do so.

You have found that the information of Year 24 was typed by yourself, that the author of the Lamp is your own sister, and that an Examiner of this Department saw fit to write a falsehood into a watch return in order to place you at a printer's door. All three Findings stand. The third will be attended to in the proper manner; I regret that it cannot be allowed to alter the first two.

Mr Hask opened his file upon a conjecture. You have been good enough to close it for him upon evidence, in your own type and over your own name. He assured me that a clerk with nothing to hide would find everything, and in that one particular I am bound to say that he was correct.

I must ask you to remain at your desk. Someone will be with you directly.

O.P.`,
	epilogue: [
		'The gas mantle hisses. Somebody on the stair is not hurrying.',
		'On the desk, Machine No. 14. The a strikes high. The w prints faint. You have stopped noticing.',
		'Subject F: file closed.'
	]
};
