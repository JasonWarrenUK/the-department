import { ANNOTATORS } from '../src/lib/case/content/annotators';
import type { Author, Register } from '../src/lib/review/hands';

/**
 * SPOILERS: who wrote, typed, printed and annotated every document in the case, and with what; who made the marks
 * of a copy or a printed sheet; and where the original paper came from.
 *
 * Stop here if you have not finished the game. An author is a nested object with one entry for each way they make
 * a mark on a sheet: the machines they type on (`typed`), the founts they print in (`printed`), the hands they
 * write in (`handWritten`: instrument, colour, manner) and what they add with (`handAnnotated`, from `annotators.ts`, where the game draws it from). A source of paper
 * lists the stocks it makes or issues (`stocks`): a form, issue paper, a mill's laid paper. The source of a paper
 * is kept apart from its author, as with Tibbs's first note, written on the back of a requisition form he did not
 * make. What a medium says it `seen` is only what the player can see on the sheet; what only the designer knows
 * (a machine's number, whose fount it is) is `private` and is never shown. Each `face` is the game's own id for the
 * machine, fount or hand, and `authors.test.ts` checks the register against the documents that use it.
 *
 * The review (`/review`, dev server only) reads this through `src/lib/review/hands.ts`; nothing in the game does,
 * so none of it is in the built game. When a document is added, name its author here; when an author makes a new
 * kind of mark, add the medium.
 */
const PELL: Author = {
	who: "Octavia Pell, Registrar",
	person: "pell",
	aliases: ["d-op"],
	institution: "registry",
	wit: "None of her own making. Contempt and amusement are carried by elaborate courtesy at length; never an epigram. Her red pencil is signed O.P.",
	markers: ["kindly", "I trust", "I have thought it proper", "long procedural sentences with contempt carried by courtesy", "I would remind whoever", "initialled O.P. in red pencil", "typed on Machine No. 3"],
	typed: { own: "machine-3" },
	handAnnotated: ANNOTATORS['pell'],
};

const TIBBS: Author = {
	who: "Dunmow Tibbs, Senior Clerk",
	person: "tibbs",
	aliases: ["d-writer"],
	wit: "Modest and put-upon. Jokes only against his own circumstances (coal, workload). A maxim is allowed.",
	markers: ["allow me to impart", "my modest experience", "I have my own tasks to be getting on with", "stove coal, the scuttle, requisitions refused", "a maxim in his own voice", "neat hand on the back of a requisition", "a space skipped after every full stop (Machine No. 17)"],
	typed: { own: "machine-11" },
	handWritten: [
		{
			face: "neat",
			instrument: "ink",
			colour: "black",
			manner: "a neat hand",
		},
	],
};

const CLERK: Author = {
	who: "The player's clerk, Sault",
	person: "sault",
	aliases: [],
	wit: "None. Exact and formal; spells `shew` and `connexion`.",
	markers: ["shew and connexion", "a high a and a faint w (Machine No. 14)", "I have the honour to", "I have signed for the same", "formal and exact, no opinions"],
	typed: { own: "machine-14" },
};

const AMBROSE: Author = {
	who: "Dr Hesper Ambrose, writing as Wick, W. or H.A.",
	person: "ambrose",
	aliases: ["wick", "d-w", "d-ha"],
	wit: "Combative and scornful in print: questions, exclamations, one aphorism at most. Quieter and wry in private letters and marginal comments.",
	markers: ["violet copying-ink on Quillet examination foolscap", "e made in the Greek fashion, sevens crossed", "direct questions and exclamations to the reader", "the bureaucrats, the sanctioned gazette", "numbered #7, #8, #9", "signed WICK, W. or H.A."],
	handWritten: [
		{
			face: "upright",
			instrument: "copying-ink",
			colour: "violet",
			manner: "an upright hand, the e made in the Greek fashion and the sevens crossed",
		},
	],
};

const LANYARD: Author = {
	who: "Constable Hob Lanyard, Bridge Watch",
	person: "lanyard",
	aliases: [],
	wit: "Deadpan and stubborn. Reports what was said; any humour is in the plain record of an exchange and in his refusal of the new calendar.",
	markers: ["heavy pencil fist on Watch blue-lined paper", "dated by the old reckoning", "the one eye; drawn on the sheet as is required", "the Department may make of it what it likes", "plain statement of what was said and done"],
	handWritten: [
		{
			face: "fist",
			hardness: "soft",
			instrument: "pencil",
			colour: "graphite",
			manner: "a heavy fist",
		},
	],
};

