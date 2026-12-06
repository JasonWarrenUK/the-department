import type { CaseDocument } from '../types';

/** Papers that arrive on the desk in boxes: the opening file and what the Registrar sends down. */
export const BOX_DOCUMENTS: CaseDocument[] = [
	{
		id: 'minute',
		annotators: ['pell'],
		title: "Registrar's minute",
		shelf: 'The Lamp file',
		form: 'typed',
		face: 'machine-3',
		stock: 'registry',
		source: { type: 'box', box: 0 },
		heads: ['s1'],
		particulars: 'Typewritten on an apparently flawless machine. Initialled in red pencil.',
		body: `# [[department|DEPARTMENT OF CONTINUANCE]]
## Registry, [[chancery-row|No. 9 Chancery Row]], [[scrivel-hook|Scrivel Hook]]

21 Tallow, RY 31.

Minute to [[sault|{title} Sault]], [[examining-clerk|Examining Clerk]].

I have been tasked with entrusting the Lamp file into your care. It came up from [[committee-of-letters|the Committee of Letters]] (who tend to become skittish when it comes to matters of this sort) to this Department.

[[hask|Mr Hask]] requests that you make your Findings on the forms provided. Send each up once it's entirely filled; while you grow accustomed to your new role, we would like to ensure your deductions are verifiable before you progress too far down any fruitless lines of investigation.

To aid you in your efforts, you are now cleared to browse the Card Index of [[registry|the Registry]]. Clearance to requisition the Department's own records will follow, one class at a time, as your Findings show you to have need of them.

You are, of course, required to ensure your records adhere to the modern calendar (as stipulated by [[measures-act|the Measures and Days (Rationalisation) Act of Year Two]]). This may require a little mental agility when dealing with counter-revolutionary materials.

~ [[pell|O. Pell]], [[registrar|Registrar]]

! [[d-op|O.P.]]`
	},
	{
		// Not boxed: sent when Finding V is countersigned, and only if a card it returns from the strongroom is already on the counter (`releaseNotices`).
		id: 'strongroom-notice',
		annotators: ['pell'],
		title: "Registrar's notice: papers returned from the strongroom",
		shelf: 'The Lamp file',
		form: 'typed',
		face: 'machine-3',
		stock: 'registry',
		source: { type: 'notice', gate: 's5' },
		heads: [],
		particulars: 'Typewritten on an apparently flawless machine. Initialled in red pencil.',
		body: `# [[department|DEPARTMENT OF CONTINUANCE]]
## Registry, [[chancery-row|No. 9 Chancery Row]], [[scrivel-hook|Scrivel Hook]]

21 Tallow, RY 31.

Minute to [[sault|{title} Sault]], [[examining-clerk|Examining Clerk]].

Your Finding V having been countersigned, I have thought it proper to return to the card index those papers which were withdrawn to my strongroom pending it, the Registry not having judged it fitting that they should come before an examining clerk whilst that Finding remained open. I trust you will find them in good order, and that you will not think the precaution unkind.

~ [[pell|O. Pell]], [[registrar|Registrar]]

! [[d-op|O.P.]]`
	},
	{
		// Sent as the notice above is, when Finding IV is countersigned.
		id: 'strongroom-notice-4',
		annotators: ['pell'],
		title: "Registrar's notice: a paper returned to the card index",
		shelf: 'The Lamp file',
		form: 'typed',
		face: 'machine-3',
		stock: 'registry',
		source: { type: 'notice', gate: 's4' },
		heads: [],
		particulars: 'Typewritten on an apparently flawless machine. Initialled in red pencil.',
		body: `# [[department|DEPARTMENT OF CONTINUANCE]]
## Registry, [[chancery-row|No. 9 Chancery Row]], [[scrivel-hook|Scrivel Hook]]

21 Tallow, RY 31.

Minute to [[sault|{title} Sault]], [[examining-clerk|Examining Clerk]].

I observe that you have had occasion to ask the card index for a paper which I was at that time keeping in my strongroom. Your Finding IV having now been countersigned, I have thought it proper to return what was held there pending it, and I should be obliged if you would kindly regard its absence until this morning as a matter of order and of no other kind.

~ [[pell|O. Pell]], [[registrar|Registrar]]

! [[d-op|O.P.]]`
	},
	{
		// Sent as the notices above are, when Finding VI is countersigned.
		id: 'strongroom-notice-6',
		annotators: ['pell'],
		title: "Registrar's notice: counter-revolutionary matter returned",
		shelf: 'The Lamp file',
		form: 'typed',
		face: 'machine-3',
		stock: 'registry',
		source: { type: 'notice', gate: 's6' },
		heads: [],
		particulars: 'Typewritten on an apparently flawless machine. Initialled in red pencil.',
		body: `# [[department|DEPARTMENT OF CONTINUANCE]]
## Registry, [[chancery-row|No. 9 Chancery Row]], [[scrivel-hook|Scrivel Hook]]

21 Tallow, RY 31.

Minute to [[sault|{title} Sault]], [[examining-clerk|Examining Clerk]].

It is the practice of this Registry to keep under lock such instruments of the counter-revolutionary reckoning as it is obliged to hold, and to release them to an officer only upon cause shown. Your Finding VI having been countersigned, I am satisfied that cause now exists, and I have accordingly returned to the card index what you were formerly refused. I trust you will consult it for the purposes of the file and for no other.

~ [[pell|O. Pell]], [[registrar|Registrar]]

! [[d-op|O.P.]]`
	},
	{
		id: 'tibbs-note',
		title: 'A word from the next desk',
		shelf: 'The Lamp file',
		form: 'hand',
		face: 'neat',
		stock: 'requisition-back',
		source: { type: 'box', box: 0 },
		heads: [],
		particulars: 'Handwritten on the back of a coal requisition (refused).',
		body: `{given},

As this is your first file, allow me to impart a little friendly advice. I trust it shall not need repeating.

Notice the names, places, posts and things in a document as you read. Mark each onto a slip, and place it into your tray. Use those slips to fill out forms.

What something is written on, and with what, is the only evidence that never lies; remember this, it will come in useful.

If you are stuck, ask me. I will share my modest experience with you, though I must remind you I have my own tasks to be getting on with.

I am also to remind all newcomers that stove coal is rationed by the scuttle and not by the heart.

~ [[tibbs|D. Tibbs]], [[senior-clerk|Senior Clerk]]`
	},
	{
		id: 'receipt',
		title: 'Your receipt for the file',
		shelf: 'The Lamp file',
		form: 'typed',
		face: 'machine-14',
		stock: 'flimsy',
		source: { type: 'box', box: 0 },
		heads: ['s5'],
		particulars: 'Typewritten on a Department-pattern machine. The a strikes high; the w prints faint. Paper: Department copy-flimsy.',
		body: `# Receipt of file

21 Tallow, RY 31

To the [[registrar|Registrar]],

I have the honour to acknowledge the Lamp file, comprising:

- one (1) printed pamphlet
- one (1) constable's report
- one (1) reference upward
- one (1) almanac sheet

I have signed for the same.

I note for the record that I have no connexion with any party named in these documents, so far as they are yet known to me.

~ [[sault|{given} Sault]], [[examining-clerk|Examining Clerk]]`
	},
	{
		id: 'lamp7',
		title: 'Unlit Lamp #7',
		shelf: 'The Lamp file',
		form: 'print',
		face: 'fount-crake',
		stock: 'canon-laid',
		wear: ['folded'],
		source: { type: 'box', box: 0 },
		heads: ['s1', 's2'],
		particulars: "Printed on one side of a single sheet, since folded in four. Paper: [[canon-laid|Canon laid]], with a bell in the watermark. Type: an old fount, much worn. The capital R is nicked at the foot wherever it occurs. No printer's name at the foot.",
		body: `# [[unlit-lamp|THE UNLIT LAMP]] #7

**Free to all citizens.**

Citizens: you were promised a Republic and handed a Duration.

Thirty-one years ago our mothers pulled a king out of his carriage on [[bleed-bridge|Bleed Bridge]]. His crime? We all know the answer: ruling without limit of time. Ask yourself what limit of time is set upon the [[emergency-authority|Emergency Authority]]. Meanwhile, [[republic|the Republic]]'s sanctioned gazette distracts you with minor fluctuations in the price of tallow.

The bureaucrats tell us the lamps of the Republic are turned down only for as long as the war lasts. I have read the [[emergency-instrument|Emergency Instrument]]; it contains no clause by which the lamps are turned up again.

A power with no term is a crown. It does not need the hat.

I do not write for [[old-court|the old Court]]; let the pensioners of [[canon-sump|Canon Sump]] keep their miniatures and dribble into their beer for the old days. I write for the [[constitution|Constitution of Year One]], which is still the law, and which no one has repealed because no one has needed to! Why repeal a law that cannot be read aloud?

I am tired of the dark; are you?

#8 will follow when the bells allow.

~ [[wick|WICK]]

**Burn after reading or, if you have no coal, give to someone who can.**`
	},
	{
		id: 'lanyard',
		title: "Constable Lanyard's report",
		shelf: 'The Lamp file',
		form: 'hand',
		face: 'fist',
		stock: 'watch-blue',
		medium: 'pencil-soft',
		source: { type: 'box', box: 0 },
		heads: ['s1'],
		likenesses: ['lk-loake'],
		particulars: "Handwritten in pencil, a heavy fist. Paper: Watch issue, blue-lined. Dated by the old reckoning.",
		body: `# Report of [[lanyard|Constable H. Lanyard]]
## [[bridge-watch|Bridge Watch]]

Friday the 7th of October, 1899

At about a quarter past four, being on my beat upon [[bleed-bridge|Bleed Bridge]], I had occasion to lift the almanac sheets on the stall of [[loake|Phineas Loake]], [[bookseller|bookseller]], it coming on to rain and him not by, and found under them eleven copies of a printed paper called [[unlit-lamp|the Unlit Lamp]], the seventh of that name.

Loake on returning said they were left with him and he could not say by who. I said that was a great many to be left. He said people leave things on bridges. I took him in charge and the papers with him.

I have drawn him on the sheet as is required. He has the one eye.

As I have stated before, I date this by the calendar I was taught and the Department may make of it what it likes.

~ H. Lanyard, [[constable|Constable of the Bridge Watch]]`
	},
	{
		id: 'concordance',
		title: 'A Concordance of the Days',
		shelf: 'The Lamp file',
		form: 'print',
		face: 'fount-plain',
		stock: 'wove',
		source: { type: 'box', box: 0 },
		heads: ['s1', 's3', 's7'],
		particulars: "Printed on a cheap wove, with a licensed almanac-maker's name at the foot.",
		body: `# A CONCORDANCE OF THE DAYS
## for the Thirty-first Year of [[republic|the Republic]].

**One farthing.**

The Republican year has twelve months of thirty days, each of three ten-day weeks, and a final period of five Founders' Days.

The months are named after our land and our labours. They are Kindling, Rime, Thaw, Sowing, Fleece, Hay, Sheaf, Must, Tallow, Smoke, Slaughter & Dark.

The days of the week commemorate the implements and remnants of labour: Lampday, Inkday, Loomday, Kilnday, Tallyday, Saltday, Hookday, Bellday, Ashday, Idle; and so even the youngest child can know that the 1st, 11th and 21st of any month are Lampdays, and the 10th, 20th and 30th are Idle.

For those who still keep the old reckoning, we offer this aid and hope you will join the Republic in mind rather than merely body:
the 1st of Must fell on Saturday the 3rd of September, OR 1899;
the 1st of Tallow falls on Monday the 3rd of October, OR 1899;
the 1st of Smoke falls on Wednesday the 2nd of November, OR 1899.`
	},
	{
		id: 'referral',
		annotators: ['thackaberry'],
		title: 'Reference upwards from the Committee of Letters',
		shelf: 'The Lamp file',
		form: 'typed',
		face: 'machine-committee',
		source: { type: 'box', box: 0 },
		heads: ['s5'],
		particulars: "Typewritten on a machine of another pattern than the Department's. Signed in green ink, in a fine old round hand.",
		body: `# REFERENCE UPWARDS

## [[committee-of-letters|Committee of Letters]]

8 Tallow, RY 31

The Committee, having read the printed paper styled [[unlit-lamp|the Unlit Lamp]] #7, finds that it falls outside the approved bounds of public letters and is a matter for enquiry (not correction).

The Committee has not seen #1 to #6, and is satisfied it does not need to.

The paper is referred to the [[department|Department of Continuance]].

Signed for the Committee by the member sitting:

~@1 [[thackaberry|C. Thackaberry]], [[dean|Dean of Law]]`
	},
	// Box 1: sent down when the first head is countersigned.
	{
		id: 'hask-schedule',
		annotators: ['hask'],
		title: "Mr Hask's schedule of returns",
		shelf: "Mr Hask's returns",
		form: 'typed',
		face: 'machine-9',
		source: { type: 'box', box: 1 },
		heads: ['s2', 's3', 's4'],
		particulars: 'Typewritten. The o is filled. Corrections in purple copying-pencil, in a hand that slopes backward.',
		body: `# Lamp affair. Watch returns and records to date

21 Tallow, RY 31

Mr Hask to the [[examining-clerk|Examining Clerk]].

You will want these and will not know to ask. They bear on the carriage and on one night. The press you may find without me.

Watch. Post 4 on [[crakes-yard|Crake's yard]], [[tallowdrip|Tallowdrip]], kept by [[gribble|A. Gribble]], [[watcher|watcher]], from 9 Tallow. Post 7 on [[st-vanes|St Vane's chapel]], kept by [[scrape|O. Scrape]], watcher, from 9 Tallow. Returns are filed by post and by day. The night of 14 Tallow is the one that {{maters=>matters}}: the press was going that afternoon and has not been heard since.

Designations. The watchers write letters, not names, names being conclusions. [[sub-a|Subject A]], [[d-master|the master of the yard]]. [[sub-b|Subject B]], [[d-girl|the girl with the handcart]]. [[sub-c|Subject C]], [[d-soldier|a young man in a soldier's coat]]. [[sub-d|Subject D]], [[d-veiled|a veiled woman]] who comes from the Quillet side. [[sub-e|Subject E]], [[d-curate|the curate]]. [[sub-f|Subject F]] is my own affair and need not trouble your Finding.

Opened post. The stall of [[loake|Loake]] was used as a drop, and so, it proved, were the poor-box of the chapel and the lodge of [[quillet|the Quillet]]. {{Two=>Three}} items were opened. The originals are kept and fair copies were sent on in their place, the Department having people for that. They go under cover names and are filed under them.

Examined to date: Loake. Since the entry of the yard on 18 Tallow: [[crake|Crake]], the girl, [[marl|Marl]], [[fenn|Fenn]], [[thrupp|the widow Thrupp]].

Seized on 18 Tallow: the yard; the crypt of St Vane's; rooms at [[thrupps|Thrupp's]].

I remain of the view that the cellar at [[canon-sump|Canon Sump]] will repay a {{thrid=>third}} visit. See the standing file on the house of [[garrick|Garrick]].

~ [[hask|B. Hask]], [[examiner|Examiner]]`
	},
	{
		id: 'post4-faces',
		title: 'Post 4: faces, for the file',
		shelf: "Mr Hask's returns",
		form: 'hand',
		face: 'scrawl',
		wear: ['stained'],
		medium: 'pencil-soft',
		source: { type: 'box', box: 1 },
		heads: ['s2', 's3'],
		likenesses: ['lk-a', 'lk-b', 'lk-c', 'lk-m'],
		particulars: "Handwritten in soft pencil, a scrawl. Paper: Department issue, water-stained.",
		body: `# Post 4. Faces, for the file

Drawn from the loft over the tallow-chandler's opposite, which leaks.

A. [[d-master|The master]]. Stout, bald, whiskers, glasses. Apron.

B. [[d-girl|The girl]]. Red hair under a cap. Freckled. Handcart.

C. Young fellow, fair, soldier's coat too big for him. Scar on the cheek, left.

[[d-compositor|The old compositor]]. White hair to his collar, glasses on a ribbon, moustache. Not given a letter, as [[hask|Mr Hask]] says he is furniture.

~ [[gribble|A. Gribble]]`
	},
	{
		id: 'post7-faces',
		title: "Post 7: persons noted at St Vane's",
		shelf: "Mr Hask's returns",
		form: 'hand',
		face: 'level',
		source: { type: 'box', box: 1 },
		heads: ['s2', 's3', 's4', 's6', 's7'],
		likenesses: ['lk-e', 'lk-d', 'lk-f', 'lk-t', 'lk-o', 'lk-c2'],
		particulars: 'Handwritten in ink, small and level. Paper: Department issue, dry.',
		body: `# Post 7. Persons noted at [[st-vanes|St Vane's chapel]] since 9 Tallow

Drawn from the belfry of the ruined oratory across the steps. The bell is gone. The pigeons are not.

E. [[d-curate|The curate]]. Lean, dark. A mark at the left temple like spilt wine.

D. Comes veiled from [[quillet|the Quillet]] side. Dark hair, with one white lock she cannot keep under the hat. Spectacles.

F. As [[hask|Mr Hask]] directed. Greatcoat, hat pulled down, muffler. Face not got. Walks like a person who has sat all day.

[[d-stout|A stout grey woman]] in a bonnet, of the lodging-house on [[sump-stairs|Sump Stairs]].

[[d-satchel|A young woman]], dark curled hair, a burn on the chin, satchel. Weekdays, early.

[[d-soldier|A young man]], fair, cap, soldier's coat, scarred cheek. I am not told whether he has a letter. Post 4 has the letters.

~ [[scrape|O. Scrape]]`
	},

	// Boxes 2, 3 and 4 hold papers of the card index, kept back until Findings II, III and IV are countersigned (`box` on an index source).
	// Box 6: Mr Hask's own papers, taken from him when the sixth head is countersigned.
	{
		id: 'hask-memo',
		annotators: ['pell', 'hask'],
		title: 'Most private: Mr Hask to the Registrar',
		shelf: 'Documents taken from Mr Hask',
		form: 'typed',
		face: 'machine-9',
		source: { type: 'box', box: 6 },
		heads: ['s7'],
		particulars: 'Typewritten. The o is filled. Undated. A note at the foot in purple copying-pencil, in a hand that slopes backward. Minuted beneath it in red pencil.',
		body: `# Most private

[[registrar|Registrar]],

I ask leave to open a file upon a servant of this Department, to be styled [[sub-f|Subject F]].

The grounds are three. F is of one blood with a lecturer of the Faculty of Law who was to have married a man removed from it in Year 24: see the [[names-register|Nomenclatorial Register]], entry 4417, which I have marked. F hears evensong in [[liberty|the Liberty]], where [[the-watch|the Watch]] enters by courtesy. F stops each evening at a stall upon [[bleed-bridge|Bleed Bridge]], as [[magpie|MAGPIE]] reports.

Each of these may be innocent. I have found that three innocent things are generally one guilty one.

I have put [[gribble|Gribble]] on F from the day of opening.

~ [[hask|B. Hask]], [[examiner|Examiner]]

!@2 8 Tallow. The Lamp file is come up from [[committee-of-letters|the Committee]]. I ask that F be given it to work. A clerk who is clean will find everything. A clerk who is not will leave something out, and I shall see what. H.

! Leave is given for both, and for the second with some reluctance. I should prefer that the Findings themselves be allowed to serve as the test. [[d-op|O.P.]]`
	},
	{
		id: 'signing-out',
		title: 'Chancery Row signing-out book',
		shelf: 'Documents taken from Mr Hask',
		form: 'hand',
		face: 'copybook',
		stock: 'ledger',
		wear: ['penknife'],
		source: { type: 'box', box: 6 },
		heads: ['s7'],
		docket: "Found in Mr Hask's drawer, and not in the book it was cut from.",
		particulars: 'Handwritten in ink, a neat hand. A leaf cut from a book with a penknife.',
		body: `# Signing-out book
## [[chancery-row|No. 9 Chancery Row]]. Side door

## 14 Tallow

[[hask|Mr Hask]], out 16.00. To dine, he says, on duty.

[[tibbs|Mr Tibbs]], out 17.30, with the coal scuttle, which is to be looked into.

[[sault|{title} Sault]], out 18.05. Umbrella.

The [[registrar|Registrar]], out 19.00. Does not sign. Is entered.

[[night-porter|Night porter]] on.`
	},
	{
		id: 'latch-book',
		title: 'Mantle Court night-latch book',
		shelf: 'Documents taken from Mr Hask',
		form: 'hand',
		face: 'rough',
		stock: 'ledger',
		wear: ['penknife'],
		source: { type: 'box', box: 6 },
		heads: ['s7'],
		docket: "Found in Mr Hask's drawer with the other leaf.",
		particulars: 'Handwritten in ink, a rough hand. Dated by the old reckoning. A leaf cut from a book with a penknife.',
		body: `# The night-latch book, kept by the [[housekeeper|housekeeper]], who is paid to
## [[mantle-court|Mantle Court]], [[scrivel-hook|Scrivel Hook]]

## Sunday 16th October

First floor front, the [[actuary|actuary]]: in by 6.

Second floor back, [[sault|{title} Sault]] of the Department: in at 5 to 9, wet, with almanac sheets under the arm. Wanted no supper. Lamp out by 10.

Garret, the [[gas-augur|gas-augur]]: in after midnight, singing. Spoken to.`
	},
	{
		id: 'gribble-statement',
		title: 'Statement of A. Gribble',
		shelf: 'Documents taken from Mr Hask',
		form: 'hand',
		face: 'scrawl',
		source: { type: 'box', box: 6 },
		heads: ['s7'],
		particulars: "Handwritten in ink, a scrawl.",
		body: `# Statement of [[gribble|A. Gribble]], [[watcher|watcher]], made to the [[registrar|Registrar]] at her asking

I am asked to say what I know of the line about F in my book for the 14th.

[[hask|Mr Hask]] put me on the Department's own clerk from the day he opened the file, which I did not like, F being civil to me on the stairs. I am asked what day that was and I cannot give it, I do not keep them. But I followed F into [[st-vanes|St Vane's]] that first night and brought away the paper off the bench to show I had been. It is headed Feria III after the 16th Sunday after Trinity, which I take to be a day.

On the Sunday night I was not in the loft after a quarter to 8. I was in [[d-ram|the Ram]]. I own it. I wrote up 8 o'clock to 9 next morning out of my head, in ink, and it is wrong, and I am sorry for it.

But I never wrote that F came to the yard door. Mr Hask had my book of me on the Monday and kept it an evening. When it came back there was a line in it that I did not put there, in his purple pencil, in his backhand. I can read my own book.

I do not know where F was at 9. I know where F was not.

~ A. Gribble`
	},
	{
		id: 'unsigned-note',
		title: 'Unsigned note to the Registrar',
		shelf: "Left under the Registrar's door",
		form: 'typed',
		face: 'machine-17',
		stock: 'flimsy',
		source: { type: 'box', box: 6 },
		heads: [],
		docket: "Found under the Registrar's door before Mr Hask's drawer was opened. Sent down with what was in it.",
		particulars: 'Typewritten on a Department-pattern machine that skips a space after every full stop. Paper: Department copy-flimsy. Unsigned.',
		body: `[[registrar|Registrar]],

The side door book of [[chancery-row|Chancery Row]] wants a leaf for the 14th. So does the latch book at [[mantle-court|Mantle Court]]. Both leaves are in a drawer on the first floor, at the second desk from the stove. The drawer is locked. The key is on his watch-chain.

A [[watcher|watcher]]'s book that leaves the watcher for an evening comes back heavier than it went.

The room in question has had a fire since Must. I mention it only as a matter of fairness.

[[d-writer|The writer]] does not sign, and would like to keep a desk.`
	}
];
