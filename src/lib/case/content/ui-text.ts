/**
 * Words addressed to the player and not to the clerk: the title screen, the
 * page that says how to play, the explanation each surface gives of itself
 * and the tips for a first-time player. Kept in one place so that the writing
 * can be reviewed and corrected together. "**word**" marks emphasis.
 */
export const UI_TEXT = {
	"title": {
		"ministry": "Department of Continuance · Ossmary on the Lye",
		"tagline": "Tallow, RY 31",
		"stamp": "Most Private",
		"footerOne": "A deduction game of documents"
	},
	"intro": {
		"title": "What you are doing",
		"lead": "**The Department is a deduction game.** You have a box of documents and a form (\"the Finding\") with gaps in it. You extract information from documents, storing those insights on \"slips\". Your whole job is to work out which slip belongs in each gap.",
		"areasTitle": "Play Area",
		"areas": [
			{
				"where": "Left",
				"name": "Filing Cabinet",
				"what": "The documents you have read"
			},
			{
				"where": "Middle",
				"name": "Desk",
				"what": "The document you're currently reading"
			},
			{
				"where": "Right",
				"name": "Toolkit",
				"what": "The Finding form, your Intray of new documents and various other tools"
			},
			{
				"where": "Bottom",
				"name": "Tray",
				"what": "The slips you've recorded so far"
			}
		],
		"loopTitle": "Game Loop",
		"steps": [
			"**Read** a document.",
			"**Mark** what matters onto slips. Words with a dotted underline are people, places, posts, institutions and things; click one to drop it into your tray. Faces are marked the same way and can be pinned to the Board.",
			"**Fill** a gap in the Finding by choosing a slip.",
			"**Send the Finding up.** You'll get feedback on how close you are to the truth.",
			"**Fetch more documents** from the Registry when your desk runs dry."
		],
		"linking": "Sometimes you'll realise that two slips refer to the same thing (e.g. an alias and a real name). You can link and/or combine faces and slips when you make these discoveries.",
		"hardTitle": "It Won't Be Easy...",
		"hard": "People write under cover names, lie, contradict one another and date things by two different calendars.",
		"helpTitle": "...But Help is Available",
		"help": [
			"A tip at the top of the right-hand pane gives the next step until you have found your feet.",
			"\"Assistance\" allows you to see these instructions again, and also lets you ask Mr Tibbs (your more experienced and long-suffering colleague) for hints. He'll give you advice in three strengths in an increasingly curt tone."
		]
	},
	"explain": {
		"finding": {
			"title": "The Finding",
			"paragraphs": [
				"You have seven Findings to make, issued one at a time on a form. Each Finding is a few sentences with gaps, which you must fill with slips from your Tray.",
				"Send the Finding up when you want it checked. The Registrar confirms what is right and locks it, at least three gaps at a time, so a single gap cannot be found by trying every slip.",
				"When every gap in a Finding is confirmed, it is countersigned and the next one is issued."
			]
		},
		"schedule": {
			"title": "Schedule A",
			"paragraphs": [
				"Schedule A is a table of one evening: where each person was at the stroke of each hour.",
				"Each cell takes a location slip. Send Schedule A up when you want it checked; a row is confirmed when it is wholly right, at least three cells at a time. Hatched cells are not required."
			]
		},
		"board": {
			"title": "The Board",
			"paragraphs": [
				"Each face you mark in a document is pinned here as a card. Fill the card's three gaps from your Tray: the person's **name**, their **post**, and the **place** they are to be found. If you believe two cards to represent the same person, they can be joined into one card. A blank card can be pinned for a person you have no face for.",
				"The Registry checks a card once all three gaps are filled. If all three are right the card is stamped and that person's personal file is added to your Intray.",
				"You can record connections between people using Strings. To tie one, press \"Declare Connection\" on a card, then choose the nature of the relationship on the other card. Strings are confirmed in threes; every three confirmed adds a cross-index sheet that you cannot get any other way."
			]
		},
		"registry": {
			"title": "The Registry",
			"paragraphs": [
				"Whilst you will be handed some documents, most of the evidence is held in the Registry and needs to be asked for.",
				"### The Card Index\nHolds registers, lists, day books and files. Look up any term: a surname, a street, an institution, a thing (a full name works too). Each document it finds is laid out as a card below the index. Click a card to add its document to your Intray. You can also click a slip in your Tray and look it up from there.",
				"### The Requisition Slip\nFetches the Department's own records, which are not in the Card Index. They are kept by class, and the Registrar clears you for a class when she countersigns a Finding. You do not know their titles, so you describe the one you want with a record class along with a person, a place or a date. If several records fit, you'll need to add a detail."
			]
		},
		"compare": {
			"title": "Compare",
			"paragraphs": [
				"Some documents are unsigned, and the question is who wrote or printed them. Often, the evidence is physical: the handwriting, the machine, the ink & the paper can all carry as much information as the words themselves.",
				"Keep one document here and read others on the Desk: press \"Pin for Comparison\" above a document, or select one here. Two documents with the same peculiarities probably came from the same origin."
			]
		},
		"notebook": {
			"title": "The Notebook",
			"paragraphs": [
				"Select words in any document and press \"Note Selected Prose\"; the passage is copied here with a link back and stays highlighted in the document.",
				"\"Inventory of Aliases\" lists cover names, descriptions, initials and given names that appear on their own. Your answer is then written beside those words in every document.",
				"Your links are in pencil. When the Finding itself states one of these identities and the Registrar confirms it, that one is written in ink.",
				"\"Send Up for Reconciliation\" sends your links to the Registrar. She checks at least three at a time and writes them in ink only if every one is right. A link to another alias is sent once that alias is linked in its turn. A link that bears on a Finding still to be confirmed waits for that Finding. No Finding depends on them."
			]
		},
		"intray": {
			"title": "The Intray",
			"paragraphs": [
				"New documents pile up here. Click a document to file it in your Filing Cabinet and bring it to the Desk."
			]
		}
	},
	"coach": {
		"intray": "**Process your Intray.**\nClick documents from your Intray to file them in your Filing Cabinet and bring them to the Desk.",
		"mark": "**Read the document on the Desk.**\nWords with a dotted underline can be marked; click one to file it in your Tray as a slip. Faces can be marked the same way, which pins them on the Board.",
		"fill": "**Open the Finding**\nIt is a form with gaps; you can fill each gap with slips from your Tray.",
		"send": "**Send the Finding Up to the Registrar**\nThe Registrar will check your Finding and confirm (or deny) your conclusions.",
		"registry": "**Open the Registry and Search the Card Index**\nFinding I is countersigned and new documents are in your Intray. From here on, much of the information you require has to be fetched.",
		"requisition": "**Send a Requisition Slip Down**\nThe Department's own records are not in the Card Index; the classes you're cleared for come by Requisition Slip, lower down in the Registry.",
		"board": "**Attend to the Board**\nThe faces you marked are pinned there as cards. Each card has three gaps to fill from your Tray."
	},
	"labels": {
		"Title": {
			"the": "The",
			"department": "Department",
			"takeUpTheFileAgain": "Reopen the File",
			"openANewFile": "Open a New File",
			"openTheFile": "Open the File",
			"howToPlay": "Terms of Employment",
			"reviewTheWriting": "Dev Tools",
			"burnTheFileYouHave": "Burn your existing files?",
			"burnItAndBeginAgain": "Yes, the work is unsatisfactory",
			"keepIt": "No, soldier on",
			"staffCard": "Record of Employment",
			"surname": "Family Name",
			"sault": "SAULT",
			"givenName": "Given name",
			"theDepartmentStylesYou": "Style",
			"missSault": "Ms Sault",
			"mrSault": "Mr Sault",
			"clerkSault": "Citizen Sault",
			"signForTheFile": "Begin Work",
			"back": "Reconsider"
		},
		"Frame": {
			"lightingTheMantle": "Requisitioning documents",
			"theDepartment": "The Department",
			"concordance": "Concordance",
			"log": "Daily Log",
			"howToPlay": "Terms of Employment",
			"settings": "Configurance",
			"tipsForTheNextStep": "\"Next Step\" Tips",
			"plainLetteringInDocuments": "\"Plain Lettering\" Option",
			"sound": "Sound",
			"reviewTheWriting": "Dev Tools",
			"burnTheFileAndStartAgain": "Burn your files?",
			"eraseAllProgress": "Erase all progress?",
			"yesBurnIt": "Yes, burn them",
			"no": "No, soldier on",
			"filingCabinet": "Filing Cabinet",
			"nextStep": "Next Step",
			"sectionsOfTheFindingCountersigned": "Findings countersigned",
			"somethingHereWantsDoing": "Unresolved affairs"
		},
		"PaperList": {
			"findInYourDocuments": "Search for References",
			"whatYouAreMissing": "State of Affairs",
			"anyWord": "Reference",
			"lampFile": "The Lamp File",
			"referenceMaterials": "Reference Materials",
			"administrativeRecords": "Administrative Records",
			"sociologicalReference": "Sociological Reference",
			"departmentMaterials": "Department Materials",
			"dayBooks": "Day Books",
			"registersAndLists": "Registers & Lists",
			"standingFiles": "Standing Files",
			"watchReturns": "Watch Returns",
			"examinations": "Examinations",
			"seizureLists": "Seizure Lists",
			"openedPost": "Opened Post",
			"lawsAndInstruments": "Laws & Instruments",
			"printedMatter": "Printed Matter",
			"theEstablishment": "The Establishment",
			"personalFiles": "Personal Files",
			"registryCards": "Registry Cards",
			"nomenclatorialRegister": "Nomenclatorial Register",
			"writingMachines": "Writing Machines",
			"crossIndexSheets": "Cross-Index Sheets"
		},
		"PaperPane": {
			"markTheRest": "Mark Remaining Terms",
			"noteSelectedWords": "Note Selected Prose",
			"compareWithAnother": "Pin for Comparison",
			"plainLettering": "Plain Lettering",
			"chooseADocumentFromYourFiling": "Select a document",
			"markEveryUnderlinedTermAndEvery": "Mark every underlined term and face in this document",
			"selectSomeWordsInTheDocument": "Select some words in the document first",
			"keepThisDocumentInTheToolkit": "Keep this document in the Toolkit while you read another on the Desk"
		},
		"DocumentSheet": {
			"struckOutAndCorrectedInAnother": "(struck out and corrected in another hand to:",
			"addedInAnotherHand": "(added in another hand:",
			"addedAndStruckOut": "(added in another hand, then struck out:",
			"struckOut": "(struck out)",
			"heldToTheLight": "Physical Inspection",
			"departmentDocket": "Department docket",
			"noteInAnotherHand": "Note in another hand:",
			"pinned": "Pinned.",
			"showTheBoard": "Attend to the Board"
		},
		"Tray": {
			"settledByTheRegistrar": "Confirmed by the Registrar:",
			"youTakeThisToBeThe": "You take this to be the same as",
			"nobodyYet": "nobody yet",
			"yourOwnReasoningInPencilNobody": "Pencil in your own reasoning. It is written beside these words wherever they occur in the documents. A given name joined to a person is pencilled onto that person's slip until confirmed by a document or the Registry.",
			"close": "Set Down",
			"tray": "Tray",
			"emptyMarkAnUnderlinedWordIn": "Empty",
			"pullOut": "Pull Out the Tray",
			"pushIn": "Push In the Tray"
		},
		"Finding": {
			"countersigned": "Countersigned",
			"scheduleAMustBeSentUp": "Schedule A must be sent up before the next Finding is issued",
			"sendTheFindingUpToThe": "Send the Finding Up to the Registrar",
			"stuckOnThisSection": "Appeal to Mr Tibbs",
			"tickedByTheRegistrarSettled": "Confirmed by the Registrar"
		},
		"Schedule": {
			"scheduleAToSectionIv": "Schedule A to Finding IV",
			"whereEachPartyWasAtThe": "Where each party was at the stroke of the hour, on the night of 14 Tallow.",
			"party": "Party",
			"countersigned": "Countersigned",
			"backToTheFinding": "Return to the Finding",
			"sendScheduleAUpToThe": "Send Schedule A Up to the Registrar",
			"stuck": "Appeal to Mr Tibbs",
			"tickedByTheRegistrarThisRow": "Confirmed by the Registrar"
		},
		"Registry": {
			"theCardIndex": "The Card Index",
			"lookUp": "Search for",
			"search": "Search",
			"tryThePlainestFormOneSurname": "Try the plainest form: one surname, one place, the name of a thing.",
			"cardsFound": "Unreconciled Cards",
			"clickACard": "Click a card to add its document to your Intray.",
			"fromThisSearch": "this search",
			"withdrawnToTheRegistrarSStrongroom": "Withdrawn to the Registrar's strongroom",
			"requisitionSlip": "Requisition Slip",
			"noClassCleared": "No class of record cleared",
			"forWatchReturnsExaminationsOpenedPost": "Particulars may be left blank if necessary.",
			"classOfRecord": "Record Class",
			"personOrCoverName": "Name or Alias",
			"any": "any",
			"place": "Location",
			"dateRepublican": "Date",
			"sendTheSlipDown": "Send the Slip Down",
			"stampReleased": "Released",
			"stampAlready": "Already Issued",
			"stampSeveral": "Be More Exact",
			"stampNone": "Nothing held",
			"stampVague": "Returned",
			"yourSlip": "Your slip",
			"entriesLikeIt": "The index does have entries like it:"
		},
		"Board": {
			"tidyTheCards": "Tidy the Cards",
			"pinABlankCard": "Pin a Blank Card",
			"noLikeness": "No likeness",
			"withdrawCard": "Withdraw Card",
			"cancel": "Cancel",
			"nothingIsPinnedYetMarkA": "Empty",
			"established": "Established",
			"itsDocument": "Document",
			"theRegistryHoldsNoFileIt": "The Registry will release no file on this subject.",
			"thatCard": "That card…",
			"isTheSamePersonAsThis": "is the same person as this one",
			"connect": "Declare Connection",
			"separate": "Separate",
			"strings": "Strings",
			"noneTiedUseConnectOnA": "None tied",
			"confirmed": "Confirmed",
			"cut": "Sever Connection"
		},
		"Compare": {
			"plainLettering": "Plain Lettering",
			"keptOnThisSide": "Pinned for Comparison",
			"chooseADocument": "Select a document…",
			"thisIsTheSameDocumentAs": "This is the same document as on the Desk. Open a different one from your Filing Cabinet to compare the two.",
			"whatDoTheseTwoHaveIn": "Points in Common",
			"keepInNotebook": "Keep in Notebook",
			"useCompareWithAnotherAboveAny": "Empty",
			"yourOwnConclusionKeptInThe": "Your conclusions"
		},
		"Notebook": {
			"whoIsWho": "Inventory of Aliases",
			"noCoverNamesOrDescriptionsIn": "Empty",
			"settledByTheRegistrar": "(confirmed by the Registrar)",
			"theSameAsNobodyYet": "the same as…",
			"notes": "Notes",
			"writeItDown": "Finish This Note",
			"yourOwnNote": "Your own note",
			"strikeOut": "Strike Out",
			"orANoteOfYourOwn": "a note of your own",
			"sendUpForReconciliation": "Send Up for Reconciliation"
		},
		"Help": {
			"help": "Assistance",
			"howToPlay": "Terms of Employment",
			"hintsFromTheNextDesk": "Appeal to Mr Tibbs",
			"eachSubjectHasThreeStepsA": "On each matter, you may appeal to your erstwhile colleague for assistance. On each subject, he may issue escalating insights."
		},
		"Dialogs": {
			"begin": "Begin",
			"theConcordanceRuleAndTheAlmanac": "Comprehension of Counter-Revolutionary Chronologies",
			"onTheCorrectUsage": "On the Correct Usage of the Concordance Rule and Almanac",
			"putItAway": "Set Down the Rule",
			"theDaySLog": "Daily Log",
			"nothingYet": "No events of note",
			"close": "Close the Log",
			"countersigned": "Countersigned",
			"theRegistrarHasWrittenOnIt": "In red pencil, the Registrar has written...",
			"addedToYourFilingCabinet": "Placed in your Intray:",
			"carryOn": "Proceed",
			"returned": "Returned to you"
		},
		"Concordance": {
			"theRule": "The Concordance Rule",
			"howTheRule": "Use the Rule to align dates you believe are contemporaneous.",
			"theAlmanac": "The Almanac",
			"howTheAlmanac": "Once the Rule is set, pencil in a reading you trust. Dates the Registrar has confirmed are written in ink. Click a square to set the rule to that day.",
			"standsOver": "aligns with",
			"pencilled": "Pencilled.",
			"rubOut": "Rub Out",
			"pencilThisIntoTheAlmanac": "Pencil This into the Almanac",
			"pencilOnly": "Pencil in:",
			"pencilNothing": "Nothing chosen.",
			"carryAllFour": "Carry All Four Together",
			"allFour": "All four together",
			"founders": "Founders"
		},
		"Kalendar": {
			"theKalendar": "The Kalendar",
			"howTheKalendar": "Slide the Tape to set Easter Day against a date. The Kalendar then reads the Church's day for whatever date the Rule is set to.",
			"tape": "Tape",
			"churchDays": "Days (Ecclesiastical)",
			"pencilTheChurchDay": "Pencil in the Ecclesiastical Day",
			"offTheTape": "off the Tape",
			"lent": "The Kalendar is with the Concordance."
		},
		"DateBlank": {
			"day": "day …",
			"month": "month …"
		},
		"Messages": {
			"facePinned": "Face pinned to your board.",
			"establishedFixed": "An established card is not altered by hand. If it is the same person, name the other card alike and the Registry will join them.",
			"circle": "Those two cannot be joined: it would run in a circle."
		},
		"Ending": {
			"theRegistrarSLastMinute": "The Registrar's Last Minute",
			"remainAtYourDesk": "Remain at Your Desk",
			"readTheRegistrarSLastMinute": "Read the Registrar's Last Minute Again"
		},
		"Intray": {
			"heading": "Intray",
			"empty": "Empty"
		}
	},
	"labelScreens": {
		"Title": "Title screen",
		"Frame": "Top bar and frame",
		"PaperList": "Filing Cabinet",
		"PaperPane": "Desk",
		"DocumentSheet": "A document on the Desk",
		"Tray": "Tray",
		"Finding": "The Finding",
		"Schedule": "Schedule A",
		"Registry": "The Registry",
		"Board": "The Board",
		"Compare": "Compare",
		"Notebook": "The Notebook",
		"Help": "Help",
		"Dialogs": "Pop-ups",
		"Concordance": "The concordance rule",
		"Kalendar": "The Kalendar",
		"DateBlank": "Date gaps",
		"Messages": "Passing messages",
		"Ending": "The ending",
		"Intray": "Intray"
	},
	"templates": {
		"kalendarTapeAria": "Tape of the Kalendar. Drag or use the arrow keys",
		"kalendarTapeBack": "Slide the Tape backwards",
		"kalendarTapeOn": "Slide the Tape forwards",
		"kalendarEaster": "As currently set: Easter Day stands against {date}.",
		"kalendarReading": "{date} reads {day}.",
		"kalendarFeast": "Fixed: {feast}.",
		"ruleStripAria": "{strip}. Drag or use the arrow keys",
		"ruleStripBack": "Slide {strip} backwards",
		"ruleStripOn": "Slide {strip} forwards",
		"ruleReading": "As currently set:",
		"ruleAgrees": "Inked into the Almanac, as per the Rule.",
		"ruleDisagrees": "Inked into the Almanac as {entry}, but the Rule does not agree.",
		"ruleOverEarlier": "(over your earlier entry, {entry})",
		"almanacInk": " (ink)",
		"almanacPencil": " (your pencil)",
		"boardUnnamed": "the unnamed card ({caption})",
		"boardBlank": "a blank card",
		"boardEstablished": "{n} of {total} persons established.",
		"boardStrings": "{n} of {total} connections confirmed.",
		"boardConnectingFrom": "Connecting from",
		"boardConnectingThen": "On the other card, choose how the two are connected.",
		"boardStringOption": "{relation} this one",
		"compareNote": "Compared with \"{title}\": {remark}",
		"compareKept": "Comparison copied to your notebook.",
		"findingMatter": "Findings in the matter of the Unlit Lamp.",
		"findingMadeBy": "Made by {given} Sault, Examining Clerk.",
		"findingSectionHead": "Finding {numeral}. {title}",
		"findingSectionName": "Finding {numeral}",
		"findingLetterhead": "DEPARTMENT OF CONTINUANCE",
		"deskNoted": "Copied into your notebook",
		"deskBearsOn": "Bears on Finding {sections}.",
		"deskMarkedWithFaces": "{n} of {total} terms and faces marked.",
		"deskMarked": "{n} of {total} terms marked.",
		"termInTray": "Marked as \"{slip}\"",
		"termFuller": "Mark this: it shows more of the name than your \"{slip}\" slip yet says",
		"termMark": "Mark this as a slip in your tray",
		"glossInk": "Confirmed by the Registrar",
		"glossPencil": "Your own identification",
		"facePinnedTip": "Pinned to your Board",
		"faceMarkTip": "Mark this face & pin it to your Board",
		"listUnmarkedTip": "{n} terms or faces in this document are not yet marked",
		"listUnmarked": "{n} unmarked",
		"listContain": "{n} of {total} documents contain \"{word}\".",
		"trackerHave": "{n} of {total} documents found",
		"trackerUnread": ", {n} still in your Intray",
		"trackerIndex": "{n} more in the card index.",
		"trackerRecords": "{n} more by requisition.",
		"trackerToCome": "{n} as yet unattainable.",
		"noteFrom": "From: {title}",
		"trayMarkedInOne": "Marked in this document:",
		"trayMarkedInMany": "Marked in these {n} documents:",
		"traySameAs": "the same as {name}.",
		"trayLookUp": "Search the card index for \"{word}\"",
		"frameClerk": "{title} {given} Sault, Examining Clerk",
		"frameProgress": "{n} of {total} Findings",
		"requisitionAlready": "You already have this one. \"{title}\" is open on the Desk.",
		"requisitionReleased": "Released. \"{title}\" is open on the Desk.",
		"requisitionSeveral": "This could indicate {n} records and it is not the Registry's job to choose between them.",
		"requisitionTheDate": "the date {date}",
		"requisitionDead": "No {kind} is filed under {details}.",
		"requisitionConflict": "Each detail is good on its own, but not in this combination.",
		"requisitionVague": "You must specify at least one detail besides the class.",
		"requisitionUncleared": "You are not cleared for this class of record.",
		"indexNothing": "Nothing is filed under \"{word}\".",
		"indexFound": "Filed under \"{word}\": {n} added to the cards below.",
		"indexAlready": "You already have the record for \"{word}\".",
		"indexWaiting": "The card for \"{word}\" is already among your Unreconciled Cards.",
		"indexHistory": "The {n} terms you have previously looked up",
		"indexFoundNothing": "Nothing found",
		"indexFoundCount": "Found {n}",
		"titleProgress": "{n} of {total} Findings countersigned",
		"titleSaved": "{title} {given} Sault · {progress}",
		"titleDestroy": "Opening a new file destroys the one in progress: {progress}. This cannot be undone.",
		"markedSlip": "{n} slip filed",
		"markedSlips": "{n} slips filed",
		"markedFace": "{n} face pinned to your board",
		"markedFaces": "{n} faces pinned to your board",
		"markedFrom": "{what} from this document.",
		"and": " & ",
		"logIndex": "Card index, \"{word}\": added {titles}.",
		"logRequisition": "Requisition honoured: {title}.",
		"logCountersigned": "{what} is countersigned. The Registrar: {note}",
		"added": "Added to your Intray: {titles}.",
		"boardEstablishes": "The Registry establishes {names}. Added to your Intray: {titles}.",
		"boardSheets": " Added from the cross-index: {titles}.",
		"boardConfirms": "The Registry confirms {n} of your strings.",
		"intrayCount": "Intray ({n})",
		"intrayFile": "File \"{title}\" in your Filing Cabinet",
		"intrayBeneath": "{n} more beneath.",
		"requisitionAsked": "{asking}",
		"trayCompartment": "{kind} ({n})"
	},
	"terms": {
		"tabs": {
			"intray": "Intray",
			"finding": "Finding",
			"schedule": "Schedule A",
			"registry": "The Registry",
			"board": "Board",
			"compare": "Compare",
			"notebook": "Notebook",
			"help": "Assistance"
		},
		"layouts": {
			"paper": "Reading",
			"both": "Consideration",
			"work": "Analysis"
		},
		"strips": {
			"dayName": "Weekdays",
			"republican": "Dates",
			"old": "Dates (OR)",
			"weekday": "Days (Counter-Revolutionary)"
		},
		"hintSteps": [
			"A small nudge?",
			"A little more, sir.",
			"Just explain it, Tibbs."
		],
		"hintUnits": {
			"general": "Concerning the Reading Desk",
			"board": "Concerning the Board of Interesting Parties",
			"ledger": "Concerning the Recording of Movements"
		},
		"gapPrompts": {
			"person": "person",
			"alias": "description",
			"place": "location",
			"post": "position",
			"body": "body/house",
			"thing": "item"
		},
		"slipSorts": {
			"general": "In General",
			"house": "Houses",
			"designation": "Designations",
			"given": "Given Names",
			"description": "Descriptions"
		},
		"emptyGap": {
			"person": "No persons yet in your tray",
			"alias": "No cover names or descriptions yet in your tray",
			"place": "No places yet in your tray",
			"post": "No posts yet in your tray",
			"body": "No bodies or houses yet in your tray",
			"thing": "No items yet in your tray"
		},
		"slipKinds": {
			"person": "Persons & Parties",
			"alias": "Aliases & Descriptions",
			"place": "Locations & Addresses",
			"post": "Posts & Positions",
			"body": "Bodies & Houses",
			"thing": "Items & Ideas"
		},
		"recordClasses": {
			"watch": "Watch Return",
			"examination": "Examination",
			"post": "Opened Post",
			"seizure": "Seizure List"
		},
		"strings": {
			"parent": "is parent of/is child of",
			"betrothed": "betrothed to",
			"betrothed-former": "previously betrothed to",
			"married": "married to",
			"married-former": "previously married to",
			"employs": "employs/employed by",
			"supplies": "supplies/supplied by",
			"lodges": "lodges with",
			"shields": "shields/shielded by",
			"informs": "informs on/informed on by",
			"carries": "carries for/carried for by"
		},
		"ledgerNotes": {
			"notRequired": "not required",
			"disputed": "disputed"
		}
	}
};