const ALMANAC_MAKER: Author = {
	who: "A licensed almanac-maker",
	wit: "None. Sells the Republic's line and admonishes the reader.",
	markers: ["one farthing", "an imprint in two lines: Printed at the Sign of the Plough. Licensed for handbills.", "hope you will join the Republic in mind rather than merely body", "cheap wove, plain fount", "an aid for those who still keep the old reckoning"],
	printed: { own: "fount-plain" },
	stocks: [
		{
			id: "wove",
			seen: "cheap wove",
			named: true,
		},
	],
};

const COMMITTEE: Author = {
	who: "Committee of Letters, speaking as itself",
	wit: "Dry institutional understatement. Gives a justification, never a feeling.",
	markers: ["falls outside the approved bounds", "is satisfied it does not need to", "referred to the Department", "(not correction)", "a machine of another pattern to the Department's", "signed for the Committee by the member sitting"],
	typed: { own: "machine-committee" },
};

const THACKABERRY: Author = {
	who: "Prof. Cornelius Thackaberry, Dean of Law, also Uncle",
	person: "thackaberry",
	aliases: ["uncle", "d-ct"],
	wit: "Urbane old-Court drollery, in private letters only. The Committee's minutes are dry and give reasons, with no joke of the Dean's own. Ampersands and Latin dates in both.",
	markers: ["green ink, fine old-Court round hand", "Latin dates in capital Roman numerals (XVIII Oct. MDCCCXCIX)", "an ampersand for and", "the Duration with a capital (letters)", "droll at the Committee's expense (letters)", "my dear W."],
	handWritten: [
		{
			face: "court-green",
			instrument: "ink",
			colour: "green",
			manner: "a fine old-Court round hand",
		},
	],
	handAnnotated: ANNOTATORS['thackaberry'],
	stocks: [
		{
			id: "cream-laid",
			seen: "heavy cream laid, crested, the crest cut away",
		},
	],
};

const HASK: Author = {
	who: "Barnaby Hask, Examiner",
	person: "hask",
	aliases: ["d-h"],
	wit: "None intended. Curt, suspicious, certain. What reads as funny is his conviction. His notes are signed H., in purple copying-pencil.",
	markers: ["Machine No. 9: the o filled", "purple copying-pencil in a hand that slopes backward", "names being conclusions", "I am satisfied that; I remain of the view", "Mr Hask to the Examining Clerk", "signed B. Hask, or initialled H."],
	typed: { own: "machine-9" },
	handAnnotated: ANNOTATORS['hask'],
};

const EXAMINEE: Author = {
	who: "A person under examination, taken down verbatim by Hask",
	wit: "Each answers in their own character: Loake evasive, Crake blunt, Nell pert, Marl proud, Fenn sardonic, Thrupp flat.",
	markers: ["Q. and A., headed Before Mr Hask", "each answer in the speaker's own manner", "I do not read what I print or carry", "typed on Machine No. 9", "a date in Tallow, Republican"],
	typed: { own: "machine-9" },
};

const GRIBBLE: Author = {
	who: "Amos Gribble, watcher, Post 4",
	person: "gribble",
	aliases: [],
	wit: "Grumbles, chiefly about the weather and the loft. Unintended.",
	markers: ["soft pencil scrawl", "times to the five minutes (17.50, 19.15)", "the loft leaks; complaints about the weather", "people as lettered subjects (A, B, C)", "signed A. Gribble"],
	handWritten: [
		{
			face: "scrawl",
			hardness: "soft",
			instrument: "pencil",
			colour: "graphite",
			manner: "a scrawl",
		},
		{
			face: "scrawl",
			instrument: "ink",
			colour: "black",
			manner: "a scrawl",
		},
	],
	handAnnotated: ANNOTATORS['gribble'],
};

const SCRAPE: Author = {
	who: "Ottoline Scrape, watcher, Post 7",
	person: "scrape",
	aliases: [],
	wit: "Exact and dry. One level observation at most (the pigeons, the bell).",
	markers: ["small level ink, Department issue paper", "times to the five minutes (19.45, 20.55)", "a bell, pigeons, a belfry", "people as lettered subjects (D, E, F)", "signed O. Scrape"],
	handWritten: [
		{
			face: "level",
			instrument: "ink",
			colour: "black",
			manner: "a small, level hand",
		},
	],
};

