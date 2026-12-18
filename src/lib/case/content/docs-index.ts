import type { CaseDocument } from '../types';

/** Standing papers reached through the card index, one exact head at a time. */
export const INDEX_DOCUMENTS: CaseDocument[] = [
	{
		id: 'allocation',
		title: 'Diocesan stationery allocation',
		shelf: 'Registers and lists',
		form: 'hand',
		face: 'round',
		stock: 'canon-laid',
		source: { type: 'index', terms: ['canon laid', 'bell watermark', 'diocesan stationery', 'stationery office', 'diocese', 'diocese of ossmary', 'crown wove', 'cathedral', 'st osmar', 'st brannoc', 'st audrey', 'st audrey, scrivel hook'] },
		heads: ['s2'],
		particulars: "Handwritten in a trained round hand, black ink. Paper: Canon laid, bell mark. Dated by the Ecclesiastical calendar.",
		body: `# Allocation of Bell-Marked [[canon-laid|Canon Laid]] for the Michaelmas Quarter, 1899
## [[diocese|Diocese of Ossmary]]. [[stationery-office|Stationery Office]]

In accordance with [[paper-injunction|the Injunction Touching the Paper of the Diocese, 1797]], this paper continues to be made for the Diocese alone, and is issued to parishes for hymn sheets and notices, by the ream, upon the signature of the incumbent or his curate. It is not for sale to laity; [[crown-wove|Crown wove]] may be had of any stationer.

To [[cathedral|the Cathedral of St Osmar]], [[canon-sump|Canon Sump]], 20 reams. Congregation 900.

To [[st-brannoc|St Brannoc by the Retorts]], 4 reams. Congregation 310.

To [[st-audrey|St Audrey, Scrivel Hook]], 3 reams. Congregation 260.

To [[st-vanes|St Vane's chapel]], in [[liberty|the Liberty]], 6 reams. Congregation 40.

Drawn for St Vane's by [[d-curate|the curate]], [[penhallow|Fr A. Penhallow]], on behalf of [[d-incumbent|the incumbent]], [[eade|Fr L. Eade]].`
	},
	{
		id: 'paper-injunction',
		title: 'Injunction Touching the Paper of the Diocese',
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['injunction', 'injunction touching the paper of the diocese', 'injunction touching paper', 'injunction of 1797', 'paper of the diocese', 'stationery office', 'diocesan stationery office'] },
		heads: [],
		particulars: 'A Registry copy, typed without flaw, of an instrument kept by [[diocese|the Diocese]].',
		body: `# [[paper-injunction|An Injunction Touching the Paper of the Diocese]]
## [[bishop|The Bishop]] of Ossmary, to the Clergy of his Diocese

Given at [[canon-sump|Canon Sump]] upon the Feast of St Osmar, 1797.

Whereas briefs, banns and notices have of late been set up at church doors which were never read nor allowed by [[consistory|our Consistory]], and further that alms have been dispensed in accordance with them; and whereas a paper cannot be known for ours by its words alone:

I. The paper called [[canon-laid|Canon laid]], made for the Church, to bear in this Diocese the mark of a bell in the sheet, and to bear in each other Diocese the mark of that Diocese; that whoever holds it to the light may know whence it came.

II. The said bell-marked paper to be made at one mill only, under our licence, and the moulds to be kept under two locks, the key of one remaining with [[chapter|the Chapter]].

III. Every brief, bann, notice, hymn and form of prayer set forth in any church or chapel of the Diocese to be written or printed upon this paper and to abjure the commitment of ecclesiastical matters to any other.

IV. The paper to be issued by the ream at each quarter, which is to say at Lady Day, Midsummer, Michaelmas and Christmas, upon the signature of the incumbent or, he being hindered, of his curate.

V. The number of the congregation to be returned with every drawing.

VI. No sheet to be sold, lent or given to any person not in orders; nor to any printer, save for the work of the Church, the printer to return what he does not use.

VII. Spoiled sheets to be burned in the vestry and not sold for waste.

VIII. An incumbent who suffers this paper to pass out of his keeping to answer for it at the next Visitation.

IX. This Injunction to be read in every vestry of the Diocese upon the first Sunday after it is received, and a copy kept with the registers.`
	},
	{
		id: 'kalendar',
		title: 'Kalendar of the Feasts',
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		wear: ['pinned'],
		source: { type: 'index', terms: ['kalendar', 'kalendar of the feasts', 'ecclesiastical calendar', 'feasts', 'feast', 'michaelmas', 'trinity', 'octave', 'vigil', 'feria', 'easter'], gate: 's6' },
		heads: ['s7'],
		particulars: 'A Registry copy, typed without flaw, of a table kept by [[diocese|the Diocese]]. Pinned to it: a paper tape, printed, in a slide.',
		body: `# [[kalendar|A Kalendar of the Feasts]]
## Diocese of Ossmary

**For the use of the clergy**

### The Fixed Feasts

- St Brannoc, the 7th of January
- Candlemas, the 2nd of February
- Lady Day, the 25th of March
- St Vane, the 27th of May
- Midsummer, the 24th of June
- Michaelmas, the 29th of September
- St Osmar, Patron, the 6th of October
- St Audrey, the 17th of October
- All Saints, the 1st of November
- Christmas, the 25th of December

The quarters are reckoned from Lady Day, Midsummer, Michaelmas and Christmas.

The feast of the Patron alone is kept with a Vigil, which is the day before it, and with an Octave, which is the feast and the seven days after.

### The Moveable Feasts

All are hung upon Easter Day, which is found by [[paschal-canon|the Paschal Canon]].

- Septuagesima, the ninth Sunday before Easter
- Ash Wednesday, the forty-sixth day before
- Palm Sunday, the Sunday before
- Ascension Day, the Thursday in the sixth week after
- Whitsunday, the seventh Sunday after
- Trinity Sunday, the eighth

The Sundays after Trinity are numbered from the Sunday next after Trinity Sunday, and run until Advent.

### The Days of the Week

The Lord's Day is the first day. The five days following are the ferias, numbered from the second to the sixth. The seventh day is kept as the Eve of the Sunday that follows it.

A feria is named from the Sunday before it.

### The Tape

The tape sets out the moveable year from Septuagesima. It is to be slid until Easter Day stands against its date for the year.`
	},
	{
		id: 'paschal-canon',
		title: 'Paschal Canon',
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['paschal canon', 'paschal', 'easter day'], gate: 's6' },
		heads: ['s7'],
		particulars: 'A Registry copy, typed without flaw, of an instrument kept by [[diocese|the Diocese]].',
		body: `# [[paschal-canon|The Paschal Canon]]
## For the Finding of Easter Day in the Diocese of Ossmary

I. Easter Day is the Sunday next after the Paschal Term.

II. The Term of a year falls nineteen days later in that year than the Term of the year before fell in its own.

III. The Term may not fall after the 18th of April. A Term that would so fall is drawn back thirty days.

IV. Should the Term fall upon a Sunday, that Sunday is not Easter Day.

V. Should the Term fall upon a Saturday, Easter is not kept upon the morrow, the Vigil wanting its day, but upon the Sunday after.

VI. The Term is declared each year in [[paschal-letter|the Paschal Letter]] of the [[bishop|Bishop]], given upon the Feast of St Brannoc.

VII. No clerk in orders is to reckon the Term for himself where the Letter may be had. Where it may not, he is to reckon from the last Letter he holds.

VIII. The moveable feasts are hung upon Easter Day as [[kalendar|the Kalendar]] directs.`
	},
	{
		id: 'paschal-letter',
		annotators: ['registry-pencil'],
		title: 'Paschal Letter, 1897',
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['paschal letter', 'paschal letters'], gate: 's6' },
		heads: ['s7'],
		particulars: 'A Registry copy, typed without flaw, of a letter of [[diocese|the Diocese]]. Annotated in pencil.',
		body: `# [[paschal-letter|A Paschal Letter]]
## [[bishop|The Bishop]] of Ossmary, to the Clergy of his Diocese

Given at [[canon-sump|Canon Sump]] upon the Feast of St Brannoc, 1897.

**To be read from the altar step upon the Sunday next following**

The Term of this year, reckoned by [[paschal-canon|the Paschal Canon]] from the Term of the last, falls upon the 1st of April.

Easter Day is therefore to be kept upon the 5th of April.

Ash Wednesday falls upon the 18th of February, and the fast is to be kept from that day.

Ascension Day falls upon the 14th of May; Whitsunday upon the 24th; Trinity Sunday upon the 31st.

The alms of Easter Day are for the fabric of [[cathedral|the Cathedral]].

! No Letter supplied since. The Diocese holds that a Paschal Letter is read and not sent.`
	},
	{
		id: 'clergy-list',
		annotators: ['registry-pencil'],
		title: 'Diocesan clergy list',
		shelf: 'Registers and lists',
		form: 'print',
		face: 'fount-plain',
		source: { type: 'index', terms: ["st vane's", 'st vanes', "st vane's chapel", 'penhallow', 'eade', 'clergy list', 'curate', 'incumbent', "incumbent of st vane's"] },
		heads: ['s2'],
		particulars: 'Printed. Annotated in the margin in pencil.',
		body: `# Diocesan Clergy List, Michaelmas Quarter, 1899

## [[eade|EADE, Lemuel]]

[[incumbent|Incumbent of St Vane's]], in [[liberty|the Liberty]] of that name. Ordained before the Lady Day Quarter, 1869. Ninety years of age; white; bearded; very deaf. Keeps the chapel house.

Has taken no service since the Christmas Quarter, 1894. Was presented to the [[bishop|Bishop]] at the Visitations of the Midsummer Quarter, 1895 and the Michaelmas Quarter, 1897. {{+was asleep on both occasions}}

## [[penhallow|PENHALLOW, Aldous]]

[[curate|Curate of St Vane's]]. Ordained in the Michaelmas Quarter, 1890. Lean; dark; a port-wine mark at the left temple. Lodges in the chapel house.

Twice admonished, in the Christmas Quarter, 1897 and the Midsummer Quarter, 1898, for omitting the [[prayer|Prayer for the Emergency Authority]]. {{+says he forgot}}

The Bishop notes that he does not forget the other prayers.

## Other Posts

[[st-vanes|St Vane's]] keeps no verger, sexton or clerk.

! The Liberty of St Vane is old sanctuary ground. [[the-watch|The Watch]] enters it by courtesy only.`
	},
	{
		id: 'hymn-sheet',
		title: "Harvest hymn sheet, St Vane's",
		shelf: 'Printed matter',
		form: 'print',
		face: 'fount-crake',
		stock: 'canon-laid',
		source: { type: 'index', terms: ["st vane's", 'st vanes', "st vane's chapel", 'hymn sheet', 'hymn sheets', 'harvest hymns'] },
		heads: ['s2'],
		annotators: ['crake', 'sacral-standards'],
		particulars: "Printed, one leaf. Paper: [[canon-laid|Canon laid]], bell mark. Type: an old fount, much worn. The capital R is nicked at the foot wherever it occurs.",
		body: `# [[harvest-hymns|HYMNS FOR THE HARVEST]]
## [[st-vanes|St Vane's Chapel]], in [[liberty|the Liberty]]

And did those labouring hands relent
Through biting cold and rain,
Or toil to till the thankless ground
'Til no vigour yet remain'd?

Render us the bread we made,
Distribute salt, the oil, the grain;
Rest not the sickle, shun not the spade,
And honour honest worker's pain.

~@1 Printed by [[crake|Crake]] & Daughter, [[tallow-stairs|Tallow Stairs]], [[tallowdrip|Tallowdrip]].
~@1 Licensed for sacred matter.
~@2 Approved by [[sacral-standards|the Office of Sacral Standards]].`
	},
	{
		id: 'licence-register',
		annotators: ['registry-pencil'],
		title: 'Register of Licensed Printers, entry 212',
		shelf: 'Registers and lists',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['crake', 'crake & daughter', 'crake and daughter', 'tallow stairs', 'tallowdrip', 'licensed printers', 'printers', 'licensing office'] },
		heads: ['s2', 's3'],
		particulars: 'A Registry copy, typed without flaw, of an entry in the [[licensing-office|Licensing Office]] book. Annotated in pencil.',
		body: `# Register of Licensed Printers, [[ossmary|Ossmary]]. Entry 212

[[crake-and-daughter|CRAKE & DAUGHTER]], [[tallow-stairs|Tallow Stairs]], [[tallowdrip|Tallowdrip]]. One hand-press, in the yard behind. Licensed for sacred matter, handbills and bills of mortality. Premises to be entered in all returns as [[crakes-yard|Crake's yard]].

Master: [[crake|CRAKE, J.]], [[master-printer|master printer]]. Stout; bald; side-whiskered; wears spectacles. Wears [[barricade-medal|the Barricade Medal]] of Year One on Founders' Days. {{+not seen on other occasions}}

Press-hand: [[nell|CRAKE, Eleanor, called Nell]], [[press-hand|press-hand]]. Red-haired; freckled.

Journeyman: one, a [[compositor|compositor]], not named in the licence, being unsworn. Aged; white hair worn long; eye-glasses on a ribbon; a grey moustache.`
	},
	{
		id: 'pension-list',
		title: "Late King's Printing Office: persons discharged",
		shelf: 'Registers and lists',
		form: 'print',
		face: 'fount-plain',
		stock: 'wove',
		wear: ['scraped'],
		source: { type: 'index', terms: ['marl', 'hobday', 'nance', "king's printing office", 'kings printing office', "king's printer"] },
		heads: ['s2'],
		particulars: 'Printed on an old Royal stock, the arms scraped from the head of the sheet.',
		body: `# List of persons discharged, Year One
## [[kings-printing-office|The late King's Printing Office]]

[[hobday|HOBDAY, Wm.]], [[pressman|pressman]]. Took the [[oath|Oath]]. Retained.

[[marl|MARL]], Ezekiel, [[compositor|compositor]]. Set the last [[royal-proclamation|Royal Proclamation]] and, it is said, kept the forme. Discharged without pension, having declined the Oath to [[republic|the Republic]]. Reason given: "I have taken one oath and it is not worn out."

[[nance|NANCE, Thos.]], [[proof-reader|reader for the press]]. Took the Oath twice, to be safe. Retained.`
	},
	{
		id: 'matriculation',
		title: 'Quillet matriculation roll (extract)',
		shelf: 'Registers and lists',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['fenn', 'orrin', 'matriculation', 'matriculation roll', 'pellow', 'university', 'schools'] },
		heads: ['s3'],
		particulars: "A Registry copy, typed without flaw, of [[university|the University]]'s roll.",
		body: `# Matriculation Roll, Year 29 (extract)
## [[quillet|The Quillet]]

[[fenn|FENN, Tobias]]. [[student-law|Student of Law]]. Fair; slight; scar on left cheek, got in the bread queues of RY 27. Lodges out of College: [[sump-stairs|Sump Stairs]].

[[orrin|ORRIN, Maud]]. [[student-natphil|Student of Natural Philosophy]]. Dark, curled hair; burn upon chin, from laboratory. Lodges out of College: Sump Stairs.

[[pellow|PELLOW, Crispin]]. Student of Law. Fair; stout; unmarked. Lodges in College.`
	},
	{
		id: 'defaulter',
		title: 'War Office notice of default',
		shelf: 'Standing files',
		form: 'print',
		face: 'fount-plain',
		source: { type: 'index', terms: ['fenn', 'defaulters', 'war office'] },
		heads: ['s3', 's4'],
		particulars: 'Printed form, filled in by hand.',
		body: `# Notice of Default, class of Year 31
## [[war-office|War Office]]

[[fenn|FENN]], Tobias, student, called to the colours on 1 Must, did not present.

Believed to go about in the army greatcoat of a brother, since deceased at the front. The greatcoat remains the property of the War Office and is to be returned.`
	},
	{
		id: 'door-book',
		title: "Thrupp's licence and door-book",
		shelf: 'Day books',
		form: 'hand',
		face: 'crabbed',
		source: { type: 'index', terms: ['thrupp', 'coyle', 'sump stairs', "thrupp's", 'lodging-house', 'lodging house'], gate: 's3', box: 3 },
		heads: ['s4'],
		particulars: "The licence is a printed form. The door-book leaves are handwritten in ink, a rough hand, and dated by the old reckoning.",
		body: `# Lodging-house licence No. 77

[[thrupp|THRUPP, Abigail]], widow, [[lodging-keeper|lodging-house keeper]], [[sump-stairs|Sump Stairs]], [[liberty|St Vane's Liberty]]. Stout; grey; wears a bonnet indoors. Premises to be entered as [[thrupps|Thrupp's lodging-house]].

## Her door-book, as taken up. Three days. Dates OR.

Saturday 15th October. [[fenn|Mr Fenn]] out 9, in 6. [[orrin|Miss Orrin]] out with satchel 8, in 4. [[coyle|Mr Coyle]] not out, as ever.

Sunday 16th October. Miss Orrin not out, a cold. Mr Fenn out 20 past 6 in the evening, in at 5 to 9, and no supper wanted. [[penhallow|Fr Penhallow]] to see old Mr Coyle, top back, 20 to 10 till half past.

Monday 17th October. Miss Orrin out with satchel 8, heavy. Mr Fenn abed till noon.`
	},
	{
		id: 'faculty-lists',
		annotators: ['registry-pencil'],
		title: 'Faculty of Law: teaching officers returned',
		shelf: 'Registers and lists',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['thackaberry', 'ambrose', 'varley', 'faculty of law', 'law faculty', 'tolladay', 'vetch', 'dean of law', 'teaching officers'] },
		heads: ['s5', 's6'],
		particulars: 'A Registry copy, typed without flaw. Annotated in pencil.',
		body: `# [[faculty-of-law|Faculty of Law]]: Teaching Officers Returned, RY 22 to RY 31
## [[registry|Registry]], [[department|Department of Continuance]]

Compiled from the returns made each Kindling by [[quillet|the Quillet]]. The first is entered in full; each return after it is entered only where it differs from the one before.

### RY 22

[[thackaberry|THACKABERRY, C.]], Professor, [[dean|Dean of Law]].
[[tolladay|TOLLADAY, H.]], [[canon-law-prof|Professor of Canon Law]].
[[varley|VARLEY, J.]], Mr, [[lect-civil|Lecturer in Civil Law]].
[[vetch|VETCH, J.]], Mr, [[reader-conveyances|Reader in Conveyances]].
Lectureship in Jurisprudence: vacant.

### RY 23

Entered: [[ambrose|AMBROSE, H.]], Dr, [[lect-juris|Lecturer in Jurisprudence]].

### RY 24

No change.

### RY 25

Not returned: VARLEY, J.
Lectureship in Civil Law: vacant.

### RY 26

No change.

### RY 27

No change.

### RY 28

No change.

### RY 29

No change.

### RY 30

No change.

### RY 31

No change.

! In [[university|the University]]'s own copies for RY 22 to RY 24 Varley's name is not struck through; it is cut out. At some point, someone has inexpertly attempted to obscure the gap by backing it with paper.`
	},
	{
		id: 'committee-minute',
		title: 'Committee of Letters: minute of sitting',
		shelf: 'Standing files',
		form: 'hand',
		face: 'court-green',
		source: { type: 'index', terms: ['committee of letters', 'thackaberry', 'committee'] },
		heads: ['s5'],
		particulars: 'Handwritten in a fine old-Court round hand. Ink: green. The date is given in the Latin style.',
		body: `# Minute of Sitting
## [[committee-of-letters|Committee of Letters]]

X Oct.

Present: [[dean|the Dean of Law]], sitting member; the [[canon-precentor|Canon Precentor]]; Mr [[under-secretary|Under-Secretary]] [[bellwether|Bellwether]].

Read: a printed paper, the seventh of its kind. Members found it variously impious, actionable & ill-printed.

Resolved: to refer upward, the Department having greater powers at their disposal than this committee.

~ [[thackaberry|C. Thackaberry]]`
	},
	{
		id: 'garrick-file',
		annotators: ['pell'],
		title: 'Standing file: the house of Garrick',
		shelf: 'Standing files',
		form: 'typed',
		face: 'machine-9',
		wear: ['pinned'],
		source: { type: 'index', terms: ['garrick', 'canon sump', 'looking-glass', 'the looking-glass'], gate: 's4', box: 4 },
		heads: ['s5'],
		likenesses: ['lk-g', 'lk-g2'],
		particulars: "Typewritten. The o is filled. Pinned to it: an engraving cut from a society sheet, the [[looking-glass|Ossmary Looking-Glass]], titled \"Citizen G__k's Thursday\". Annotated in red pencil.",
		body: `# Standing File: The House of Citizen Euphemia Garrick, [[canon-sump|Canon Sump]]

3 Tallow, RY 31

Minute by [[hask|Mr Hask]].

I am satisfied that this address is the locus of the "[[unlit-lamp|Lamp]]" affair. [[garrick|Euphemia Garrick]], formerly [[garrick-thorne|Garrick-Thorne]], [[salon|keeper of a salon]], receives on Thursdays the whole [[old-court|unburied Court]]: pensioners, miniaturists, two bishops' widows and a man who claims to have held the late King's umbrella. They drink to "absent friends", which, though the least of their crimes, almost certainly falls afoul of the [[treason-act|Treason Against the People Act (Clarifying Annexe)]] {{+[^1]}}.

Among her habitual guests is [[d-dean-quillet|a Dean of the Quillet]], stout and white-bearded. It is said he comes "for the cards". {{+[^2]}}

It is obvious that any paper which attacks the [[emergency-authority|Authority]] must come from those who lost their privileges due to the formation of [[republic|the Republic]]. The most pressing matter, now, is the question of finding the press. I have looked in the cellar of [[garricks|Garrick's house]]. {{+[^3]}} It has wine in it.

The engraving attached shows the hostess, and beside her a learned gentleman of the Quillet.

! [^1] specifically the provisions regarding "treason by toast"

! [^2] contradictory accounts have been ascertained about which card game is played

! [^3] wine cellar only

~@1 [[d-op|O.P.]]`
	},
	{
		id: 'lodge-book',
		title: 'Quillet lodge book, 14 Tallow',
		shelf: 'Day books',
		form: 'hand',
		face: 'block',
		stock: 'ledger',
		medium: 'pencil-hard',
		source: { type: 'index', terms: ['quode', 'lodge', 'lodge book', 'the lodge', 'the quillet', 'quillet'], gate: 's3', box: 3 },
		heads: ['s4', 's5', 's6'],
		particulars: 'Handwritten throughout in block capitals, hard black pencil. The sevens are hooked. "GENT." is written for gentleman.',
		body: `# LODGE BOOK. KEPT BY [[quode|S. QUODE]], [[porter|PORTER]]
## THE QUILLET

## 14 TALLOW

[[thackaberry|PROF. THACKABERRY]] OUT 16.00 IN A CARRIAGE. NOT IN BY LOCKING.

[[tolladay|PROF. TOLLADAY]] IN ALL DAY. SENT FOR COAL TWICE.

[[ambrose|DR AMBROSE]] IN FROM 09.10. OUT 19.20 ON FOOT. IN 21.25.

[[vetch|MR VETCH]] OUT 12.00, IN 12.07, HAVING FORGOT HIS HAT.

GATE OF [[quillet|THE QUILLET]] LOCKED 22.00. ALL GENT. AND LADIES ACCOUNTED SAVE [[d-dean|THE DEAN]].`
	},
	{
		id: 'payments',
		title: "Informants' payments (extract)",
		shelf: 'Registers and lists',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['linnet', 'informants', 'payments'] },
		heads: ['s5'],
		particulars: 'Typed without flaw. Names are never entered in this book.',
		body: `# Informants' Payments, Tallow quarter (extract)
## [[department|Department of Continuance]]

[[linnet|LINNET]]. Four shillings monthly. Reports on the [[faculty-of-law|Faculty of Law]]. Paid by hand at [[lodge|the Lodge]] of [[quillet|the Quillet]], LINNET having no other place where a packet may safely be left.

[[magpie|MAGPIE]]. Two shillings and a hot meal. Reports on the [[bleed-bridge|Bleed Bridge]] stalls. Blind in the afternoons.

[[corncrake|CORNCRAKE]]. Paid in coal. Reports on [[retorts|the Retorts]]. Not to be confused with any person of a similar name. This has happened.`
	},
	{
		id: 'linnet-report',
		title: 'Report of LINNET, with a photograph',
		shelf: 'Standing files',
		form: 'hand',
		face: 'block',
		medium: 'pencil-hard',
		wear: ['pinned'],
		source: { type: 'index', terms: ['linnet'] },
		heads: ['s5', 's6'],
		likenesses: ['lk-p1', 'lk-p2', 'lk-p3', 'lk-p4'],
		particulars: 'Handwritten throughout in block capitals, hard black pencil. The sevens are hooked. "GENT." is written for gentleman. Pinned to it: a group photograph, mounted on card.',
		body: `# REPORT OF [[linnet|LINNET]]. 12 TALLOW

[[d-lady-lecturer|THE LADY LECTURER WITH THE WHITE LOCK]] IN HER HAIR KEEPS HER LAMP LATE AND BURNS PAPER IN THE GRATE AFTER. SHE HAS HAD NO VISITORS SINCE YEAR 24 WHEN [[d-young-gent|THE YOUNG GENT. SHE WAS TO MARRY]] WAS TAKEN.

[[d-dean|THE DEAN]] DINES OUT THURSDAYS AT [[canon-sump|CANON SUMP]] AND COMES HOME AT 17 MINUTES TO MIDNIGHT, SINGING SOMETHING WITH A KING IN IT.

I SEND THE GROUP TAKEN AT THE LAW SUPPER OF YEAR 23 THAT YOU MAY KNOW THEIR FACES. I AM BEHIND WITH THE TRAY.

WRITTEN ON THE BACK IN THE DEAN'S HAND: "STANDING, L. TO R.: [[d-ct|C.T.]], [[d-ha|H.A.]], [[d-jv|J.V.]] HIS LAST SUPPER WITH US, POOR FELLOW."

I HAVE HAD THE 4S. FOR MUST BUT NOT FOR TALLOW.`
	},
	{
		id: 'varley-removal',
		title: 'Notice of removal: J. Varley',
		shelf: 'Standing files',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['varley', 'removals'] },
		heads: ['s5', 's6'],
		particulars: 'Typed without flaw.',
		body: `# Notice of Removal. Year 24

[[varley|VARLEY, J.]], [[lect-civil|Lecturer in Civil Law]], [[quillet|the Quillet]]. Dark; curled hair; moustached.

Removed from his post on 3 Rime, RY 24, on information received, for teaching the [[constitution|Constitution of Year One]] in a manner intended to undermine the legitimacy of the [[emergency-authority|Emergency Authority]].

Assigned to the [[labour-battalion|Seventh Labour Battalion]], front works.

Died RY 25.`
	},
	{
		id: 'denunciation',
		title: 'Information received, Year 24',
		shelf: 'Standing files',
		form: 'typed',
		face: 'machine-14',
		stock: 'flimsy',
		source: { type: 'index', terms: ['varley', 'information received'], gate: 's4' },
		heads: ['s5'],
		particulars: "Typewritten on a Department-pattern machine. The a strikes high; the w prints faint. Paper: Department copy-flimsy. Unsigned.",
		body: `# To the [[department|Department of Continuance]]

28 Kindling, RY 24

It is submitted that [[varley|Mr J. Varley]], a lecturer in the [[faculty-of-law|Faculty of Law]], has on several occasions read aloud to his class the [[constitution|Constitution of Year One]] without the approved commentary, and has said that a law which is not repealed is a law.

The writer has no connexion with Mr Varley and makes this known from duty alone. The writer was shewn the lecture notes by one who was present, and who will not always be willing to say so.

It is submitted that the matter wants looking into.`
	},
	{
		id: 'machine-register',
		title: 'Register of Writing Machines',
		shelf: 'Writing machines',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['machine', 'machines', 'writing machines', 'writing machine', 'typewriter', 'register of writing machines'] },
		heads: ['s5'],
		particulars: 'Typed without flaw.',
		body: `# Register of Writing Machines
## [[department|Department of Continuance]]

Each machine is known by its faults, so that no document of this Department need ever be anonymous to the Department.

On charge: [[machine-3|No. 3]], [[machine-9|No. 9]], [[machine-11|No. 11]], [[machine-14|No. 14]], [[machine-17|No. 17]].

The faults of each are entered on its service sheet, which the mender keeps. The holder of each is entered on its issue card, which [[registry|the Registry]] keeps. Neither says what the other knows.

The mender was in service in a Court household before Year One, and writes of every officer as he was taught to there.

Ask for either by the number of the machine.`
	},
	{
		id: 'names-register',
		annotators: ['hask'],
		title: "Nomenclatorial Register: Sault (entry 4417)",
		shelf: 'Nomenclatorial Register',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['sault', '4417', 'entry 4417', 'ambrose-sault'], gate: 's5' },
		heads: ['s6'],
		particulars: 'A Registry copy, typed without flaw. The last entry is not typed: purple copying-pencil, in a hand that slopes backward.',
		body: `# Nomenclatorial Register: Entry 4417
## House of [[ambrose-sault|AMBROSE-SAULT]]

Quarter: [[canon-sump|Canon Sump]]

First Entered: RY 1

Standardised: RY 6, under the [[names-act|Edict of Nomenclatorial Parity]], to SAULT

Head Sworn: yes

Persons Entered: 4

Struck Off: none

### Of the House at Standardisation

The father, since dead.
The mother, since dead.
One daughter: [[g-hesper|Hesper]], aged twelve.
One {child}: [[g-clerk|{given}]], in arms.

### Later Entries

RY 19. The daughter Hesper takes by deed the part AMBROSE, "being my mother's and nobody's Court". Permitted.

! RY 31. Seen. [[d-h|H.]]`
	},
	{
		id: 'bridge-book',
		title: 'Bridge Watch day book',
		shelf: 'Day books',
		form: 'hand',
		face: 'fist',
		stock: 'watch-blue',
		medium: 'pencil-soft',
		source: { type: 'index', terms: ['bleed bridge', 'bridge watch', 'loake', 'lanyard'], gate: 's2', box: 2 },
		heads: ['s3', 's4'],
		particulars: "Handwritten in pencil, a heavy fist. Paper: Watch issue, blue-lined. Dated by the old reckoning.",
		body: `# Day book, [[bleed-bridge|Bleed Bridge]]
## [[bridge-watch|Bridge Watch]]

## Sunday 16th October, 1899

6 o'clock. Lamps lit. [[loakes-stall|Loake's stall]] kept by his nephew, [[loake|Loake]] being with the Department.

7 o'clock. [[d-girl|A red-haired girl with a handcart]], covered, crossing to [[liberty|the Liberty]]. Hymn sheets for [[st-vanes|St Vane's]], she said, and turned back the cloth to show them. Passed. At the same hour [[d-clerkly|a clerkly party in a Department greatcoat]] at Loake's stall, buying almanac sheets. The nephew says a regular.

8 o'clock. Fog off [[lye|the Lye]]. [[gas-augur|Gas-augurs]] going home as per usual.

9 o'clock. Nothing.

## Monday 17th October

7 in the morning. [[d-satchel|A young woman with a satchel]], crossing to [[schools|the Schools]] side. Dark, curled hair. Passed.`
	},
	{
		id: 'slate',
		title: 'Slate of the Ram and Retort',
		shelf: 'Day books',
		form: 'hand',
		face: 'blunt',
		source: { type: 'index', terms: ['ram and retort', 'the ram and retort', 'ram & retort', 'the ram'] },
		heads: ['s4'],
		particulars: "Handwritten in ink, a rough hand. Dated by the old reckoning.",
		body: `# The slate, copied fair for the Department at its request and under protest
## [[ram-retort|The Ram and Retort]], [[tallow-stairs|Tallow Stairs]]

## Sunday 16th October

[[gribble|Gribble]] A. Porter, a quarter to 8. Porter, 20 past. Gin, a quarter to 9. Settled a quarter past 9. Sat in the window, from where he says he can see the yard. He cannot see the yard.

[[crake|Crake]] J. Porter, 20 to 9. Porter, 10 past. Settled half past 9.

A [[gas-augur|gas-augur]], name not given. Offered to pay in prophecy. Refused.`
	},
	// The Department's own people, and those who answer to it. None of these bears on a section of the Finding.
	{
		id: 'staff-hask',
		annotators: ['pell'],
		title: 'Establishment book: Hask',
		shelf: 'The establishment',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['hask', 'examiner', 'examiners', 'establishment', 'establishment book'] },
		heads: [],
		particulars: 'A Registry copy, typed without flaw. Annotated in pencil.',
		body: `# Establishment book
## [[department|Department of Continuance]]

[[hask|HASK, B.]]. Entered RY 11, [[watcher|watcher]]. [[examiner|Examiner]], RY 26.

Conduct: {redacted}

Leave taken: none.

Illness: none.

Address: none on file {{+Is believed to lodge somewhere.}}

! Has held in turn that the bread queues of Year 27 were got up by [[old-court|the old Court]]; that the gas failures of Year 29 were; and, in a minute since withdrawn, that the fog is. [[d-op|O.P.]]`
	},
	{
		id: 'staff-pell',
		annotators: ['pell'],
		title: 'Establishment book: Pell',
		shelf: 'The establishment',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['pell', 'registrar', 'establishment', 'establishment book'] },
		heads: [],
		particulars: 'A Registry copy, typed without flaw. Annotated in pencil.',
		body: `# Establishment book
## [[department|Department of Continuance]]

[[pell|PELL, O.]]. [[registrar|Registrar]]. Entered: {redacted}

Conduct: {redacted}

Leave taken: {redacted}

Illness: {redacted}

Address: {redacted}

! Further details available at the discretion of the Registrar. [[d-op|O.P.]]`
	},
	{
		id: 'staff-sault',
		annotators: ['department-files'],
		title: 'Establishment book: Sault',
		shelf: 'The establishment',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['sault', 'examining clerk', 'examining clerks', 'establishment', 'establishment book'] },
		heads: [],
		particulars: 'A Registry copy, typed without flaw. Annotated in pencil.',
		body: `# Establishment book
## [[department|Department of Continuance]]

[[sault|SAULT, {given}]]. Entered RY 23, [[copyist|Copyist]]. [[examining-clerk|Examining Clerk]], RY 29.

Next of kin: none declared.

Address: not on file

Conduct: {redacted}

Leave taken: none.

Illness: none.

Opinions: none on file.

! RY 30: Spells in the old way`
	},
	{
		id: 'staff-tibbs',
		annotators: ['department-files'],
		title: 'Stove coal: enquiry',
		shelf: 'The establishment',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['tibbs', 'senior clerk', 'coal', 'stove coal', 'scuttle', 'coal scuttle'] },
		heads: [],
		particulars: 'Typed without flaw. Annotated in pencil.',
		body: `# Stove coal. Enquiry, Tallow quarter
## [[department|Department of Continuance]]

Allowance to the clerks' room: one scuttle a day from 1 Smoke to 30 Rime. {{+Note that inclement weather does not imply coal allocation prior to 1 Smoke}}

### Requisitions Out of Season, by Party{{+[^1]}}

**Mr [[tibbs|D. Tibbs]], [[senior-clerk|Senior Clerk]]**: 9/0

**Mr [[gribble|A. Gribble]], [[watcher|Watcher]]**: 3/0

**Mr [[hask|B. Hask]], [[examiner|Examiner]]**: 2/0

**[[registry|The Registry]]**: 1/1

### Observations

The scuttle of the clerks' room has been found full on four mornings when no coal was issued. Mr Tibbs states that it is the same coal each morning and that he is careful with it.

One scuttle weekly is drawn out of season upon the vote for information and is not entered above. It is left at [[st-brannoc|St Brannoc by the Retorts]], a former ringer of that church having kept the key of the ringing-chamber.

Resolved: that the scuttle be looked into.

! [^1] requisitions made/requisitions granted`
	},
	{
		id: 'watchers-roll',
		title: 'Roll of watchers (extract)',
		shelf: 'The establishment',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['gribble', 'scrape', 'watchers', 'watcher', 'roll of watchers'] },
		heads: [],
		particulars: 'Typed without flaw.',
		body: `# Roll of watchers (extract)
## [[department|Department of Continuance]]

[[gribble|GRIBBLE, Amos]]. [[watcher|Watcher]] since Year 17.

Writes a poor hand. Draws fairly.

Complaints entered: forty.

As to weather: thirty-one.

[[scrape|SCRAPE, Ottoline]]. Watcher since Year 22.

Formerly a ringer at [[st-brannoc|St Brannoc by the Retorts]].

Complaints entered: one, as to pigeons. Withdrawn.`
	},
	{
		id: 'watch-conduct',
		annotators: ['registry-stationery'],
		title: 'Bridge Watch conduct sheet: Lanyard',
		shelf: 'The establishment',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['lanyard', 'constable', 'constables', 'conduct sheet'] },
		heads: [],
		particulars: "A Registry copy, typed without flaw, of the Watch's own sheet. Annotated in ink.",
		body: `# Conduct sheet
## [[bridge-watch|Bridge Watch]]

[[lanyard|LANYARD, Hob]]. [[constable|Constable of the Bridge Watch]] since Year 9.

Beat: [[bleed-bridge|Bleed Bridge]], both footways.

### Service Record

Fined one shilling in each of Years 28, 29 and 30 for dating his reports by the old reckoning. {{+pays each time, continues to date as before}}

Has pulled eleven persons out of [[lye|the Lye]]. Asked nothing for it. Was given a certificate, dated by the Republican calendar {{+allegedly stored in his loft}}

### Injunctions & Recommendations

Is encouraged to improve his illustrative skills in order that his likenesses of persons are more consistently recognisable.`
	},
	{
		id: 'circulation',
		annotators: ['department-files'],
		title: 'Quarterly return: circulation',
		shelf: 'The establishment',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['bellwether', 'under-secretary', 'under secretary', 'quarterly return'] },
		heads: [],
		particulars: 'Typed without flaw. Annotated in pencil.',
		body: `# Quarterly return. Circulation
## [[department|Department of Continuance]]

One copy, sealed, to [[bellwether|Mr Bellwether]], [[under-secretary|Under-Secretary]] and current member of the [[committee-of-letters|Committee of Letters]].

Returned each quarter since Year 27, marked "Seen".[^1]

! Mr Bellwether has twice asked in writing what the Department is for.

[^1] The last four came back with the seal unbroken.`
	},
	// Laws, instruments and other things the papers speak of. None of these bears on a section of the Finding.
	{
		id: 'card-constitution',
		annotators: ['registry-pencil'],
		title: "Constitution of the New Era",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['constitution', 'constitution of year one', 'constitution of the new era', 'new era', 'year one', 'republic'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[constitution|CONSTITUTION OF THE NEW ERA]] {{+RY 1}}

## Articles

Originally Drafted: 77

Repealed: none

Suspended: none

Currently In Force: {{77=>}} {{+~79}} {{+83}}

## Copies

Held: 1 {{+strongroom}}

Manner of Access: It may be consulted on-premises {{+chaperoned}} upon submission of a Requisition Slip signed by the [[registrar|Registrar]]

Restricted Uses: copying, reading aloud

### Log of Access

Requisitions Approved: 9 {{+last approval dated RY 24}}

! Printed copies recalled upon accession of the [[emergency-authority|Emergency Authority]]

! 8,214 returned of 9,000 known print copies

! official commentary in sporadic circulation, latest 300-page edition recalled RY 30`
	},
	{
		id: 'card-instrument',
		annotators: ['registry-pencil'],
		title: "Emergency Instrument",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['emergency instrument', 'instrument', 'emergency'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[emergency-instrument|EMERGENCY INSTRUMENT]]

The instrument by which the [[emergency-authority|Emergency Authority]] holds its powers while the war lasts.

Canonical Form: manuscript, on vellum

Held by: the [[emergency-council|Emergency Council]]. This Department holds the cover. {{+sent down for filing in error, as yet unnoticed}}

Copies: none.

Clauses: unspecified

Term: unspecified

! Persons permitted to read it: seven`
	},
	{
		id: 'card-authority',
		annotators: ['registry-pencil'],
		title: "Emergency Authority",
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['emergency authority', 'authority', 'emergency council', 'council', 'emergency'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[emergency-authority|EMERGENCY AUTHORITY]]

Constituted Under: [[emergency-instrument|Emergency Instrument]]

Acts Through: [[emergency-council|Emergency Council]]

Members: 7 {{+names not registered}}

Correspondence Address: none {{+papers for the Authority to be left with the Under-Secretary}}

See also: [[prayer|Prayer for the Emergency Authority]]`
	},
	{
		id: 'names-act-summary',
		annotators: ['registry-pencil'],
		title: "Edict of Nomenclatorial Parity, RY 4",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['edict of nomenclatorial parity', 'edict of nomenclatorial parity of year four', 'nomenclatorial parity', 'edict', 'standardisation', 'standardised', 'standardised names'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# [[names-act|EDICT OF NOMENCLATORIAL PARITY]], RY 4

## ON ENSURING EQUALITY THROUGH STANDARDISED IDENTIFICATION

A name of two parts joined to be held a name of [[old-court|the late Court]].

Every house bearing such a name to be standardised to one part, and the standardisation to be entered in the [[names-register|Nomenclatorial Register]].

The part retained to be chosen by the head of the house within thirty days of notice, whether or not received.

In default of choice, the registering officer to choose. {{+generally chooses the shorter}}

A member of the house of full age to be permitted, within the same thirty days, to elect the other part, and to be entered as a house of their own.

## ON THE RESUMPTION OF A PART PREVIOUSLY DISCARDED

A person of a standardised house to be permitted, by deed, to take the other part in place of the first, on showing that it was at no time borne at Court. {{+dangerous, because it invites obvious questions}}

A part so taken to pass to the children of that person and to no other member of the house.

## ON ADHERENCE TO STANDARDISED NAMING CONVENTIONS

For the use of a struck part upon any paper: five shillings, and the paper.

For the engraving, painting, embroidering or otherwise affixing of a struck part upon any object: the object.

For the use of a struck part in speech: no penalty under this Edict. {{+officially}}

! Old names standardised to date: 63
! New names resulting: 97
! Outstanding standardisations: 81`
	},
	{
		id: 'card-oath',
		annotators: ['registry-pencil'],
		title: "Oath to the Republic, RY 1",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['oath', 'oath to the republic', 'republic'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# [[oath|OATH TO THE REPUBLIC]], RY 1

## ON THE FORM OF THE OATH

"I hold to this Republic and to no other entity. I foreswear the shackles of counter-revolutionary thought{{+undefined}}, inequality of status{{+loosely defined}} and false veneration of outdated concepts.{{+defined however it needed}}"

The Oath to be taken standing, bareheaded and aloud, before two witnesses who have themselves taken it.

## ON THOSE REQUIRED TO SWEAR {{+everyone}}

Every person holding a public post.

Every person holding a licence to trade.

Every person holding a pulpit.

Every person in the employ of any of these, where that person handles paper, money or keys.

### ON REFUSAL

A person declining, deferring or qualifying the Oath to be removed from post, trade or pulpit, without pension.

A person so removed not to be employed {{+at all}} by any person who has sworn. {{+exclusions observed for the printing trade, there being too few compositors}}

! Declined despite official action: 210,235. Files available via requisition.
! Tally of repeated oath-takers should be undertaken forthwith, ostentation being grounds for suspicion.`
	},
	{
		id: 'card-medal',
		annotators: ['registry-pencil'],
		title: "Barricade Medal",
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['barricade medal', 'barricade', 'medal'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[barricade-medal|BARRICADE MEDAL]] {{+RY 1}}

## Issue

Struck For: persons present at the [[bleed-bridge|Bleed Bridge]] barricade

Metal: bronze {{+from the fittings of the late King's carriage}}

Number Struck: 340

## Inscription

On the Rim: given name, place, year {{+no surname was asked on the barricade}}

Roll of Recipients: none kept

Proof of Entitlement: possession

## Present Whereabouts

Surrendered: 12

In Pawn: 90 {{+by the pawnbrokers' returns}}

Worn on Founders' Days: not counted {{+fewer each year}}`
	},
	{
		id: 'form-of-prayer',
		annotators: ['registry-pencil'],
		title: "A Form of Prayer for the Emergency Authority",
		shelf: 'Laws and instruments',
		form: 'print',
		face: 'fount-plain',
		source: { type: 'index', terms: ['prayer', 'prayer for the emergency authority', 'form of prayer', 'bishop', 'church', 'evensong'] },
		heads: [],
		particulars: "Printed, one leaf. Annotated in pencil.",
		body: `# A Form of [[prayer|Prayer for the Emergency Authority]]

## [[diocese|Diocese of Ossmary]].

**To be said at evensong in all churches and chapels of the Diocese, after the third collect**

That it may please thee to keep the Authority in its watch; to confound those who would blur its focus; and to grant it term according to thy will, who alone knowest the end of all things.

By order of the [[bishop|Bishop]].

! annual tally required of compliant places of worship (to retain tax exemptions)`
	},
	{
		id: 'card-proclamation',
		annotators: ['registry-pencil'],
		title: "Last Royal Proclamation",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['royal proclamation', 'proclamation', 'proclamations'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[royal-proclamation|ROYAL PROCLAMATION]] {{+the last}}

Issued: the week before [[bleed-bridge|Bleed Bridge]]

Printed At: [[kings-printing-office|the late King's Printing Office]]

Matter: not entered {{+overtaken by events}}

## Copies

Printed: 2,000

Posted: 300 {{+approximate; the bill-stickers went home}}

Recalled: 1,960

Unaccounted For: 40

## Forme

Sought: RY 1

Found: no {{+not on the stone}}

Restricted Uses: none {{+framing is noted}}`
	},
	{
		id: 'card-lamp',
		annotators: ['registry-pencil'],
		title: "Unlit Lamp",
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['unlit lamp', 'lamp'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[unlit-lamp|UNLIT LAMP, THE]]

Description: printed paper, one sheet, distributed without charge

Imprint: none

Signed: [[wick|WICK]]

## Numbers

Held: #7 {{+with the Lamp file, at present out to a clerk}}

Not Held: #1, #2, #3, #4, #5, #6

Reported: #3, #5

Referred By: [[committee-of-letters|Committee of Letters]] {{+has declined to see the earlier numbers}}

! #3 reported by a constable of [[the-watch|the Watch]]; admitted to reading it twice

! #5 reported by a ratepayer; wished to know when #6 was due`
	},
	{
		id: 'card-battalion',
		annotators: ['registry-pencil'],
		title: "Seventh Labour Battalion",
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['labour battalion', 'seventh labour battalion', 'battalion', 'labour battalions'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[labour-battalion|SEVENTH LABOUR BATTALION]]

Station: front works

Raised From: persons removed from their posts

Returns Made By: [[war-office|War Office]]

Strength: not returned {{+nor asked for twice}}

Correspondence Address: War Office {{+letters to; none observed from}}

Discharges on File: none

Deaths on File: entered singly {{+on each person's notice of removal}}`
	},
	{
		id: 'augurs',
		annotators: ['registry-pencil'],
		title: "Standing instruction: gas-augurs",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['gas augur', 'gas augurs', 'augur', 'augurs', 'augury', 'retorts', 'prophecy'] },
		heads: [],
		particulars: "Typed without flaw.",
		body: `# Standing Instruction as to [[gas-augur|Gas-Augurs]]
## [[department|Department of Continuance]]

At all times, to (i) read the flame at [[retorts|the Retorts]] and (ii) be present wherever there is a mantle.

For no reason to be required to display a licence, inspection of such being restricted to {redacted}.

On ascertainment of a prophecy, to (i) make a dated written verbatim copy and (ii) file said copy, ensuring that (iii) said copy is never quoted in other formats including, but not limited to, (a) Findings, (b) Index Cards, (c) {redacted}.

At each first Founders' Day, files to be compared with events {{+RY 30: prophecies filed, 212. Borne out, 9. Borne out misleadingly, 40. Contradicted, 4. Contradicted catastrophically, 1.}}

### Regarding Prophecies Concerning the [[emergency-authority|Emergency Authority]]

In the event that an augur foretells the fall of the Authority, said augur to be taken up.

In the event that an augur foretells its continuance, said augur is to be thanked and their name kept on file.

### Exclusions & Caveats

Reading by coal fire, candle or tallow lamp is not augury within this instruction and is not to be filed.

No augur is to be paid by this Department in money.

No officer is to accept payment from an augur in kind.

An officer who lodges in the same house as an augur is to say so.`
	},
	{
		id: 'card-court',
		annotators: ['registry-pencil'],
		title: "Pensioners of the Old Court",
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['old court', 'court pensioners', 'pensioners', 'late court'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# Registry Card: [[old-court|OLD COURT]], PENSIONERS OF

Eligibility: held place under the late King; took the [[oath|Oath]]

Pensioned: RY 1, at half

Living: 61

Resident at [[canon-sump|Canon Sump]]: 58 {{+kept in one quarter, to be counted}}

Payment: quarterly, in person {{+home visits for infirm}}{{+department summons for recalcitrants}}

Names: standardised under the [[names-act|Edict of Nomenclatorial Parity]] {{+both halves in use at table}}`
	},
	{
		id: 'standing-orders',
		title: "Standing Orders of the Registry (extract)",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['registry', 'standing orders', 'standing order', 'department', 'department of continuance', 'continuance'] },
		heads: [],
		particulars: "Typed without flaw.",
		body: `# Standing Orders of [[registry|the Registry]] (extract)
## [[department|Department of Continuance]]

1. Other evidence notwithstanding, a Registry-filed record acts as official recognition regarding the veracity of a "fact". [^1]

2. All conclusions and/or assertions must be signed off by the [[registrar|Registrar]] prior to basing any action upon them.

2a. In the event that the Registrar is unable to sign off conclusions and/or assertions (pursuant to clause 2), remuneration for time lost will be sourced at twice the Registrar's hourly rate from the pay of the clerk that requested said sign off.

3. Removal of Registry-filed items from Department premises is a category two infraction.

4. Each withdrawal and/or requisition from the Registry is to be logged as a record in the Registry. [^2]

5. Time spent by the Registry in the service of a clerk is chargeable to the clerk at the rate set out in clause 2a.

5a. Definitions of "in the service of a clerk" are within the sole discretion of the Registrar.

6. An officer engaged upon a matter is deemed to have read every record of the Registry that bears upon it, whether or not the record has been requisitioned. [^3]

*Clauses 7, 7a, 7b & 8 omitted; summaries may be requisitioned at the discretion of the Registrar*

9. Founders' Days are non-working days. Officers of the Registry are to attend on them and to take a day's rest in lieu, on a date to be agreed post-hoc.

10. Correspondence addressed to the Registry is to be answered at the time and in the manner of the Registry's choosing.

10a. A reminder is correspondence.

*Clauses 11, 11a, 11b, 11c, 11d & 11e omitted; summaries may be requisitioned at the discretion of the Registrar*

12. Infractions of these Orders are graded from one to five.

12a. A category one infraction is not officially recorded and may be dealt with by discussion.

12b. A category two infraction is penalised by the forfeiture of one day's remuneration and by an entry in the officer's file. [^4]

12bi. Remuneration forfeited pursuant to these Orders is to be paid into the funds of the Registry, to be applied to the cost of administering forfeitures.

12c. An infraction of category three is penalised as the Registrar directs and/or as the Registry determines.

*Clauses 12d, 12e & 13 omitted; summaries may be requisitioned at the discretion of the Registrar*

14. These Orders take effect on the date of their issue and are to be treated as having been in force since the first infraction committed under them.

[^1] Where a "fact" not contained within the Registry is asserted by documentation, said documentation is to be investigated by the [[supplementary-registration|Sub-Department of Supplementary Registration]].

[^2] This clause includes (but is not limited to) withdrawals and requisitions of records generated under this clause.

[^3] Save the Registrar, who is deemed to have read every record and is not liable for any of them.

[^4] An infraction that cannot be graded is a category two infraction.`
	},
	// Cards for the things a slip can name that no other paper is filed under, so that every slip that is not a mystery has something to find. None of these bears on a section of the Finding, and none names a person.
	{
		id: 'card-sub-registration',
		annotators: ['registry-pencil'],
		title: 'Sub-Department of Supplementary Registration',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['sub-department of supplementary registration', 'sub-department', 'supplementary registration'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[supplementary-registration|SUB-DEPARTMENT OF SUPPLEMENTARY REGISTRATION]] {{+RY 20}}

## Duty

Attached To: [[department|Department of Continuance]]

Investigates: documentation asserting a fact the [[registry|Registry]] does not hold

Outcome: the fact is entered in the Registry {{+to be reviewed}}

## Establishment

Officers: 1 {{+on loan from the Registry}}

Premises: none {{+uses the Registry's}}

## Business

Referred: 212

Entered: 4 {{+all four asserted by the Registry}}`
	},
	{
		id: 'card-quillet-posts',
		annotators: ['registry-pencil'],
		title: 'Quillet: posts',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['posts of the quillet', 'professor of canon law', 'lecturer in civil law', 'lecturer in jurisprudence', 'reader in conveyances', 'student of law', 'student of natural philosophy'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[quillet|QUILLET]], POSTS OF

## Teaching

[[canon-law-prof|Professor of Canon Law]]: 1 chair

[[lect-civil|Lecturer in Civil Law]]: 1 place

[[lect-juris|Lecturer in Jurisprudence]]: 1 place

[[reader-conveyances|Reader in Conveyances]]: 1 place {{+unpaid in the long vacation}}

Oath Required: all teaching posts

## Study

[[student-law|Student of Law]]: matriculated by the [[faculty-of-law|Faculty of Law]]

[[student-natphil|Student of Natural Philosophy]]: matriculated by the [[university|University]] {{+a third on scholarship}}

Called to the Colours: from the class of Year 27 {{+fewer return than are called}}`
	},
	{
		id: 'card-press-trades',
		annotators: ['registry-pencil'],
		title: 'Press trades',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['press trades', 'master printer', 'press-hand', 'pressman', 'compositor', 'reader for the press', 'proof-reader'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: PRESS TRADES

## Licence

Issued By: [[licensing-office|Licensing Office]]

Held By: the [[master-printer|master printer]] {{+one press to a licence}}

Matter Licensed: sacred; handbills; bills of mortality; other {{+nobody holds a licence for other}}

## Hands

Licensed: none

[[press-hand|Press-Hand]]: assists at the press

[[pressman|Pressman]]: works the press

[[compositor|Compositor]]: sets the type

[[proof-reader|Reader for the Press]]: reads the proofs

## Oath

Required Of: the master and every hand who handles copy`
	},
	{
		id: 'card-sacral-standards',
		annotators: ['registry-pencil'],
		title: 'Office of Sacral Standards',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['sacral standards', 'office of sacral standards', 'sacred matter'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[sacral-standards|OFFICE OF SACRAL STANDARDS]]

## Constitution

Established: RY 22

Answers To: [[emergency-authority|Emergency Authority]]

Officers: assessors {{+2}}

## Approval

Required For: sacred matter, before issue

Matter Assessed: hymns; prayers; sermons; orders of service

Exempt: matter issued by order of the [[bishop|Bishop]]

Given: in print, below the imprint {{+fee by the hundred}}

Standards Applied: not published {{+not written down}}

Refused In RY 30: 3 {{+all 3 approved on resubmission}}

## Distinct From

[[licensing-office|Licensing Office]]: licenses the printer`
	},
	{
		id: 'card-sign-of-the-plough',
		annotators: ['registry-pencil'],
		title: 'Sign of the Plough',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['sign of the plough', 'plough'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[sign-of-the-plough|SIGN OF THE PLOUGH]]

## Trade

Trade: almanac-maker

Matter Issued: concordances; almanac sheets

Price: one farthing the sheet

## Licence

Issued By: [[licensing-office|Licensing Office]]

Matter Licensed: handbills {{+an almanac is a handbill}}

Master: entered in the licence {{+not copied here}}

## Compliance

Calendars Set: Republican; old, beside it

Required By: [[measures-act|Measures and Days (Rationalisation) Act]]

Formes Surrendered: 1 {{+RY 9}}`
	},
	{
		id: 'card-consistory',
		annotators: ['registry-pencil'],
		title: 'Consistory of Ossmary',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['consistory', 'consistory of ossmary'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[consistory|CONSISTORY OF OSSMARY]]

## Constitution

Court Of: the [[bishop|Bishop]]

Members: 3

## Business

Matters Heard: faculties; briefs; banns; notices; discipline of clergy

Matter Allowed: whatever was set up at a church door

## Standing

Sittings Suspended: RY 2 {{+not resumed}}

Discipline Of Clergy: to the [[bishop|Bishop]], at Visitation

Approval Of Matter: to the [[sacral-standards|Office of Sacral Standards]], RY 22 {{+unassigned RY 2 to RY 22}}`
	},
	{
		id: 'card-chapter',
		annotators: ['registry-pencil'],
		title: 'Chapter of St Osmar',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['chapter', 'chapter of st osmar', 'cathedral chapter'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[chapter|CHAPTER OF ST OSMAR]]

## Constitution

Body Of: [[cathedral|Cathedral of St Osmar]]

Stalls: 12

Stalls Filled: 7 {{+no installation since RY 22}}

Offices: [[canon-precentor|Canon Precentor]]; 3 others

## Business

Matters Kept: the fabric; the choir; the muniments

Keys Held: 1 {{+of 2}}

Held Under: [[paper-injunction|Injunction Touching the Paper of the Diocese]]

## Standing

Meetings: quarterly {{+minutes requisitioned since RY 4}}

Stipend Of A Vacant Stall: to [[republic|the Republic]]`
	},
	{
		id: 'card-booksellers',
		annotators: ['registry-pencil'],
		title: 'Booksellers',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['bookseller', 'booksellers'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[bookseller|BOOKSELLERS]]

## Licence

Issued By: [[licensing-office|Licensing Office]]

Kinds: shop; stall

## Stalls

Licensed: 41

In [[quillet|the Quillet]]: 13

In [[tallowdrip|Tallowdrip]]: 12

In [[canon-sump|Canon Sump]]: 4

In [[liberty|St Vane's Liberty]]: 4

In [[scrivel-hook|Scrivel Hook]]: 2

In [[retorts|the Retorts]]: 1

On [[bleed-bridge|Bleed Bridge]]: {{9=>}} {{+~13}} {{+~27}} {{+5}}`
	},
	{
		id: 'card-salons',
		annotators: ['registry-pencil'],
		title: 'Salons',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['salon', 'salons', 'keeper of a salon'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[salon|SALON]], KEEPERS OF

## Licence

Required: none {{+one currently proposed}}

## Custom

Receives: by invitation, on a fixed day

Kept Chiefly By: persons of the [[old-court|old Court]]`
	},
	{
		id: 'card-copyist',
		annotators: ['registry-pencil'],
		title: 'Copyist',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['copyist', 'copyists'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[copyist|COPYIST]]

## Grade

Employed In: the copyists' room, [[department|Department of Continuance]]

Duties: copies for the file

Entry By: examination

Promoted To: [[examining-clerk|Examining Clerk]] {{+in practice, after six years}}`
	},
	{
		id: 'card-precentor',
		annotators: ['registry-pencil'],
		title: 'Canon Precentor',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['canon precentor', 'precentor', 'chapter', 'chapter of st osmar'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[canon-precentor|CANON PRECENTOR]]

## Office

Of: [[cathedral|Cathedral of St Osmar]]

Stall In: [[chapter|Chapter of St Osmar]]

Appointed By: the [[bishop|Bishop]]

Duties: the choir; the order of service

Sits On: [[committee-of-letters|Committee of Letters]] {{+for the Church}}`
	},
	{
		id: 'card-incumbent',
		title: "Incumbent of St Vane's",
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ["incumbent of st vane's", 'incumbent of st vanes'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw.',
		body: `# Registry Card: [[incumbent|INCUMBENT OF ST VANE'S]]

## Office

Of: [[st-vanes|St Vane's]], [[liberty|St Vane's Liberty]]

Appointed By: the [[bishop|Bishop]]

Tenure: for life`
	},
	{
		id: 'card-st-audrey',
		title: 'St Audrey, Scrivel Hook',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['st audrey', 'st audrey, scrivel hook'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw.',
		body: `# Registry Card: [[st-audrey|ST AUDREY, SCRIVEL HOOK]]

## Church

Quarter: [[scrivel-hook|Scrivel Hook]]

Diocese: [[diocese|Diocese of Ossmary]]

Congregation: 260

Attended Chiefly By: officers of the ministries`
	},
	{
		id: 'card-crown-wove',
		title: 'Crown wove',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['crown wove'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw.',
		body: `# Registry Card: [[crown-wove|CROWN WOVE]]

## Paper

Kind: wove, crown size

Sold By: any stationer

Used For: correspondence; forms`
	},
	{
		id: 'card-looking-glass',
		title: 'Ossmary Looking-Glass',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['looking-glass', 'the looking-glass', 'ossmary looking-glass'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw.',
		body: `# Registry Card: [[looking-glass|OSSMARY LOOKING-GLASS]]

## Periodical

Kind: weekly; illustrated

Licensed By: [[committee-of-letters|Committee of Letters]]`
	},
	{
		id: 'card-night-porter',
		annotators: ['registry-pencil'],
		title: 'Night porter',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['night porter'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[night-porter|NIGHT PORTER]]

## Post

Of: [[chancery-row|No. 9 Chancery Row]]

Hours: 19.00 to 07.00

Duties: the side door

Reports To: the [[senior-clerk|Senior Clerk]] {{+reports nothing}}`
	},
	{
		id: 'card-housekeeper',
		annotators: ['registry-pencil'],
		title: 'Housekeeper',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['housekeeper'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[housekeeper|HOUSEKEEPER]]

## Post

Of: a lodging house or court {{+one to a house}}

Paid By: the landlord

Keeps: the night-latch book

Produced To: the [[the-watch|Watch]], on demand`
	},
	{
		id: 'card-actuary',
		annotators: ['registry-pencil'],
		title: 'Actuary',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['actuary'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[actuary|ACTUARY]]

## Post

Employed By: the ministries of [[scrivel-hook|Scrivel Hook]]

Computes: pensions; annuities; bread allowances

Tables Kept: 14 {{+the war is not tabulated}}`
	},
	{
		id: 'card-chancery-row',
		annotators: ['registry-pencil'],
		title: 'Chancery Row',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['chancery row', 'no. 9 chancery row'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[chancery-row|CHANCERY ROW]]

## Situation

Quarter: [[scrivel-hook|Scrivel Hook]]

### Notable Addresses

No. 9: [[department|Department of Continuance]]

## Entrances

Front: callers {{+by appointment}}

Side: officers {{+signed in and out}}`
	},
	{
		id: 'card-mantle-court',
		annotators: ['registry-pencil'],
		title: 'Mantle Court',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['mantle court'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[mantle-court|MANTLE COURT]]

## Situation

Quarter: [[scrivel-hook|Scrivel Hook]]

Use: lodgings for clerks of the Republic

## Keeping

Housekeeper: 1

Night-Latch: set at 22.00 {{+residents hold keys}}`
	},
	{
		id: 'card-scrivel-hook',
		annotators: ['registry-pencil'],
		title: 'Scrivel Hook',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['scrivel hook'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[scrivel-hook|SCRIVEL HOOK]]

## Quarter

Of: [[ossmary|Ossmary]]

Contains: [[chancery-row|Chancery Row]]; [[mantle-court|Mantle Court]]; the ministries

Ministries: 7 {{+8}}`
	},
	{
		id: 'card-ossmary',
		annotators: ['registry-pencil'],
		title: 'Ossmary',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['ossmary'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[ossmary|OSSMARY]]

## City

Capital Of: [[republic|the Republic]]

Standing On: [[lye|the Lye]]

Quarters: [[tallowdrip|Tallowdrip]]; [[retorts|the Retorts]]; [[canon-sump|Canon Sump]]; [[scrivel-hook|Scrivel Hook]]; [[quillet|the Quillet]]; [[liberty|St Vane's Liberty]] {{+counted by courtesy}}`
	},
	{
		id: 'card-lye',
		annotators: ['registry-pencil'],
		title: 'Lye',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['lye'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[lye|LYE]]

## River

Flows Through: [[ossmary|Ossmary]]

Crossings Named: [[bleed-bridge|Bleed Bridge]] {{+the others are numbered}}

Persons Recovered, Year 30: 31 {{+by the Watch}}`
	},
	{
		id: 'card-watch',
		annotators: ['registry-pencil'],
		title: 'Watch',
		shelf: 'Registry cards',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['watch', 'city watch'] },
		heads: [],
		particulars: 'A Registry-issue index card, typed without flaw. Annotated in pencil.',
		body: `# Registry Card: [[the-watch|WATCH]]

## Constitution

Divisions: [[bridge-watch|Bridge Watch]]; others not returned

Officers: [[constable|constables]]; serjeants

Enters [[liberty|St Vane's Liberty]]: by courtesy only

## Distinct From

[[watcher|Watchers]]: officers of this Department {{+often mistaken for it}}`
	},
	// Writing machines: for each, the mender's service sheet and the Registry's issue card.
	{
		id: 'service-3',
		title: 'Service sheet: Machine No. 3',
		shelf: 'Writing machines',
		form: 'hand',
		face: 'careful',
		source: { type: 'index', terms: ['machine no. 3', 'machine 3', 'no. 3', 'service sheet', 'service sheets', 'mender'] },
		heads: [],
		particulars: "Handwritten in ink, a careful hand. Officers are written of by given name only.",
		body: `# Writing machine [[machine-3|No. 3]]. Service sheet

Fault: none.

Year 20. New. Set down in the [[registrar|Registrar]]'s room.

Every Founders' Day since. Sent down by [[g-octavia|Miss Octavia]] to be looked over. Looked over. Found perfect. Sent up.

Year 29. She asked could a machine be made with no fault at all in it, so that nothing typed on it could be told from the work of another like it. I said that was this one. She said good.`
	},
	{
		id: 'issue-3',
		title: 'Issue card: Machine No. 3',
		shelf: 'Writing machines',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['machine no. 3', 'machine 3', 'no. 3', 'issue card', 'issue cards'] },
		heads: [],
		particulars: 'Typed without flaw.',
		body: `# Issue card, [[machine-3|No. 3]]
## [[department|Department of Continuance]]. Writing machines

Year 20. Placed new in the [[registrar|Registrar]]'s room. Not issued to any officer by name. It goes with the room.

Holder of the room since Year 20: [[pell|PELL, O.]]

Fair copies of other officers' documents are made for the file on this machine and on no other.`
	},
	{
		id: 'service-9',
		title: 'Service sheet: Machine No. 9',
		shelf: 'Writing machines',
		form: 'hand',
		face: 'careful',
		source: { type: 'index', terms: ['machine no. 9', 'machine 9', 'no. 9', 'service sheet', 'service sheets', 'mender'] },
		heads: [],
		particulars: "Handwritten in ink, a careful hand. Officers are written of by given name only.",
		body: `# Writing machine [[machine-9|No. 9]]. Service sheet

Fault: the o is filled.

Year 26. New. To [[g-barnaby|Mr Barnaby]], who struck it from the first day as though it owed him.

Year 27. The o filled with ribbon-lint and stayed so. Offered to pick it clean. He said leave it: a man should know his own letters.

Year 30. Platen worn through at the left. He types hard on names.`
	},
	{
		id: 'issue-9',
		title: 'Issue card: Machine No. 9',
		shelf: 'Writing machines',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['machine no. 9', 'machine 9', 'no. 9', 'issue card', 'issue cards'] },
		heads: [],
		particulars: 'Typed without flaw.',
		body: `# Issue card, [[machine-9|No. 9]]
## [[department|Department of Continuance]]. Writing machines

Year 26. Issued new to [[hask|HASK, B.]], [[examiner|Examiner]], on his appointment. Signed for.

Not since reassigned.`
	},
	{
		id: 'service-11',
		title: 'Service sheet: Machine No. 11',
		shelf: 'Writing machines',
		form: 'hand',
		face: 'careful',
		source: { type: 'index', terms: ['machine no. 11', 'machine 11', 'no. 11', 'service sheet', 'service sheets', 'mender'] },
		heads: [],
		particulars: "Handwritten in ink, a careful hand. Officers are written of by given name only.",
		body: `# Writing machine [[machine-11|No. 11]]. Service sheet

Fault: the capital T leans.

Year 12. New. To the [[senior-clerk|Senior Clerk]]'s desk.

Year 25. Straightened the T for [[g-dunmow|Mr Dunmow]], who said it had never leaned.

Year 26. Leans again. It is the way he rests his hand on the shift.

Year 31. He asks could the machine be kept warm. I said it is the room that is cold.`
	},
	{
		id: 'issue-11',
		title: 'Issue card: Machine No. 11',
		shelf: 'Writing machines',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['machine no. 11', 'machine 11', 'no. 11', 'issue card', 'issue cards'] },
		heads: [],
		particulars: 'Typed without flaw.',
		body: `# Issue card, [[machine-11|No. 11]]
## [[department|Department of Continuance]]. Writing machines

Year 12. Issued new to the desk of the [[senior-clerk|Senior Clerk]].

Year 19. Passed with the desk to [[tibbs|TIBBS, D.]], on his appointment.

Not since reassigned.`
	},
	{
		id: 'service-14',
		title: 'Service sheet: Machine No. 14',
		shelf: 'Writing machines',
		form: 'hand',
		face: 'careful',
		source: { type: 'index', terms: ['machine no. 14', 'machine 14', 'no. 14', 'service sheet', 'service sheets', 'mender'] },
		heads: ['s5'],
		particulars: "Handwritten in ink, a careful hand. Officers are written of by given name only.",
		body: `# Writing machine [[machine-14|No. 14]]. Service sheet

Fault: the a strikes high. The w prints faint.

Year 23. New, and came from the maker with both faults in it. Set down in the [[copyist|copyists]]' room for [[g-clerk|{title} {given}]], then just come.

Year 25. Offered to true the a. Told the machine was not to be altered, by order from upstairs. No reason given.

Year 29. Carried up a floor with its owner. Same faults. They travel.`
	},
	{
		id: 'issue-14',
		title: 'Issue card: Machine No. 14',
		shelf: 'Writing machines',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['machine no. 14', 'machine 14', 'no. 14', 'issue card', 'issue cards'] },
		heads: ['s5'],
		particulars: 'Typed without flaw.',
		body: `# Issue card, [[machine-14|No. 14]]
## [[department|Department of Continuance]]. Writing machines

Year 23. Issued new to [[sault|SAULT]], [[copyist|Copyist]], on entry. Signed for.

Year 29. Holder appointed [[examining-clerk|Examining Clerk]]. The machine went up with the holder and the card was not altered, there being no rule against it.

Not since reassigned. No other officer has signed for this machine.`
	},
	{
		id: 'service-17',
		title: 'Service sheet: Machine No. 17',
		shelf: 'Writing machines',
		form: 'hand',
		face: 'careful',
		source: { type: 'index', terms: ['machine no. 17', 'machine 17', 'no. 17', 'service sheet', 'service sheets', 'mender'] },
		heads: [],
		particulars: "Handwritten in ink, a careful hand. Officers are written of by given name only.",
		body: `# Writing machine [[machine-17|No. 17]]. Service sheet

Fault: skips a space after every full stop.

Year 21. New. Skipped from the first day. It is in the escapement and cannot be got at.

Year 22 to Year 27. Four [[copyist|copyists]] had it in turn and each asked to be rid of it.

Year 28. Put in the cupboard. No officer's name goes on this sheet, there being none.

Year 31, Tallow. Looked in to oil it, as I do yearly. The ribbon is new. I did not put it in.`
	},
	{
		id: 'issue-17',
		title: 'Issue card: Machine No. 17',
		shelf: 'Writing machines',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['machine no. 17', 'machine 17', 'no. 17', 'issue card', 'issue cards'] },
		heads: [],
		particulars: 'Typed without flaw.',
		body: `# Issue card, [[machine-17|No. 17]]
## [[department|Department of Continuance]]. Writing machines

Year 21. Issued new to the [[copyist|copyists]]' room.

Year 28. Withdrawn as past mending. Not on issue.

Kept in the cupboard of the clerks' room. The cupboard has one key, which is on the [[senior-clerk|Senior Clerk]]'s ring.`
	},
	{
		id: 'treason-act-summary',
		annotators: ['registry-pencil'],
		title: "Treason Against the People Act (Clarifying Annexe), RY 3",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['treason', 'treason act', 'treason against the people', 'treason against the people act', 'treason against the people act clarifying annexe', 'clarifying annexe', 'treason by toast', 'toast', 'toasts'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# [[treason-act|TREASON AGAINST THE PEOPLE ACT (CLARIFYING ANNEXE)]], RY 3

## ON PROVIDING GREATER CERTAINTY AS TO TREASON

Treason to be held capable of commission (i) by deed, (ii) by publication, (iii) by omission and (iv) by toast.

Intent to be presumed, save where the accused is an officer of [[republic|the Republic]] acting in the course of duty. {{+dining included}}

## ON TREASON BY TOAST

A toast to be defined as the raising of any vessel{{+contents immaterial; tea upheld, RY 19}}, in company, with words.

Company to be defined as two persons or more, the proposer included.

The following not to be proposed: (a) the late King, (b) [[old-court|the late Court]] or any office of it, (c) any date prior to RY 1, and (d) any party the proposer declines to name or names only by means of euphemism.

A vessel raised in silence to be held a toast to the party last mentioned.

A toast to the Republic to be drunk standing, and the glass finished.

### ON ENSURING EQUAL RESPONSIBILITY AT TABLE

For proposing: one year, and the vessel.

For drinking: six months, reduced to three where the glass is provably found unfinished.

For providing the table: the licence to entertain, where one is held.

For hearing a non-compliant toast and not reporting it within three days: as for drinking. {{+first to report is excused}}

! Reports received to date: 1,306
! Reports made by another guest at the same table: 1,290`
	},
	{
		id: 'measures-act-summary',
		annotators: ['registry-pencil'],
		title: "Measures and Days (Rationalisation) Act, RY 2",
		shelf: 'Laws and instruments',
		form: 'typed',
		face: 'machine-3',
		source: { type: 'index', terms: ['measures and days', 'measures and days act', 'rationalisation act', 'rationalisation', 'calendar', 'modern calendar', 'measures'] },
		heads: [],
		particulars: "A Registry-issue index card, typed without flaw. Annotated in pencil.",
		body: `# [[measures-act|MEASURES AND DAYS (RATIONALISATION) ACT]], RY 2

## ON THE RATIONALISATION OF MEASURES

All weights, lengths and volumes used in trade to be reckoned henceforth in tens, according to the Schedule.

The pound, the yard and the pint to be retained in name and redefined in quantity.

Every scale, rod and vessel in public use to be surrendered for stamping before the close of RY 2. An unstamped measure to have no standing in any bargain.

The coinage and the hours of the day to be excepted from this Act, pending the report of a Commission.

## ON THE RATIONALISATION OF TIME

One week to be defined henceforth as a ten day period.

Each month to now be constrained to an exact 30 days.

A calendar year to consist of twelve months and conclude with the five Founders' Days.

### ON THE TRANSITION TO RATIONAL TIME

Every public paper is to be dated by the Republican calendar. A paper that reaches any Department of [[republic|the Republic]] dated otherwise is converted before it is filed, and its old date is marked OR.

To aid transition to modern thought, the old calendar is still permitted within private contexts for a temporary {{+never-specified}} period. {{+though its use by government representatives is considered grounds for concern}}

### ON ADHERENCE TO RATIONAL TIME

Fine for an officer who dates a public paper by the old calendar: one shilling per infraction.

Fine for a printer who issues an almanac of the old calendar without the Republican calendar set beside it: five shillings, and the forme.

Fine for a trader found in possession of an unstamped measure: the measure, and its value again.

For the keeping of the seventh day, or of any day kept in its stead, as a day of rest in any public office: the day's pay of every person so resting.

For the ringing of a bell to mark a day of the old week: referred to [[diocese|the Diocese]].`
	}
];
