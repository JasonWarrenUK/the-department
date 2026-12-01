import type { CaseDocument } from '../types';

const HASK_MACHINE = 'Typewritten. The o is filled.';
const WICK_HAND = 'Handwritten, an upright hand, quick but exact. The e is made in the Greek fashion and the sevens are crossed. Ink: violet copying-ink. Paper: [[quillet|Quillet]] examination foolscap.';

/** Operational records, released on a requisition slip that means one record and one only. */
export const RECORD_DOCUMENTS: CaseDocument[] = [
	{
		id: 'watch-4-14',
		title: 'Post 4 return, 14 Tallow',
		shelf: 'Watch returns',
		form: 'hand',
		face: 'scrawl',
		medium: 'pencil-soft',
		source: { type: 'record', recordClass: 'watch', keys: ['crakes-yard', 'gribble', 'sub-a', 'sub-b', 'sub-c', 'sub-f'], date: { month: 9, day: 14 } },
		heads: ['s4', 's7'],
		particulars: "Handwritten, a scrawl. In soft pencil down to 19.30 and again from 21.30. The entries between are in ink, apparently in the same hand, and are cleaner. One line, at 21.00, is squeezed between two others in purple copying-pencil, in a hand that slopes backward.",
		body: `# Post 4. [[crakes-yard|Crake's yard]]. 14 Tallow, Kilnday

17.50 A and B in the press-shop. Lamp lit. Press going; you can feel it in the loft.
17.55 [[d-compositor|The old compositor]] out by the yard door and away home.
18.00 A and B within.
18.40 C in by the yard door.
18.45 B out with the handcart, covered, bridge-ward.
19.00 A and C within. Press stopped.
19.15 C out by the yard door with a parcel in brown paper.
19.30 A within. Rain.
^ 20.00 A within. C still in the yard, smoking.
^ 20.30 Nothing.
^ 21.00 A within. Put out the shop lamp.
! 21.00 [[sub-f|Subject F]] at the yard door. Spoke with A. Went away quickly.
21.30 Nothing.
21.50 B in by the yard door with the handcart, empty.
22.00 A and B within. Dark.

~ [[gribble|A. Gribble]]`
	},
	{
		id: 'watch-4-12',
		title: 'Post 4 return, 12 Tallow',
		shelf: 'Watch returns',
		form: 'hand',
		face: 'scrawl',
		medium: 'pencil-soft',
		source: { type: 'record', recordClass: 'watch', keys: ['crakes-yard', 'gribble', 'sub-a', 'sub-b'], date: { month: 9, day: 12 } },
		heads: ['s2'],
		particulars: "Handwritten in soft pencil throughout, a scrawl.",
		body: `# Post 4. [[crakes-yard|Crake's yard]]. 12 Tallow, Inkday

08.00 A opened. [[d-compositor|The old compositor]] in at 08.05, as the bells.
10.00 Hymn sheets out by B on the handcart to [[liberty|the Liberty]]. Counted them: more than any chapel can sing.
13.00 A ate standing.
17.00 The Diocesan carter delivered six reams, wrapped, marked with a bell. A signed.
19.00 Shut.

I am to say also that the loft leaks.

~ [[gribble|A. Gribble]]`
	},
	{
		id: 'watch-7-14',
		title: 'Post 7 return, 14 Tallow',
		shelf: 'Watch returns',
		form: 'hand',
		face: 'neat',
		source: { type: 'record', recordClass: 'watch', keys: ['st-vanes', 'scrape', 'sub-b', 'sub-d', 'sub-e', 'sub-f'], date: { month: 9, day: 14 } },
		heads: ['s3', 's4', 's6', 's7'],
		particulars: 'Handwritten in ink throughout, small and level. No line added or amended.',
		body: `# Post 7. [[st-vanes|St Vane's chapel]]. 14 Tallow, Kilnday. They call it Sunday here and ring for it.

17.30 E in the vestry. Lamp.
18.00 E within.
19.00 E within. Lit the nave himself.
19.40 [[d-girl|A girl with a handcart]], red-haired, came from the bridge. E met her at the crypt steps. Cart taken down. I take her for Post 4's B.
19.45 D arrived on foot from [[quillet|the Quillet]] side. Went in. Bell for evensong.
19.50 [[d-soldier|A young man]], fair, soldier's coat, in at the vestry door with a brown paper parcel.
19.55 F arrived from the bridge side, almanac sheets rolled under the arm, as [[hask|Mr Hask]] said to expect. Went in and sat at the back.
20.00 Evensong. Within: E, D, F, the girl, the young man and some thirty of [[liberty|the Liberty]]. Sang the [[harvest-hymns|Harvest hymns]]. He left out the [[prayer|Prayer for the Authority]].
20.40 The young man out by the vestry door. No parcel. Away up [[sump-stairs|Sump Stairs]].
20.50 Evensong out. F out among the first, and away toward [[mantle-court|Mantle Court]]. Lost in the fog at the stairhead.
20.55 D and the girl in the porch. D passed her a packet, flat, the size of foolscap. E stood by.
21.00 D, E and the girl still in the porch.
21.05 The girl away with the handcart, empty.
21.10 D away toward the Quillet.
21.35 E out, locked, and up Sump Stairs to the lodging-house.
22.00 E not returned. Fog.

~ [[scrape|O. Scrape]]`
	},
	{
		id: 'exam-loake',
		title: 'Examination of Phineas Loake',
		shelf: 'Examinations',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'record', recordClass: 'examination', keys: ['loake', 'bleed-bridge'], date: { month: 9, day: 6 } },
		heads: ['s3', 's7'],
		particulars: HASK_MACHINE,
		body: `# Examination of [[loake|Phineas Loake]], [[bookseller|bookseller]]. 6 Tallow. Before [[hask|Mr Hask]].

Q. Who brings them?
A. [[d-girl|A girl with a handcart]]. Red hair. Every second Sunday, before evensong. She leaves them under the almanacs and I find them, and that is all the finding I do.

Q. Her name.
A. She has never offered one, and I sell enough names.

Q. Who buys?
A. Nobody buys. They are taken. I am told there is [[d-satchel|a young woman]] gives them out at [[schools|the Schools]] from a satchel. I get the ones for the bridge.

Q. Who else comes to your stall?
A. Everybody. It is a bridge. There is a clerk of your own Department has an almanac sheet of me most evenings going home, [[sault|{title} Sault]], and has done for years, and I never heard that was a crime.

! It is not. It is a habit, and habits are how one finds people. [[d-h|H.]]`
	},
	{
		id: 'exam-crake',
		title: 'Examination of J. Crake',
		shelf: 'Examinations',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'record', recordClass: 'examination', keys: ['crake', 'crakes-yard', 'sub-a'], date: { month: 9, day: 19 } },
		heads: ['s2', 's4', 's7'],
		particulars: HASK_MACHINE,
		body: `# Examination of [[crake|J. Crake]], [[master-printer|master printer]]. 19 Tallow. Before [[hask|Mr Hask]].

Q. You print the Lamp.
A. I print hymns. You have my licence.

Q. We have your stone, with the eighth number standing on it.
A. Then you have read more of it than I have. I do not read what I print.

Q. Who sets your type?
A. Old [[marl|Marl]]. Forty years a [[compositor|compositor]]. He would set his own death warrant if the copy was clean, and correct the spelling.

Q. You fought at the barricade in Year One.
A. I did. I have the medal. I should like to know what else I got.

Q. The night of the fourteenth.
A. I was at my stone till the half after eight, washing the forme. Then I shut and went over to [[ram-retort|the Ram and Retort]] and stayed till I had settled. Ask them. Ask [[d-own-man|your own man]]: he was there before me and he was there when I left. My girl came in with the cart a little before ten.

Q. A person came to your yard door at nine and spoke with you.
A. At nine I was looking at the bottom of a pot. Nobody came. Nobody comes to a printer's on a Sunday night but the bailiffs and you.

Q. Who is [[chandler|the Chandler]]?
A. A man who makes candles.`
	},
	{
		id: 'exam-nell',
		title: 'Examination of Eleanor Crake',
		shelf: 'Examinations',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'record', recordClass: 'examination', keys: ['nell', 'crakes-yard', 'sub-b', 'sparrow'], date: { month: 9, day: 19 } },
		heads: ['s3', 's4'],
		particulars: HASK_MACHINE,
		body: `# Examination of [[nell|Eleanor Crake, called Nell]], [[press-hand|press-hand]]. 19 Tallow. Before [[hask|Mr Hask]].

Q. What do you carry in the handcart?
A. Hymn sheets.

Q. And under the hymn sheets?
A. More hymn sheets. It is a devout city.

Q. On the fourteenth you were given a packet in the porch of [[st-vanes|St Vane's]].
A. [[d-lady|A lady]] gave me a paper for my father to quote for. People do want things printed.

Q. Her name.
A. Ladies do not give their names to press-hands.

Q. You were found with it on you. Thirty leaves in a fair hand, headed Number Nine.
A. Then you know more than I do what was in it. I do not read what I carry.

Q. You are called [[sparrow|Sparrow]].
A. I have been called worse by better.

! The fair copy is entered among the things seized at the yard. [[d-h|H.]]`
	},
	{
		id: 'exam-marl',
		title: 'Examination of Ezekiel Marl',
		shelf: 'Examinations',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'record', recordClass: 'examination', keys: ['marl', 'crakes-yard'], date: { month: 9, day: 19 } },
		heads: ['s2'],
		particulars: HASK_MACHINE,
		body: `# Examination of [[marl|Ezekiel Marl]], [[compositor|compositor]]. 19 Tallow. Before [[hask|Mr Hask]].

Q. You set the Lamp.
A. I set what is put on my copy-hook. It was clean copy. One sees little of that now.

Q. You know it attacks the Authority.
A. Does it? Good.

Q. It also speaks ill of [[old-court|the late Court]].
A. I noticed. I set that part in a worn fount.

Q. Your capital R is nicked.
A. My R was cast for the late King's Printer and has printed three proclamations and a coronation. It is entitled to a nick.

Q. You and your master want different things.
A. He wants his Republic back. I want my King. We find we can share a press until one of us gets it.`
	},
	{
		id: 'exam-fenn',
		title: 'Examination of Tobias Fenn',
		shelf: 'Examinations',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'record', recordClass: 'examination', keys: ['fenn', 'thrupps', 'sub-c'], date: { month: 9, day: 19 } },
		heads: ['s2', 's3', 's4', 's5'],
		particulars: HASK_MACHINE,
		body: `# Examination of [[fenn|Tobias Fenn]], [[student-law|Student of Law]]. 19 Tallow. Taken at [[thrupps|Thrupp's lodging-house]], before [[hask|Mr Hask]].

Q. You are a defaulter.
A. I am a student. The one seems to follow from the other.

Q. You carried parcels from the yard on the fourteenth.
A. For a shilling a time. I never knew a name. [[chandler|The Chandler]] prints and pays me. [[sparrow|Sparrow]] is his girl and brings the copy. I take the parcel over to [[verger|the Verger]], who keeps them down among the dead till they are wanted.

Q. And then?
A. [[d-lodgings-girl|A girl in my lodgings]] takes a satchel-full to [[schools|the Schools]]. I will not say which girl. There are only two of us lodge there under sixty, so you may work it out.

Q. Who is [[uncle|Uncle]]?
A. I never saw Uncle. Uncle is a note that comes to say when the stone should go cold.

Q. Who is [[wick|Wick]]?
A. Nobody sees Wick. Sparrow says Wick wears a veil and teaches. I thought that was a figure of speech.

Q. Where were you at eight that night?
A. In chapel, God help me, with a parcel on my knee. It was warm.`
	},
	{
		id: 'exam-thrupp',
		title: 'Examination of Abigail Thrupp',
		shelf: 'Examinations',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'record', recordClass: 'examination', keys: ['thrupp', 'thrupps'], date: { month: 9, day: 20 } },
		heads: ['s3', 's4'],
		particulars: HASK_MACHINE,
		body: `# Examination of [[thrupp|Abigail Thrupp]], [[lodging-keeper|lodging-house keeper]]. 20 Tallow. Before [[hask|Mr Hask]].

Q. You keep a door-book.
A. I keep everything. It is a lodging-house.

Q. Your lodgers [[fenn|Fenn]] and [[orrin|Orrin]].
A. He owes three weeks. She pays, and reads, and has burned my table with something out of a bottle.

Q. [[d-curate|The curate]] visits.
A. He sits with [[coyle|old Mr Coyle]], who is dying as slowly as he did everything. He came the Sunday, after his evensong, twenty to ten, and stopped till half past.

Q. Papers were found in Miss Orrin's room.
A. There are papers in every room. Paper is what [[liberty|the Liberty]] has in place of money.`
	},
	{
		id: 'seized-yard',
		title: "Things seized at Crake's yard",
		shelf: 'Seizure lists',
		form: 'typed',
		face: 'machine-9',
		wear: ['pinned'],
		source: { type: 'record', recordClass: 'seizure', keys: ['crakes-yard', 'crake', 'nell', 'marl'], date: { month: 9, day: 18 } },
		heads: ['s2', 's3', 's6'],
		particulars: 'Typewritten. The o is filled. One item is entered separately and pinned behind.',
		body: `# Things seized at [[crakes-yard|Crake's yard]]. 18 Tallow, Bellday.

1. One forme, standing on the stone, being the whole of Number Eight of [[unlit-lamp|the Unlit Lamp]]. Wet.

2. Four reams, unopened. [[canon-laid|Canon laid]], bell mark.

3. The wage book. "[[marl|E. Marl]], comp., 14s. N., nothing, being family. T.F., carriage, 1s. the parcel."

4. On the person of [[d-girl|the girl]]: thirty leaves in a fair hand, headed Number Nine. Entered separately as the fair copy.

5. The [[barricade-medal|Barricade Medal]] of Year One, in a drawer, wrapped in a hymn sheet. Engraved on the rim: [[g-josiah|JOSIAH]], BLEED BRIDGE, YEAR ONE.

6. A proclamation of the late King, framed, behind the type-cases. It belongs to the [[compositor|compositor]], who asked for a receipt.`
	},
	{
		id: 'fair-copy',
		title: 'Fair copy of Number Nine (first leaf)',
		shelf: 'Seizure lists',
		form: 'hand',
		face: 'upright',
		stock: 'foolscap',
		source: { type: 'attachment', parent: 'seized-yard' },
		heads: ['s6'],
		docket: "Seized on the person of the girl at the yard. First leaf of thirty.",
		particulars: WICK_HAND,
		body: `# THE UNLIT LAMP #9

Citizens: I hear the Committee has read me at last. Good! It is the first time in 7 years that the people set over us to read have read anything I wrote.

They took a man once for reading the law aloud. Who accused him? Nobody: a typed half-sheet, with no name at the foot. He was sent to the front to dig, and he died of digging. Ask the bureaucrats how many more were taken the same way. They keep a file on everything else.

I have kept his place at table since. It has taught me how long a Duration is.

To the 7 members of the [[emergency-council|Emergency Council]] I say: sign your names! You ask it of every printer and every clerk. What are you afraid of?

~ Michaelmas term.`
	},
	{
		id: 'seized-crypt',
		title: "Things seized in the crypt of St Vane's",
		shelf: 'Seizure lists',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'record', recordClass: 'seizure', keys: ['st-vanes', 'penhallow', 'verger'], date: { month: 9, day: 18 } },
		heads: ['s3'],
		particulars: 'Typewritten. The o is filled.',
		body: `# Things seized in the crypt of [[st-vanes|St Vane's chapel]]. 18 Tallow, Bellday.

1. 412 copies of Number Eight, in parcels of brown paper, under Harvest hymn sheets, in the third bay, among [[liberty|the Liberty]]'s dead.

2. Hymn sheets, 600, imprint of [[crake-and-daughter|Crake & Daughter]].

3. The poor-box, which had been used as a letter drop. It held ninepence and a button.

[[d-curate|The curate]] was present. He said: "You will find the dead have no objection." He was not taken, the Liberty being the Liberty. The [[bishop|Bishop]] is to be written to.`
	},
	{
		id: 'seized-thrupps',
		title: "Things seized at Thrupp's",
		shelf: 'Seizure lists',
		form: 'typed',
		face: 'machine-9',
		wear: ['pinned'],
		source: { type: 'record', recordClass: 'seizure', keys: ['thrupps', 'fenn', 'orrin', 'thrupp'], date: { month: 9, day: 18 } },
		heads: ['s3', 's6'],
		particulars: 'Typewritten. The o is filled. One item is entered separately and pinned behind.',
		body: `# Things seized at [[thrupps|Thrupp's lodging-house]]. 18 Tallow, Bellday.

From the room of [[fenn|Fenn]]: an army greatcoat; a ball of parcel-string; an essay on the question "Whether a law unrepealed is a law", returned by his tutor with comments. Entered separately.

From the room of [[orrin|Maud Orrin]]: a satchel; 38 copies of Number Eight; a retort; a treatise on combustion with the chapter on [[gas-augur|gas-augur]]y cut out and kept apart, as though it were the valuable part.`
	},
	{
		id: 'essay',
		title: "Fenn's essay, with his tutor's comments",
		shelf: 'Seizure lists',
		form: 'hand',
		face: 'upright',
		stock: 'foolscap',
		source: { type: 'attachment', parent: 'seized-thrupps' },
		heads: ['s6'],
		docket: "Essay of T. Fenn, \"Whether a law unrepealed is a law\". First leaf. Only the tutor's comments are copied here.",
		particulars: "The essay itself is in a schoolboy hand, black ink. The comments are in a second hand: upright; the e made in the Greek fashion; the sevens crossed. Ink of the comments: violet copying-ink. Paper: [[quillet|Quillet]] examination foolscap.",
		body: `In the margin, beside the second paragraph:
You argue this as if it were a riddle. It is a wound. See me.

Beside the fourth:
The [[constitution|Constitution of Year One]] has 77 articles. You cite 3. Read the other 74 before you tell me which are dead.

At the foot:
Better than last term. 17 out of 20.

Do not leave this where [[porter|the porter]] tidies.

~ [[d-ha|H.A.]]`
	},
	{
		id: 'post-wick',
		title: 'Opened post: W. to the Chandler',
		shelf: 'Opened post',
		form: 'hand',
		face: 'upright',
		stock: 'foolscap',
		wear: ['cut-top'],
		source: { type: 'record', recordClass: 'post', keys: ['wick', 'chandler', 'bleed-bridge', 'sparrow', 'verger'], date: { month: 9, day: 11 } },
		heads: ['s2', 's3', 's5', 's6'],
		docket: "Opened post. Left at Loake's stall, under the almanacs. Original kept.",
		particulars: WICK_HAND + ' The head of the sheet has been cut away.',
		body: `Thursday, 13th October

[[chandler|Chandler]],

#8 must be off your stone by Sunday. Let [[d-old-man|the old man]] have clean proofs; he sulks at dirty ones.

[[sparrow|Sparrow]] may come to me after evensong on Sunday, in the porch, and I will put #9 into her hand myself. I do not trust the drop again. The stall is looked at.

Thank [[verger|the Verger]] for the paper. Tell him I know what it costs him to steal from God, and that God, having seen the [[bishop|Bishop]], will understand.

I think often of [[g-jonas|Jonas]] this month. It was in October, by the old count, that we were to have married, 7 years since. I should still like to meet [[d-typist|the typist]].

~ [[d-w|W.]]`
	},
	{
		id: 'post-verger',
		title: 'Opened post: the Verger to the Chandler',
		shelf: 'Opened post',
		form: 'hand',
		face: 'rough',
		stock: 'canon-laid',
		wear: ['torn-top'],
		source: { type: 'record', recordClass: 'post', keys: ['verger', 'chandler', 'st-vanes'], date: { month: 9, day: 6 } },
		heads: ['s2'],
		docket: "Opened post. Taken from the poor-box of St Vane's. Original kept.",
		particulars: "Handwritten, a plain sloping hand, black ink, hurried. Paper: [[canon-laid|Canon laid]], bell mark, a half-sheet torn from the foot of a hymn sheet. Dated by the old reckoning and by the Ecclesiastical calendar.",
		body: `Saturday, 8th October 1899. Within the Octave of St Osmar.

[[chandler|Chandler]],

Six reams come to me on Friday by the Diocesan carter, and will come on to you the same day under the [[harvest-hymns|Harvest hymns]]. Print the hymns first. I do mean to sing them.

You asked why a priest should help a man who does not believe. I do not help you. I help the paper. [[church|A Church]] that will bless anything has need of one curate who will bless something in particular.

~ [[verger|The Verger]]`
	},
	{
		id: 'post-uncle',
		title: 'Opened post: Uncle to W.',
		shelf: 'Opened post',
		form: 'hand',
		face: 'court-green',
		stock: 'cream-laid',
		wear: ['crest-cut'],
		source: { type: 'record', recordClass: 'post', keys: ['uncle', 'wick', 'quillet'], date: { month: 9, day: 16 } },
		heads: ['s5'],
		docket: "Opened post. Left at the Lodge of the Quillet for \"W.\" Original kept.",
		particulars: 'Handwritten in a fine old-Court round hand. Ink: green. The date is given in the Latin style. The writer makes an ampersand for "and", and gives "the Duration" its capital. Paper: a heavy cream laid, crested, the crest cut away.',
		body: `xviij Oct. mdcccxcix

My dear [[d-w|W.]],

The Committee has sent your seventh upstairs, & upstairs has set a man to watch the bridge stall & another, I gather, the yard. I had this across a table at [[canon-sump|Canon Sump]] from the [[examiner|Examiner]] himself, who had come to look at the cellar & stayed for the fowl. He believes the whole affair is got up by Court ladies. I did not disabuse him. I was eating his dinner.

Let the stone go cold a fortnight. I can sit on a Committee for you. I cannot sit on a Department.

You know I do not share your politics. I want my King & you want your Constitution, & for the Duration that makes us allies, which I find as droll as you do.

[[g-jabez|Jabez]] asks after you. He still reads Conveyances to three students & a draught.

Burn this. You will not; you keep everything.

~ [[uncle|Uncle]]`
	}
];