const DOOR_PORTER: Author = {
	who: "The porter of the side door, Chancery Row",
	wit: "Terse entries with an opinion slipped in (`he says`, `which is to be looked into`).",
	markers: ["neat hand in a signing-out book", "out 16.00, with a short remark", "Does not sign. Is entered.", "24-hour times"],
	handWritten: [
		{
			face: "copybook",
			instrument: "ink",
			colour: "black",
			manner: "a neat hand",
		},
	],
};

const HOUSEKEEPER: Author = {
	who: "The housekeeper of Mantle Court",
	wit: "Nosy and plain. Records what she disapproves of.",
	markers: ["rough hand in a night-latch book", "entries by floor (Second floor back)", "in at 5 to 9, wet", "Spoken to.", "kept by the housekeeper, who is paid to"],
	handWritten: [
		{
			face: "rough",
			instrument: "ink",
			colour: "black",
			manner: "a rough hand",
		},
	],
	stocks: [
		{
			id: "ledger",
			seen: "a bound ledger",
		},
	],
};

const PENHALLOW: Author = {
	who: "Fr Aldous Penhallow, also the Verger",
	person: "penhallow",
	aliases: ["verger"],
	wit: "Grave, with an edge. Says hard things about the Church plainly.",
	markers: ["plain sloping hurried hand, black ink", "Canon laid half-sheet torn from a hymn sheet", "signed the Verger", "dated with the day of the week and the old reckoning", "a priest's plain speech about the Church"],
	handWritten: [
		{
			face: "sloping",
			instrument: "ink",
			colour: "black",
			manner: "a plain, sloping, hurried hand",
		},
	],
};

const QUODE: Author = {
	who: "Silas Quode, Porter of the Quillet, also LINNET",
	person: "quode",
	aliases: ["linnet"],
	wit: "None intended. Literal, thorough, in capitals. Funny only by exactness.",
	markers: ["block capitals in hard black pencil", "hooked sevens", "GENT. for gentleman", "24-hour times (OUT 19.20)", "everything in capitals, nobody argues with capitals"],
	handWritten: [
		{
			face: "block",
			hardness: "hard",
			instrument: "pencil",
			colour: "black",
			manner: "block capitals, the sevens hooked",
		},
	],
};

const THRUPP: Author = {
	who: "Abigail Thrupp, lodging-house keeper",
	person: "thrupp",
	aliases: [],
	wit: "Flat and unsentimental (`not out, as ever`).",
	markers: ["rough hand in ink, a door-book", "dated by the old reckoning", "flat entries by lodger (Mr Fenn out 9, in 6)", "as ever; no supper wanted"],
	handWritten: [
		{
			face: "crabbed",
			instrument: "ink",
			colour: "black",
			manner: "a rough hand",
		},
	],
};

const LANDLORD: Author = {
	who: "The landlord of the Ram and Retort",
	wit: "Resentful of the Department; contradicts his customers in the record.",
	markers: ["rough hand in ink, copied fair under protest", "dated by the old reckoning", "entries by surname and initial (Gribble A.)", "drinks and times to the quarter hour", "contradicts a customer's claim in a single line"],
	handWritten: [
		{
			face: "blunt",
			instrument: "ink",
			colour: "black",
			manner: "a rough hand",
		},
	],
};

const DIOCESE_STATIONERY: Author = {
	who: "Diocesan Stationery Office",
	wit: "None. A clerk allocating paper does not joke on the allocation.",
	markers: ["Title Case headings", "In accordance with ... this paper continues to be made", "To X, n reams. Congregation n.", "not for sale to laity", "dated by the Ecclesiastical calendar", "trained round hand, black ink, Canon laid"],
	handWritten: [
		{
			face: "round",
			instrument: "ink",
			colour: "black",
			manner: "a trained round hand",
		},
	],
	stocks: [
		{
			id: "canon-laid",
			seen: "Canon laid, bell mark",
			named: false,
			revealedBy: ["allocation", "paper-injunction"],
			private: "Canon laid is the Church's paper; the bell is the mark of the Diocese of Ossmary, whose sheets are made at one mill with the moulds under two locks (Injunction of 1797). Other Dioceses have other marks",
		},
	],
};

