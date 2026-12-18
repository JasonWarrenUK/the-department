import type { HintTopic } from '../types';

/**
 * What Mr Tibbs will say, a little at a time. Each topic belongs to a section,
 * the schedule or the board. Every line is written three ways: courteous,
 * brisk and curt. Which is used depends on how many hints the clerk had
 * already asked for when this one was given, across all topics.
 */
export const HINTS: HintTopic[] = [
	{
		id: "h-start",
		unit: "general",
		question: "How the desk works",
		tiers: [
			["Allow me to suggest that you read whatever is on your Desk and mark the names, places, posts and things in it. Each one you mark becomes a slip in your tray.", "Read the documents on your Desk. Mark the names, places, posts and things in them; marked terms become slips in your tray.", "Read. Mark the names, places, posts and things. They become slips."],
			["The Finding takes slips and nothing else, I am afraid. Open it, choose a gap and give it a slip of the right kind; send it up once you have filled what you can.", "The Finding takes slips. Open it, choose a gap and give it a slip of the right kind. Send it up when the gaps are filled.", "Slips go in the gaps of the Finding. Then send it up."],
			["You may find the Card Index in the Registry obliging: you can query any term, be it a surname, a street or a thing such as a paper stock. I should also look at the physical particulars of each document.", "The Card Index in the Registry can be queried using any term: a surname, a street, a thing such as a paper stock. Look at what each document is made of.", "The Card Index: search for a word. And look at each document."]
		]
	},
	{
		id: "h-s1-date",
		unit: "s1",
		question: "The date in this Finding",
		tiers: [
			["If I may: the almanac sheet in your file is a Concordance, and it gives you one fixed day in each month.", "The almanac sheet in your file is a Concordance. It gives one fixed day in each month.", "The Concordance in your file. One fixed day a month."],
			["You will see there that the 1st of Tallow is Monday the 3rd of October. I should count on from that.", "The 1st of Tallow is Monday the 3rd of October. Count on from there.", "1 Tallow is Monday 3 October. Count."],
			["Friday the 7th of October falls four days after the 3rd, which makes it the 5th of Tallow, unless my arithmetic has deserted me.", "Friday the 7th of October is four days after the 3rd: the 5th of Tallow.", "5 Tallow."]
		]
	},
	{
		id: "h-s1-paper",
		unit: "s1",
		question: "The paper it is printed on",
		tiers: [
			["I do not think you will get that from reading it, if you will forgive my saying so.", "Not from reading it.", "Not from reading."],
			["I should look at the physical particulars of the pamphlet. The paper stock is named there, and may be marked like any other term.", "Look at what the pamphlet is made of. The paper stock is named there and can be marked.", "The pamphlet's particulars. The stock is named."],
			["It is Canon laid, with a bell in the watermark. Once you have marked it, you might try the name in the Card Index.", "It is Canon laid, with a bell in the watermark. Mark it, then try the name in the Card Index.", "Canon laid. Mark it. Look it up."]
		]
	},
	{
		id: "h-s2-press",
		unit: "s2",
		question: "The press and the printer",
		tiers: [
			["In your place I should follow the paper. Canon laid is not sold, so somebody must be issued it.", "Follow the paper. Canon laid is not sold; somebody is issued it.", "Follow the paper. Somebody is issued it."],
			["You may notice that one chapel draws a good deal more than it can sing. I should look that chapel up in the Card Index and see who prints its hymn sheets.", "One chapel draws far more than it can sing. Look that chapel up and see who prints its hymn sheets.", "One chapel draws too much. Look it up. Who prints its hymns?"],
			["If you pin the Lamp beside the St Vane's hymn sheet, I believe you will find the same paper and the same nicked R. The printer named on it is Crake & Daughter, and Crake is a word the Card Index knows.", "Compare the Lamp with the St Vane's hymn sheet: same paper, same nicked R. The printer named on it is Crake & Daughter. Look up Crake.", "Lamp and hymn sheet: same paper, same R. Crake & Daughter. Look up Crake."]
		]
	},
	{
		id: "h-s2-names",
		unit: "s2",
		question: "The two cover names",
		tiers: [
			["The parties use those names in their own letters. Mr Hask mentions that three letters were opened, and where each was left.", "The parties use those names in their letters. Mr Hask says three letters were opened, and where.", "Three letters were opened. Mr Hask says where."],
			["I should requisition the opened post under Wick, with the place it was left. After that you might ask for what the Chandler received by way of the chapel.", "Requisition opened post under Wick and the place it was left. Then ask for what the Chandler received by way of the chapel.", "Opened post: Wick, and the place. Then the Chandler, and the chapel."],
			["The Chandler is told to get a number 'off your stone', which to my mind makes him the printer. The Verger sends reams under the hymns, and since St Vane's keeps no verger, I take him to be the curate who draws the paper.", "The Chandler is told to get a number 'off your stone': he is the printer. The Verger sends reams under the hymns, and St Vane's keeps no verger: he is the curate who draws the paper.", "The Chandler is the printer. The Verger is the curate."]
		]
	},
	{
		id: "h-s2-marl",
		unit: "s2",
		question: "The compositor's past",
		tiers: [
			["The printers' licence describes a journeyman and declines to name him. You may recall that the master was asked, under examination, who sets his type.", "The printers' licence describes a journeyman and will not name him. The master was asked, under examination, who sets his type.", "The master was asked who sets his type."],
			["Once you have the man's name, I should look it up in the Card Index like any other word.", "Once you have his name, look it up in the Card Index like any other word.", "Then look the name up."],
			["I believe you will find he was discharged from the late King's Printing Office in Year One, having declined the Oath.", "He was discharged from the late King's Printing Office in Year One for declining the Oath.", "The late King's Printing Office. Discharged, Year One."]
		]
	},
	{
		id: "h-s3-carriers",
		unit: "s3",
		question: "Who carries and who gives out",
		tiers: [
			["One of them has been examined, and was glad enough to talk. The other, I think, the watchers drew.", "One of them has been examined and was glad to talk. The watchers drew the other.", "One was examined. The watchers drew the other."],
			["I should requisition Fenn's examination. He will not name the girl in his lodgings, but the matriculation roll is less discreet.", "Requisition Fenn's examination. He will not name the girl in his lodgings, but the matriculation roll will.", "Fenn's examination. Then the matriculation roll."],
			["As I read it, Fenn carries parcels from the yard to the crypt, and Maud Orrin, of the same lodging-house, takes a satchel to the Schools. The house is Thrupp's, on Sump Stairs. Nell Crake, whom they call Sparrow, brings the copy.", "Fenn carries parcels from the yard to the crypt. Maud Orrin, of the same lodging-house, takes a satchel to the Schools. The house is Thrupp's. Nell Crake, called Sparrow, brings the copy.", "Fenn carries. Orrin gives out. Both lodge at Thrupp's. Nell Crake, called Sparrow, brings the copy."]
		]
	},
	{
		id: "h-s3-date",
		unit: "s3",
		question: "The date in this Finding",
		tiers: [
			["Wick set the printer a day, if you look. Mr Hask, for his part, says which afternoon the press was going.", "Wick set the printer a day. Mr Hask says which afternoon the press was going.", "Wick set a day. Mr Hask says which afternoon."],
			["Wick wrote on a Thursday that it must be off the stone by Sunday. You will want to know which Sunday that is by the modern calendar.", "Wick wrote on a Thursday that it must be off the stone by Sunday. Which Sunday, by the modern calendar?", "Off the stone by Sunday. Which Sunday?"],
			["Sunday the 16th of October is, by my reckoning, the 14th of Tallow.", "Sunday the 16th of October is the 14th of Tallow.", "14 Tallow."]
		]
	},
	{
		id: "h-s4-gribble",
		unit: "s4",
		question: "Whether Post 4 can be relied on",
		tiers: [
			["One of the two watchers is contradicted by his own book, I regret to say. I should read it in order, and then look at what it is written in.", "One of the two watchers is contradicted by his own book. Read it in order, and look at what it is written in.", "One watcher's book contradicts itself. Read it in order. Mind the ink."],
			["Post 4 has the young man leave at 19.15 and yet still smoking in the yard at 20.00. The printer, you may recall, told Mr Hask where to ask about the watcher.", "Post 4 has the young man leave at 19.15 and still be smoking in the yard at 20.00. The printer told Mr Hask where to ask about the watcher.", "Out at 19.15, in the yard at 20.00. The printer said where to ask."],
			["If you look up the Ram and Retort, I believe you will find Gribble drinking there from a quarter to eight until a quarter past nine. For those hours I should trust Post 7.", "Look up the Ram and Retort. Gribble was drinking there from a quarter to eight until a quarter past nine. Trust Post 7 for those hours.", "Look up the Ram and Retort. Gribble, a quarter to eight till a quarter past nine. Trust Post 7."]
		]
	},
	{
		id: "h-s4-porch",
		unit: "s4",
		question: "The young man and the porch",
		tiers: [
			["Each watcher drew the faces at the post, and only one of them had the letters to give. I should lay the two sheets of faces side by side.", "Each watcher drew the faces at the post. Only one of them had the letters. Compare the two sheets of faces.", "Two sheets of faces. One has the letters. Compare."],
			["The young man at the chapel has a soldier's coat and a scarred cheek, and so has the fellow Post 4 calls C. The matriculation roll, I believe, describes a student with that scar. As to the porch, Post 7 wrote down who handed a packet to whom, at five to nine.", "The young man at the chapel has a soldier's coat and a scarred cheek. So has Post 4's C. The matriculation roll describes a student with that scar. For the porch, read Post 7 at five to nine.", "Soldier's coat, scarred cheek: Post 4's C. See the matriculation roll. For the porch, Post 7 at five to nine."],
			["C is Tobias Fenn. In the porch it was the veiled Subject D who gave the packet, and the girl with the handcart, who is Nell Crake, that took it.", "C is Tobias Fenn. In the porch Subject D gave the packet and Nell Crake took it.", "C is Fenn. D gave. Nell Crake took."]
		]
	},
	{
		id: "h-ledger-sources",
		unit: "ledger",
		question: "Where the movements come from",
		tiers: [
			["Each cell wants the place a party was at the stroke of the hour. No one document will give you that, I am afraid; the watchers, a constable, a landlady, a publican and a porter each saw a part of it.", "Each cell is where the party was at the stroke of the hour. No one document gives you this. The watchers, a constable, a landlady, a publican and a porter each saw part of it.", "Where each was on the hour. No one document has it."],
			["Besides the two watch returns, you may find these useful: Thrupp's door-book, the Bridge Watch day book, the slate of the Ram and Retort, the Quillet lodge book, and what Crake said under examination. Do mind which of them count by the old calendar.", "Useful besides the two watch returns: Thrupp's door-book, the Bridge Watch day book, the slate of the Ram and Retort, the Quillet lodge book, and what Crake said under examination. Mind which of them count by the old calendar.", "Door-book. Bridge day book. The slate. The lodge book. Crake's examination. Mind the old calendar."],
			["I should keep in mind that Sunday the 16th of October is the night in question, and that Post 4 is of no use from a quarter to eight to a quarter past nine. A man who settles his slate at half past nine was, one supposes, still at the counter at nine.", "Remember that Sunday the 16th of October is the night in question, and that Post 4 is worthless from a quarter to eight to a quarter past nine. A man who settles his slate at half past nine was still at the counter at nine.", "The night is Sunday 16 October. Post 4 is worthless from a quarter to eight till a quarter past nine. Settled at half past nine means at the counter at nine."]
		]
	},
	{
		id: "h-ledger-answers",
		unit: "ledger",
		question: "The hard cells",
		tiers: [
			["Fenn at eight was in chapel: he says as much, and Post 7 saw him. Crake at nine was in the public house, where the slate has him.", "Fenn at eight was in chapel: he says so, and Post 7 saw him. Crake at nine was in the public house: the slate has him.", "Fenn at eight: chapel. Crake at nine: the public house."],
			["As far as I can make out, Nell was on the bridge at seven, in chapel at eight and nine, and home by ten. Fenn was at his lodgings at six and again at nine, and the curate was at the lodging-house at ten.", "Nell was on the bridge at seven, in chapel at eight and nine, home by ten. Fenn was at his lodgings at six and again at nine. The curate was at the lodging-house at ten.", "Nell: bridge, chapel, chapel, home. Fenn: lodgings at six and nine. The curate: the lodging-house at ten."],
			["For Subject D, I make it the chapel at eight and nine. For Subject F, the bridge at seven and the chapel at eight.", "Subject D: the chapel at eight and nine. Subject F: the bridge at seven, the chapel at eight.", "D: chapel, chapel. F: bridge, chapel."]
		]
	},
	{
		id: "h-s5-uncle",
		unit: "s5",
		question: "Who gave warning",
		tiers: [
			["Uncle knew what the Committee had done, which few people did. I should requisition what Uncle wrote.", "Uncle knew what the Committee had done. Few people did. Requisition what Uncle wrote.", "Requisition what Uncle wrote."],
			["I should look at what Uncle's note is made of, and then find another document from the Committee written by hand. You might pin the one and read the other beside it.", "Look at what Uncle's note is made of, then find another document from the Committee written by hand. Compare the two.", "Uncle's note, and a Committee document in a hand. Compare."],
			["Green ink, Latin dates and an ampersand: to my eye both are in the hand of the Dean of Law, Thackaberry, who also dines at Canon Sump with Citizen Garrick.", "Green ink, Latin dates, an ampersand: both are in the hand of the Dean of Law, Thackaberry, who also dines at Canon Sump with Citizen Garrick.", "Both in the hand of the Dean of Law, Thackaberry. He dines with Citizen Garrick."]
		]
	},
	{
		id: "h-s5-linnet",
		unit: "s5",
		question: "The informant",
		tiers: [
			["I should look LINNET up, and take note of where the money is left and of how LINNET writes.", "Look LINNET up. Note where the money is left, and how LINNET writes.", "Look LINNET up. Where is the money left? How does LINNET write?"],
			["LINNET writes in block capitals, with hooked sevens and 'GENT.' So, I believe, does one other book you can call for from the Quillet.", "LINNET writes in block capitals with hooked sevens and 'GENT.' So does one other book you can call for from the Quillet.", "Block capitals, hooked sevens, 'GENT.' One other book, from the Quillet, is the same."],
			["The lodge book is kept in that same hand by Silas Quode, the porter, who is also to be seen behind with the tray in the photograph.", "The lodge book is kept in the same hand by Silas Quode, the porter, who is also behind with the tray in the photograph.", "The lodge book. Silas Quode, the porter."]
		]
	},
	{
		id: "h-s5-information",
		unit: "s5",
		question: "The information of Year 24",
		tiers: [
			["The Faculty of Law lost one of its lecturers in that year. I should look at who was returned as teaching there, year by year.", "The Faculty of Law lost a lecturer in that year. Look at who was returned as teaching there, year by year.", "The Faculty of Law lost a lecturer that year. See who was returned."],
			["Once you have the name that is no longer returned, I should ask the Card Index for it. A notice of removal is kept under it, and so is the information it was made upon.", "Once you have the name that is no longer returned, look it up in the Card Index. A notice of removal is kept under it, and the information it was made upon.", "Look the missing name up. There is a notice of removal, and the information it was made upon."],
			["The man is Varley, Lecturer in Civil Law, removed in Year 24 and dead the year after. The information against him is filed under his name, as his notice is.", "The man is Varley, Lecturer in Civil Law, removed in Year 24. The information against him is filed under his name, as his notice is.", "Varley. The information is filed under his name."]
		]
	},
	{
		id: "h-s5-machine",
		unit: "s5",
		question: "The machine",
		tiers: [
			["The Department knows its machines by their faults, and keeps a register of them. Before that, I should look at what the information itself is made of.", "The Department knows its machines by their faults. There is a register. Look first at what the information is made of.", "Machines are known by their faults. There is a register. Look first at what the information is made of."],
			["The a strikes high and the w prints faint. If you look up 'machine' in the Card Index, the register will send you on to a service sheet for each machine; I should ask for them by number until those faults appear. Then you might look at anything typed at this desk.", "The a strikes high and the w prints faint. Look up 'machine' in the Card Index. The register sends you on to a service sheet for each machine: ask for them by number until you find those faults. Then look at anything typed at this desk.", "High a, faint w. Look up 'machine'. Ask for the service sheets by number. Then look at your own typing."],
			["It is Machine No. 14. Its issue card says who has had it since Year 23: Copyist Sault, and nobody else. That is your machine. I am sorry for it. You had better write it.", "It is Machine No. 14. Its issue card says who has had it since Year 23: Copyist Sault, and nobody else. That is your machine. I am sorry. Write it.", "Machine No. 14. See its issue card. Yours. Write it."]
		]
	},
	{
		id: "h-s6-author",
		unit: "s6",
		question: "The author",
		tiers: [
			["You have Wick's hand twice over, in the opened letter and in the fair copy. I should look for a third document in that hand, with initials on it.", "You have Wick's hand twice over: the opened letter and the fair copy. Find a third document in that hand with initials on it.", "Find a third document in Wick's hand. It has initials."],
			["The comments on Fenn's essay, seized at Thrupp's, are in the same violet ink on the same foolscap, and are signed H.A. The Faculty list should tell you who that is.", "The comments on Fenn's essay, seized at Thrupp's, are in the same violet ink on the same foolscap, and signed H.A. The Faculty list will tell you who that is.", "Fenn's essay. Signed H.A. See the Faculty list."],
			["I believe it is Dr Hesper Ambrose, Lecturer in Jurisprudence: the veiled Subject D with the white lock, who left the Quillet at 19.20 that night. She was to have married Varley.", "Dr Hesper Ambrose, Lecturer in Jurisprudence: the veiled Subject D with the white lock, who left the Quillet at 19.20 that night. She was to have married Varley.", "Dr Hesper Ambrose. Subject D. She was to marry Varley."]
		]
	},
	{
		id: "h-s6-house",
		unit: "s6",
		question: "The house and the younger child",
		tiers: [
			["The Registrar was good enough to tell you which entry to call for.", "The Registrar told you which entry to call for.", "The Registrar told you."],
			["I should look up 4417 in the Card Index.", "Look up 4417 in the Card Index.", "4417."],
			["The house of Ambrose-Sault, standardised to Sault. The younger child, I am sorry to say, is you.", "The house of Ambrose-Sault, standardised to Sault. The younger child is you.", "Ambrose-Sault. The younger child is you."]
		]
	},
	{
		id: "h-s7-f",
		unit: "s7",
		question: "Subject F",
		tiers: [
			["I should read Mr Hask's private memorandum against what you already know of where F goes of an evening.", "Read Mr Hask's private memorandum against what you already know of where F goes of an evening.", "Mr Hask's memorandum. Where does F go of an evening?"],
			["F leaves this building at five past six, buys almanac sheets on the bridge, hears evensong and goes home to Mantle Court. You will have seen that two leaves were kept back in Mr Hask's drawer.", "F leaves this building at five past six, buys almanac sheets on the bridge, hears evensong and goes home to Mantle Court. Two leaves were kept back in Mr Hask's drawer.", "Five past six, the bridge, evensong, Mantle Court. Two leaves were kept back."],
			["Subject F is you. You were in at Mantle Court at five to nine, and the line at the yard door is, to my eye, in Mr Hask's backhand.", "Subject F is you. You were in at Mantle Court at five to nine. The line at the yard door is in Mr Hask's backhand.", "F is you. Mantle Court at five to nine. The line is Mr Hask's."]
		]
	},
	{
		id: "h-s7-date",
		unit: "s7",
		question: "The day the file was opened",
		tiers: [
			["Gribble kept a paper from the chapel bench, headed in the Church's manner. I should ask the Card Index for the Ecclesiastical calendar.", "Gribble kept a paper from the chapel bench, headed in the Church's manner. Ask the Card Index for the Ecclesiastical calendar.", "Gribble's paper from the chapel bench. Card Index: Ecclesiastical calendar."],
			["The Kalendar hangs every numbered Sunday upon Easter Day, and the Paschal Canon finds Easter from the Term of the year before. The last Paschal Letter the Registry holds is for 1897, so I believe the Term wants carrying forward twice.", "The Kalendar hangs every numbered Sunday upon Easter Day. The Paschal Canon finds Easter from the Term of the year before. The last Paschal Letter held is for 1897: carry the Term forward twice.", "Kalendar, Paschal Canon, Paschal Letter of 1897. Carry the Term forward twice."],
			["The Term of 1897 is the 1st of April. Nineteen days on would pass the 18th, so for 1898 it is drawn back to the 21st of March; nineteen more gives the 9th of April 1899, which the Rule will tell you is a Saturday, and so Easter Day is the 17th. Feria III after the 16th Sunday after Trinity is then Tuesday the 4th of October, which is the 2nd of Tallow.", "The Term of 1897 is the 1st of April. For 1898 it is drawn back to the 21st of March. For 1899 it is the 9th of April, a Saturday, so Easter Day is the 17th. Feria III after the 16th Sunday after Trinity is Tuesday the 4th of October: the 2nd of Tallow.", "Term 1897: 1 April. 1898: 21 March. 1899: 9 April, a Saturday. Easter: 17 April. Feria III after Trinity XVI: 4 October. 2 Tallow."]
		]
	},
	{
		id: "h-board",
		unit: "board",
		question: "How the board works",
		tiers: [
			["Every face you mark is pinned up as a card. I should give each a name, a post and the place the person is to be found. The watchers and the photographer wrote no names, but other documents describe the same faces in words.", "Every face you mark is pinned up as a card. Give each a name, a post and the place the person is to be found. The watchers and the photographer did not write names; other documents describe the same faces in words.", "Each card wants a name, a post and a place."],
			["Two likenesses of one person may be joined into a single card. The Registry confirms a card once all three of its gaps are right, and sends up that person's file; strings it confirms in threes.", "Two likenesses of one person can be joined into one card. The Registry confirms a card when all three of its gaps are right, and sends up that person's file. Strings are confirmed in threes.", "Join two likenesses of one person. Three right gaps confirm a card. Strings go in threes."],
			["I should look for marks that survive a change of hat: a scar, a white lock, a wine-mark, an eye-patch, a burn on the chin. One card the Registry will never confirm, whatever you write on it.", "Look for marks that survive a change of hat: a scar, a white lock, a wine-mark, an eye-patch, a burn on the chin. One card the Registry will never confirm, whatever you write on it.", "A scar, a white lock, a wine-mark, an eye-patch, a burn. One card is never confirmed."]
		]
	}
];

/** Mr Tibbs's manner, by how often he has been asked. He is long-suffering, and it shows more each time. */
export const TIBBS_MANNER = [
	'Mr Tibbs looks up from his own file and bears, for the moment, a kind look in his tired eyes.',
	'Mr Tibbs issues a whistling sigh through his admirable nose.',
	'Mr Tibbs puts down his pen with precise ceremony.',
	'Mr Tibbs observes that, in his day, clerks read the papers.',
	'Mr Tibbs says nothing for a significant while before asking what you require.',
	'Mr Tibbs has begun keeping a tally on his blotter. It is not a short tally.'
];

/** How many hints go by before Mr Tibbs's manner moves on a step. */
export const HINTS_PER_MANNER = 3;

/** Which of a hint's three wordings to use, given how many hints had already been asked for when it was given. */
export function hintRegister(askedBefore: number): 0 | 1 | 2 {
	const manner = Math.min(TIBBS_MANNER.length - 1, Math.floor(askedBefore / HINTS_PER_MANNER));
	return Math.min(2, Math.floor(manner / 2)) as 0 | 1 | 2;
}