const PERSONAL = 'A personal file of the Department, typed without flaw. Brought up from the strongroom.';

const personalFile = (person: string, name: string, heads: string[], body: string): CaseDocument => ({
	id: `file-${person}`,
	title: `Personal file: ${name}`,
	shelf: 'Personal files',
	form: 'typed',
	face: 'machine-3',
	source: { type: 'personal', person },
	heads,
	particulars: PERSONAL,
	body: `# Personal file. ${name}\n\n${body}`
});

const crossSheet = (strings: number, heads: string[], body: string): CaseDocument => ({
	id: `cross-${strings}`,
	title: `Cross-index sheet, on ${strings} connections`,
	shelf: 'Cross-index sheets',
	form: 'typed',
	face: 'machine-3',
	source: { type: 'cross', strings },
	heads,
	particulars: 'Typed without flaw. A sheet from the cross-index.',
	body: `# Registry cross-index. Sheet drawn on the confirmation of ${strings} connections\n\n${body}`
});

/**
 * Sheets from the Registry's cross-index, sent up as strings on the board are
 * confirmed. What they say is found in no other paper.
 */
export const CROSS_DOCUMENTS: CaseDocument[] = [
	crossSheet(3, ['s4'], `The cross-index is consulted whenever a clerk's board shows connections confirmed. It returns the card that stands nearest the persons connected. It does not say why.

Card: [[ram-retort|THE RAM AND RETORT]], public house, [[tallow-stairs|Tallow Stairs]].

Resort of the printing trade of [[tallowdrip|Tallowdrip]]. Resort also of [[watcher|watchers]] posted in that quarter, it having the only fire.

Two watchers reprimanded, in Years 29 and 30, for keeping their post from its window. From its window the yards behind Tallow Stairs cannot be seen.`),
	crossSheet(6, ['s5', 's6'], `Card: DROPS. Places where a document may be left for another to take up, as known to this Department in the Tallow quarter of Year 31.

The bookstalls of [[bleed-bridge|Bleed Bridge]].

The poor-box of [[st-vanes|St Vane's chapel]], which is emptied by [[d-curate|the curate]] alone.

The Lodge of [[quillet|the Quillet]], where [[porter|the porter]] keeps a pigeon-hole for each member of the teaching Faculty, and will hold a letter for an initial if he is asked civilly.

A letter held there "for W." in Tallow was taken up by [[d-veiled|a lady of the Faculty, veiled]], who did not give the initial as her own.`),
	crossSheet(9, ['s5'], `Card: REMOVALS. [[faculty-of-law|Faculty of Law]], Year 24. One removal.

At the hearing [[d-dean|the Dean]] spoke for the man removed, at length and to no effect.

One lecturer of the Faculty was called to say what she had heard him teach. She declined to answer and was not pressed, the information received being thought sufficient without her.

[[registry|The Registry]] notes that the information was received upon a Department flimsy, and that nobody at the time asked how a citizen came by one.`),
	crossSheet(11, ['s7'], `Card: THIS SHEET.

The cross-index records every consultation of itself.

The eleven connections now confirmed on your board were drawn from the index once before, earlier this quarter, in the same order of persons, by an [[examiner|Examiner]].

He then drew a twelfth card, which you have not asked for and which is not released to clerks.

!p [[registry|The Registry]] does not comment on what its officers ask of it.`)
];