const DIOCESE_LIST: Author = {
	who: "The compiler of the Diocesan clergy list",
	wit: "Records the Bishop's displeasure and the clergy's failings drily and as fact (`does not forget the other prayers`).",
	markers: ["a heading for each clergyman (SURNAME, Given name), then one for Other Posts", "dates by quarter days and a bare year, never by the Republic's", "ordination and a physical description (Lean; dark)", "twice admonished; the Bishop notes", "a dry record of what a clergyman did not do"],
	printed: { own: "fount-plain" },
};

const CHURCH_OLD: Author = {
	who: "The Church, before the Republic (hymns, the Injunction of 1797)",
	wit: "None. Older, plainer idiom.",
	markers: ["numbered articles in the infinitive (I. A paper to be made)", "Whereas ...", "upon the Feast of St ...", "the Bishop speaks as we and our (our Consistory, under our licence)", "older plainer idiom with no managerial words", "the harvest hymn as approved is the exception: the Republic's idiom of labour (labouring hands, honest worker's pain)"],
};

const DIOCESE_UNDER_STATE: Author = {
	who: "The Bishop's office, writing what the state approves",
	wit: "None. The state's euphemism leaks in.",
	markers: ["By order of the Bishop", "euphemism for dissent (those who would blur its focus)", "a rubric in a heavy line", "to grant it term"],
	printed: { own: "fount-plain" },
};

const LICENSING_OFFICE: Author = {
	who: "The Licensing Office",
	wit: "None. Descriptions of persons, flatly.",
	markers: ["Register of Licensed Printers, entry n", "Premises to be entered in all returns as", "Master:, Press-hand:, Journeyman:", "physical descriptions in semicolons (Stout; bald; side-whiskered)"],
};

const DISCHARGE_OFFICER: Author = {
	who: "The officer who discharged the King's Printing Office, Year One",
	wit: "Reports what was said to him, including what makes the Republic look foolish (`twice, to be safe`).",
	markers: ["List of persons discharged", "Retained.", "a reason given in quotation marks", "it is said, as hearsay in an official list"],
	printed: { own: "fount-plain" },
};

const UNIVERSITY: Author = {
	who: "The Quillet's own rolls and returns",
	wit: "None.",
	markers: ["Matriculation Roll", "Lodges out of College; Lodges in College", "physical descriptions in semicolons (Fair; slight; a scar)", "a copy of the University's own roll"],
};

const WAR_OFFICE: Author = {
	who: "The War Office, speaking as itself",
	wit: "None. Gives a justification, never a feeling.",
	markers: ["Notice of Default, class of Year n", "called to the colours; did not present", "remains the property of the War Office and is to be returned", "printed form filled in by hand"],
	printed: { own: "fount-plain" },
};

const REGISTRY_FORM: Author = {
	who: "The Registry, on its cards, forms, registers and compilations",
	institution: "registry",
	wit: "None of its own in the typed text. Whatever is candid is in pencil.",
	markers: ["Registry Card: SUBJECT", "fields in Title Case with terse values (Originally Drafted: 77)", "grouped under plain headings", "no prose, no wit of its own", "a Registry copy or issue card typed on Machine No. 3", "Annotated in pencil against the field it belongs to"],
	typed: { own: "machine-3" },
};

const REGISTRY_PENCIL: Author = {
	who: "The insider who annotates Registry cards and laws in pencil",
	name: "The Registry's pencil",
	institution: "registry",
	wit: "Clipped and candid: an aside on the gap between text and practice, or a glimpse of how compliance is secured. Never gossip about a person.",
	markers: ["{{+...}} within a line or a !p line at the foot", "clipped, candid, often lower case", "a tally or a penalty (210,235 declined; 90 in pawn)", "the gap between the text and the practice (officially, at all)", "never gossip about a person"],
	handAnnotated: ANNOTATORS['registry-pencil'],
};

const DEPARTMENT_FILES: Author = {
	who: "The Department's file-keepers: personal files, standing instructions, the Establishment book, rolls, the cross-index",
	institution: "registry",
	wit: "Dry and epigrammatic at the subject's expense; an institution amused by what it knows.",
	markers: ["Establishment book; Roll of watchers; Quarterly return", "an Establishment book entry is one field to a line (Conduct, Leave taken, Illness, Address), with no remark in the typed text", "dry wit at the subject's expense elsewhere", "Resolved: that ...", "typed on Machine No. 3"],
	typed: { own: "machine-3" },
	handAnnotated: ANNOTATORS['department-files'],
};

const WATCH_SERJEANT: Author = {
	who: "A serjeant of the Bridge Watch",
	wit: "Fond of his constable, and it shows through the form.",
	markers: ["a conduct sheet in the Watch's own words", "fines and drawings recorded as facts", "his serjeant notes that", "a Registry copy of the Watch's sheet"],
};

const MENDER: Author = {
	who: "The mender of writing machines, formerly in a Court household",
	wit: "Gentle and observant. Records what officers said to him; given names only.",
	markers: ["Writing machine No. n. Service sheet", "Fault: ...", "Year n. lines, one to a year", "officers by given name only (Mr Barnaby, Miss Octavia)", "a Court household's courtesy to the officers", "careful hand in ink"],
	handWritten: [
		{
			face: "careful",
			instrument: "ink",
			colour: "black",
			manner: "a careful hand",
		},
	],
};

const REPUBLIC_LAW: Author = {
	who: "The Republic, in the text of its laws",
	wit: "None. Drafted straight, managerial and self-flattering.",
	markers: ["parts headed in capitals (ON THE RATIONALISATION OF TIME)", "provisions in the infinitive (One week to be defined henceforth as)", "penalties as a list (For ...: five shillings)", "flattering heading, managerial vocabulary", "menace added in pencil"],
};

const BISHOP_OFFICE: Author = {
	who: "The Bishop, to his own clergy (Paschal Letters, the Kalendar, the Paschal Canon)",
	wit: "None. Plain older idiom, in provisions and declarations.",
	markers: ["Given at Canon Sump upon the Feast of St ...", "To be read from the altar step", "The Bishop of Ossmary, to the Clergy of his Diocese", "numbered provisions", "a date declared as a day to be kept (Easter Day is therefore to be kept upon)"],
};

const REGISTRY_ORDERS: Author = {
	name: "The Registry's Standing Orders",
	who: "The Registry, in its own Standing Orders",
	institution: "registry",
	wit: "Dry bureaucratic self-interest, written in passive legalese (`is to be`, `pursuant to`, `and/or`, `including (but not limited to)`). A Registry-filed record is the truth; costs and blame fall on the junior clerk; categories and procedures are left undefined; footnotes qualify the clauses and are collected at the foot. One self-referring footnote in the instrument; vary the rest. No feelings, no epigrams beyond a flat one-liner of fact.",
	markers: ["is to be; will be; pursuant to", "and/or", "deemed", "said sign off, said documentation", "numbered clauses with gaps and 2a-style sub-clauses", "[^n] footnotes collected at the foot", "category two infraction; costs on the clerk", "an italic notice of omitted clauses ending on the Registrar's discretion", "sole discretion of the Registrar", "sub-clauses 10a, 12bi", "post-hoc", "an invented office named in full (the Sub-Department of Supplementary Registration)"],
	typed: { own: "machine-3" },
};

const DOSSIERS: Author = {
	who: "The Department's file-keepers, in a personal file",
	institution: "registry",
	wit: "None. A dossier records what is known, in short flat statements of fact, and says so where something is unconfirmed. An opinion is attributed (is understood to hold; has been heard to say; Mr Hask dissents) and never the writer's own. No coy aside, no epigram, no joke at the subject's expense; a named person's own recorded remark may stand.",
	markers: ["headed by the name alone (LOAKE, Phineas)", "short flat sentences of fact", "unconfirmed; no further application on file; assessed", "an attributed opinion (is understood to hold)", "a recommendation by an officer (Recommend he be allowed to)", "typed on Machine No. 3, Typed without flaw"],
	typed: { own: "machine-3" },
};

const DEPARTMENT_INSTRUCTIONS: Author = {
	who: "The Department, drafting a standing instruction to its own officers",
	institution: "registry",
	wit: "None in the drafting. Provisions in the infinitive, enumerated, speaking of `said` persons and papers; the absurdity is carried by what it provides for and by the categories it keeps (Borne out misleadingly; Contradicted catastrophically). Any tally is pencilled in the margin by an insider. What even the Department may not name is redacted.",
	markers: ["provisions in the infinitive (to read; to be taken up; said augur to be thanked)", "enumerated sub-items (i), (ii), (a), (b)", "said copy, said augur", "including, but not limited to", "a tally pencilled at the line it belongs to (RY 30: prophecies filed, 212)", "{redacted}", "### headings for kinds of case (Regarding Prophecies Concerning the Emergency Authority; Exclusions & Caveats)"],
	typed: { own: "machine-3" },
};