/** Personal files, released in threes as persons are established on the board. */
export const PERSONAL_DOCUMENTS: CaseDocument[] = [
	personalFile('loake', 'LOAKE, Phineas', [], `Bookseller, [[bleed-bridge|Bleed Bridge]]. Lost the eye in Year One, on which side he has never satisfactorily said.

Sells almanacs, ballads, concordances and whatever is put under them. Holds no opinions. Holds stock.`),
	personalFile('crake', 'CRAKE, Josiah', ['s2'], `Master printer, [[tallowdrip|Tallowdrip]]. Fought at the [[bleed-bridge|Bleed Bridge]] barricade in Year One. Has since voted, when there were votes.

In Year 30 was heard to say in [[ram-retort|the Ram and Retort]] that he had not pulled down one carriage to be run over by another.

Not a Court man. Worse: a believer.`),
	personalFile('nell', 'CRAKE, Eleanor, called Nell', ['s3'], `Press-hand at the yard in [[tallowdrip|Tallowdrip]]. Born Year 12. No opinions on file.

Carries. Was taught her letters by [[d-curate|the curate]] of [[st-vanes|St Vane's]], and has been observed not to need them.`),
	personalFile('marl', 'MARL, Ezekiel', ['s2'], `Compositor. Declined the [[oath|Oath]] in Year One. Has set type for [[republic|the Republic]] for thirty years without once agreeing with it.

Keeps a proclamation. Harmless, which is to say he had never before been asked to do harm.`),
	personalFile('fenn', 'FENN, Tobias', ['s3'], `[[student-law|Student of Law]]; defaulter. Brother killed at the front, Year 30.

Does not appear to hold opinions. Holds a grudge, which travels further. Carries for money. Will talk. Recommend he be allowed to.`),
	personalFile('penhallow', 'PENHALLOW, Aldous', ['s2'], `Curate of [[st-vanes|St Vane's]]. Believes. This is unusual and has been remarked on by his superiors.

Is understood to hold that [[church|the Church]]'s blessing of the Authority is void, "having been given to three governments running".

Protected by [[liberty|the Liberty]] and by the [[bishop|Bishop]]'s dislike of scandal.`),
	personalFile('ambrose', 'AMBROSE, Hesper, Dr', ['s6'], `[[lect-juris|Lecturer in Jurisprudence]], [[quillet|the Quillet]]. Appointed Year 22 on [[d-dean|the Dean]]'s nomination.

Formerly SAULT: see the [[names-register|Registry of Names]], entry 4417.

In Year 24 applied for leave to marry a lecturer of the same Faculty. The application lapsed upon his removal from it. She has not since applied for anything.

Lectures on the law of emergencies, historically, with the approved commentary, and is said to read the commentary aloud in a particular voice.`),
	personalFile('thrupp', 'THRUPP, Abigail', [], `Lodging-house keeper, [[sump-stairs|Sump Stairs]]. Widow of a Watch serjeant.

Knows everything in her house and volunteers none of it. No politics beyond the rent.`),
	personalFile('orrin', 'ORRIN, Maud', ['s3'], `[[student-natphil|Student of Natural Philosophy]], on a scholarship. Of [[retorts|the Retorts]]: father a retort-man, mother reads the flame for pennies.

Believes in combustion. Has been heard to say that a society, like a gas, takes the shape of whatever contains it.`),
	personalFile('thackaberry', 'THACKABERRY, Cornelius, Professor', ['s5'], `[[dean|Dean of Law]]. Formerly [[thackaberry-lisle|THACKABERRY-LISLE]]; standardised Year Nine. Tutor in law to the late King's nephews. Took the [[oath|Oath]] promptly.

Sits on the [[committee-of-letters|Committee of Letters]], where he is valued for finding nothing.

Dines at [[canon-sump|Canon Sump]] on Thursdays. Taught both [[ambrose|Ambrose]] and [[varley|Varley]], and stood sponsor for Ambrose's appointment.`),
	personalFile('varley', 'VARLEY, Jonas', ['s5', 's6'], `[[lect-civil|Lecturer in Civil Law]]. File closed Year 25.

Reopened Year 31 by [[hask|Mr Hask]], who has drawn one document from it and returned it: the information received.`),
	personalFile('quode', 'QUODE, Silas', ['s5'], `Porter of [[quillet|the Quillet]] since Year 14. On the informants' list since Year 20.

Thorough; unimaginative. Writes everything in capitals because, he says, nobody argues with capitals.

Believes he is unsuspected. He is correct only as regards the Faculty.`),
	personalFile('garrick', 'GARRICK, Euphemia', ['s5'], `Formerly [[garrick-thorne|GARRICK-THORNE]]. Receives.

The Department has entered her cellar twice. She holds no opinion she could spell and is in no danger of printing one.

[[hask|Mr Hask]] dissents from this view.`)
];