const REGISTRY_STATIONERY: Author = {
	who: "The Registry's stationery: its stock, its issue cards and its copyists, who make fair copies for the file",
	name: "The Registry's stationery",
	institution: "registry",
	wit: "None. A sheet or a form has no voice: it is only what the text was put on.",
	markers: ["A Registry copy, typed without flaw", "A Registry-issue index card", "Registry stock", "a copyist's note in ink on a copy, saying what the original does not"],
	typed: { own: "machine-3" },
	handAnnotated: ANNOTATORS['registry-stationery'],
	stocks: [
		{
			id: "registry",
			seen: "Registry stock",
			named: true,
		},
	],
};

const STORES: Author = {
	who: "The Department's stores, which issue requisition forms",
	name: "The Department's stores",
	wit: "None. A sheet or a form has no voice: it is only what the text was put on.",
	markers: ["a printed requisition form", "refused"],
	stocks: [
		{
			id: "requisition-back",
			seen: "the back of a printed coal requisition, refused",
			named: true,
		},
	],
};

// No `institution`, on purpose: its paper is shown on its own officers' documents, unlike the Registry's (Jason, 2026-12-05).
const DEPARTMENT_STATIONERY: Author = {
	who: "The Department's stationery: issue paper and copy-flimsy",
	name: "The Department's stationery",
	wit: "None. A sheet or a form has no voice: it is only what the text was put on.",
	markers: ["Department issue", "Department copy-flimsy"],
	stocks: [
		{
			id: "flimsy",
			seen: "Department copy-flimsy",
			named: true,
		},
		{
			id: "issue",
			seen: "Department issue paper",
			named: true,
		},
		{
			id: "ledger",
			seen: "a bound ledger",
			named: true,
		},
	],
};

const WATCH_STATIONERY: Author = {
	who: "The Watch's stationery: issue paper",
	name: "The Watch's stationery",
	wit: "None. A sheet or a form has no voice: it is only what the text was put on.",
	markers: ["Watch issue", "blue-lined"],
	stocks: [
		{
			id: "watch-blue",
			seen: "Watch-issue blue-lined paper",
			named: true,
		},
	],
};

const QUILLET_STATIONERY: Author = {
	who: "The Quillet's stationery: examination foolscap",
	name: "The Quillet's stationery",
	wit: "None. A sheet or a form has no voice: it is only what the text was put on.",
	markers: ["Quillet examination foolscap"],
	stocks: [
		{
			id: "foolscap",
			seen: "Quillet examination foolscap",
			named: true,
		},
		{
			id: "ledger",
			seen: "a bound ledger",
			named: true,
		},
	],
};

const CRAKE: Author = {
	who: "Josiah Crake, master printer, Crake & Daughter",
	person: "crake",
	aliases: ["chandler"],
	wit: "None. A printer sets what he is given and is not asked to read it.",
	markers: ["printed in an old, much-worn fount, the capital R nicked", "an imprint: Printed by Crake & Daughter, Tallow Stairs"],
	printed: { own: "fount-crake" },
	handAnnotated: ANNOTATORS['crake'],
};

const SACRAL_STANDARDS: Author = {
	who: "The Office of Sacral Standards",
	wit: "None. An approval is the same words on every sheet.",
	markers: ["Approved by the Office of Sacral Standards.", "printed at the foot of a sheet of sacred matter, below the imprint, in the type of the sheet", "no date and no name of an officer"],
	handAnnotated: ANNOTATORS['sacral-standards'],
};

const KINGS_PRINTING_OFFICE: Author = {
	who: "The late King's Printing Office",
	institution: "old-court",
	wit: "None. A sheet of its stock has no voice.",
	markers: ["an old Royal stock, the arms scraped from the head"],
	stocks: [
		{
			id: "wove",
			seen: "an old Royal stock, the arms scraped from the head of the sheet",
			named: true,
		},
	],
};

export const AUTHORS: Record<string, Author> = {
	pell: PELL,
	tibbs: TIBBS,
	clerk: CLERK,
	ambrose: AMBROSE,
	lanyard: LANYARD,
	"almanac-maker": ALMANAC_MAKER,
	committee: COMMITTEE,
	thackaberry: THACKABERRY,
	hask: HASK,
	examinee: EXAMINEE,
	gribble: GRIBBLE,
	scrape: SCRAPE,
	"door-porter": DOOR_PORTER,
	housekeeper: HOUSEKEEPER,
	penhallow: PENHALLOW,
	quode: QUODE,
	thrupp: THRUPP,
	landlord: LANDLORD,
	"diocese-stationery": DIOCESE_STATIONERY,
	"diocese-list": DIOCESE_LIST,
	"church-old": CHURCH_OLD,
	"diocese-under-state": DIOCESE_UNDER_STATE,
	"licensing-office": LICENSING_OFFICE,
	"discharge-officer": DISCHARGE_OFFICER,
	university: UNIVERSITY,
	"war-office": WAR_OFFICE,
	"registry-form": REGISTRY_FORM,
	"registry-pencil": REGISTRY_PENCIL,
	"department-files": DEPARTMENT_FILES,
	"watch-serjeant": WATCH_SERJEANT,
	mender: MENDER,
	"republic-law": REPUBLIC_LAW,
	"bishop-office": BISHOP_OFFICE,
	"registry-orders": REGISTRY_ORDERS,
	dossiers: DOSSIERS,
	"department-instructions": DEPARTMENT_INSTRUCTIONS,
	"registry-stationery": REGISTRY_STATIONERY,
	stores: STORES,
	"department-stationery": DEPARTMENT_STATIONERY,
	"watch-stationery": WATCH_STATIONERY,
	"quillet-stationery": QUILLET_STATIONERY,
	crake: CRAKE,
	"sacral-standards": SACRAL_STANDARDS,
	"kings-printing-office": KINGS_PRINTING_OFFICE,
};

/** Every machine and press, apart from whoever uses it: anyone may type on another's machine or print on another's press. */
export const MEANS: Register['means'] = {
	"machine-3": { form: "typed", seen: "typed without flaw", describedIn: "service-3", private: "Machine No. 3, in the Registrar's room since Year 20; fair copies for the file are made on it" },
	"machine-9": { form: "typed", seen: "typed, the o filled", describedIn: "service-9", private: "Machine No. 9, issued new to Hask as Examiner in Year 26" },
	"machine-11": { form: "typed", seen: "typed, the capital T leaning", describedIn: "service-11", private: "Machine No. 11, on the Senior Clerk's desk; Tibbs's since Year 19" },
	"machine-14": { form: "typed", seen: "typed, the a striking high and the w faint", describedIn: "service-14", private: "Machine No. 14, issued new to Sault as Copyist in Year 23 and never reassigned" },
	"machine-17": { form: "typed", seen: "typed, a space skipped after every full stop", describedIn: "service-17", private: "Machine No. 17, nobody's: in the clerks' room cupboard since Year 28; the one key is on the Senior Clerk's ring" },
	"machine-committee": { form: "typed", seen: "typed on a machine of another pattern to the Department's" },
	"fount-crake": { form: "print", seen: "printed in an old, much-worn fount, the capital R nicked", private: "Crake & Daughter's press; the fount was cast for the late King's Printing Office" },
	"fount-plain": { form: "print", seen: "printed in a plain fount" },
};

export const REGISTER: Register = {
	authors: AUTHORS,
	means: MEANS,
	documents: {
		minute: {
			body: "pell",
		},
		"strongroom-notice": {
			body: "pell",
		},
		"strongroom-notice-4": {
			body: "pell",
		},
		"strongroom-notice-6": {
			body: "pell",
		},
		"tibbs-note": {
			body: "tibbs",
		},
		receipt: {
			body: "clerk",
		},
		lamp7: {
			body: "ambrose",
			maker: "crake",
		},
		lanyard: {
			body: "lanyard",
		},
		concordance: {
			body: "almanac-maker",
		},
		referral: {
			body: "committee",
		},
		"hask-schedule": {
			body: "hask",
		},
		"post4-faces": {
			body: "gribble",
			paper: "department-stationery:issue",
		},
		"post7-faces": {
			body: "scrape",
			paper: "department-stationery:issue",
		},
		"hask-memo": {
			body: "hask",
		},
		"signing-out": {
			body: "door-porter",
			paper: "department-stationery",
		},
		"latch-book": {
			body: "housekeeper",
		},
		"gribble-statement": {
			body: "gribble",
		},
		"unsigned-note": {
			body: "tibbs",
		},
		"watch-4-14": {
			body: "gribble",
		},
		"watch-4-12": {
			body: "gribble",
		},
		"watch-7-14": {
			body: "scrape",
		},
		"exam-loake": {
			body: "examinee",
		},
		"exam-crake": {
			body: "examinee",
		},
		"exam-nell": {
			body: "examinee",
		},
		"exam-marl": {
			body: "examinee",
		},
		"exam-fenn": {
			body: "examinee",
		},
		"exam-thrupp": {
			body: "examinee",
		},
		"seized-yard": {
			body: "hask",
		},
		"fair-copy": {
			body: "ambrose",
		},
		"seized-crypt": {
			body: "hask",
		},
		"seized-thrupps": {
			body: "hask",
		},
		essay: {
			body: "ambrose",
		},
		"post-wick": {
			body: "ambrose",
		},
		"post-verger": {
			body: "penhallow",
		},
		"post-uncle": {
			body: "thackaberry",
		},
		allocation: {
			body: "diocese-stationery",
		},
		"paper-injunction": {
			body: "church-old",
			maker: "registry-stationery",
		},
		"clergy-list": {
			body: "diocese-list",
		},
		"hymn-sheet": {
			body: "church-old",
			maker: "crake",
		},
		"licence-register": {
			body: "licensing-office",
			maker: "registry-stationery",
		},
		"pension-list": {
			body: "discharge-officer",
			paper: "kings-printing-office",
		},
		matriculation: {
			body: "university",
			maker: "registry-stationery",
		},
		defaulter: {
			body: "war-office",
		},
		"door-book": {
			body: "thrupp",
		},
		"faculty-lists": {
			body: "registry-form",
		},
		"committee-minute": {
			body: "thackaberry",
		},
		"garrick-file": {
			body: "hask",
		},
		"lodge-book": {
			body: "quode",
			paper: "quillet-stationery",
		},
		payments: {
			body: "department-files",
		},
		"linnet-report": {
			body: "quode",
		},
		"varley-removal": {
			body: "department-files",
		},
		denunciation: {
			body: "clerk",
		},
		"machine-register": {
			body: "department-files",
		},
		"names-register": {
			body: "registry-form",
		},
		"bridge-book": {
			body: "lanyard",
		},
		slate: {
			body: "landlord",
		},
		"staff-hask": {
			body: "department-files",
		},
		"staff-pell": {
			body: "department-files",
		},
		"staff-sault": {
			body: "department-files",
		},
		"staff-tibbs": {
			body: "department-files",
		},
		"watchers-roll": {
			body: "department-files",
		},
		"watch-conduct": {
			body: "watch-serjeant",
			maker: "registry-stationery",
		},
		circulation: {
			body: "department-files",
		},
		"names-act-summary": {
			body: "republic-law",
			maker: "registry-stationery",
		},
		"treason-act-summary": {
			body: "republic-law",
			maker: "registry-stationery",
		},
		"measures-act-summary": {
			body: "republic-law",
			maker: "registry-stationery",
		},
		"card-oath": {
			body: "republic-law",
			maker: "registry-stationery",
		},
		"form-of-prayer": {
			body: "diocese-under-state",
		},
		augurs: {
			body: "department-instructions",
		},
		"standing-orders": {
			body: "registry-orders",
		},
		"names-registry": {
			body: "registry-form",
		},
		kalendar: {
			body: "bishop-office",
			maker: "registry-stationery",
		},
		"paschal-canon": {
			body: "bishop-office",
			maker: "registry-stationery",
		},
		"paschal-letter": {
			body: "bishop-office",
			maker: "registry-stationery",
		},
	},
	byPrefix: {
		"card-": {
			body: "registry-form",
		},
		"names-": {
			body: "registry-form",
		},
		"service-": {
			body: "mender",
		},
		"issue-": {
			body: "registry-form",
		},
		"file-": {
			body: "dossiers",
		},
		"cross-": {
			body: "department-files",
		},
	}
};
