# SPOILERS: audit of the player's logic, 2026-12-05

Stop here if you have not finished the game. Every finding below names answers.

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

## Status

Fixed on 2026-12-05: A1, A2, B1, B2, B3, C1, C3, C4 (the gap's list is grouped by sort of slip), D1 (side identities), D3 and E. What was done is in `SPOILERS-solution-and-canon.md`. Left as they are on Jason's word: D2. Left as a decision: D4. Fixed on 2026-12-06 by staging access (the table is in `SPOILERS-solution-and-canon.md`): A3 and C2.

## How this was done

1. A scratch script walked the dev reach tool (`src/lib/dev/reach.ts`) to all fourteen milestones (before and after each Finding) and counted what an exhaustive honest clerk holds at each.
2. Every document that bears on a Finding, and every boxed document, was read in full (75 documents, about 10,300 words) and each gap's deduction was followed by hand.
3. The Paschal reckoning, Schedule A and the hints were checked against the documents.

Not checked: the 81 documents that bear on no Finding (read only where a chain passed through them), the interface itself in a browser, and real play time. Nothing here comes from watching a player.

## Findings, most serious first

### A. Leaks: a later twist arrives early

**A1. Ambrose's personal file gives away Finding VI during Finding II.** High.
Box 1 (after Finding I) brings the Post 7 faces, D among them. The lodge book says outright that Dr Ambrose left "veiled, toward the Liberty". A player who pins D as Ambrose, Lecturer in Jurisprudence, the Quillet gets the card confirmed and `file-ambrose` sent up. That file reads "Formerly SAULT: see the Nomenclatorial Register, entry 4417". So the kinship is known four Findings early, and before the typist twist of Finding V that is meant to come first. The Registrar's line on countersigning V ("You will now have need of entry 4417") then reveals nothing.
Fix options: hold `file-ambrose` back until Finding V is countersigned, as 4417 is held; or take the "Formerly SAULT" line out of the file and let 4417 carry it alone.

**A2. Subject D is settled in Finding IV, which leaves Finding VI with almost nothing to deduce.** Medium. Already on the open list, but the cause is structural: Schedule A's row for D at 19.00 can only be filled from the lodge book, so the player must identify D as Ambrose to finish IV. By Finding VI the gaps are: author (overdetermined: the hand match, Fenn's "wears a veil and teaches", cross-6, LINNET's report, her file), post (read off), D (known since IV), betrothed (known since V), house and younger child (read straight off the entry the Registrar names). VI is a reading exercise. That may be the intent for an emotional beat; if a deduction is wanted there, the hand match is the only candidate and it currently has four bypasses.

**A3. Nearly the whole case is open before Finding I is sent up.** Medium, a pacing matter.
An exhaustive clerk can hold 128 of 156 documents and 185 of 207 slips before sending Finding I. Every answer slip for Findings II to VII is markable by then except the house of Ambrose-Sault and Subjects C and D. What each countersignature releases:

| Countersigned | New documents |
|---|---|
| I | 3 (Box 1) |
| II | 0 |
| III | 0 |
| IV | 0 |
| V | entry 4417, and the notice if the card was on the counter |
| VI | 5 (Box 3) |

So Findings II, III and IV pay out nothing but the Registrar's note, and the reading load is all at the front: about 11,200 words reachable before Finding I against about 2,300 after. The evidence for the Finding V typist twist (the receipt, the information of Year 24, the service sheet and issue card of No. 14) is all reachable before Finding I. The only natural gate in the index is LINNET, whose word is first read in Finding V's own text.
This is a design choice more than a fault. If it is not the wanted one, the cheap lever is `gate` on a handful of index documents (the denunciation, the No. 14 sheets, the Paschal documents), now that a released card is announced.

### B. Contradictions a careful player will trip on

**B1. Hask's memorandum cannot have been written on the day Finding VII gives.** High, because it contradicts an answer.
The file on F was opened on 2 Tallow (Gribble's bench paper). The memorandum asking leave to open it gives as grounds: the curate who supplies the paper, the stall where the numbers are left, and the person Hask takes to be the author. It asks that F be given the Lamp file. But the pamphlet was first seized on 5 Tallow, the Committee referred it on 8 Tallow, and Hask's own minute of 3 Tallow says the Garrick house is the locus and the press is still to find. Uncle's letter of 16 Tallow has him still believing in Court ladies. A player who reasons from the memorandum's contents will date the opening after 8 Tallow and distrust the right answer.
Fix options: move the opening later (Gribble's first night would need a later Church day, and the Paschal sum survives any Sunday after Trinity); or have the memorandum rest on grounds Hask could hold on 2 Tallow (kinship from 4417, the evening habits) and drop the Lamp file request to a later red-pencil minute.

**B2. The state of the stone.** Medium. Finding III asks when the eighth edition was printed. Hask's schedule says the stone was "wet that afternoon and dry by morning" on 14 Tallow; Crake says he washed the forme that night; the seizure list of 18 Tallow enters the forme of Number Eight as "Wet". A player can fairly read the seizure as a printing on the 18th. Hask also could not know the stone's state on the 14th, the yard being entered on the 18th.

**B3. Who left the Ram first.** Low. Crake says of Gribble "he was there before me and he was there when I left". The slate has Gribble settled at a quarter past nine and Crake at half past. It muddies the one boundary Finding IV states (a quarter past nine).

### C. Difficulty and feedback

**C1. The Paschal reckoning holds the last reveal hostage.** Medium. It is the hardest puzzle in the game by a distance (three documents, two odd clauses, a weekday from the Rule, then the tape) and its one gap shares a part with F's name, post and the opener. The Registrar cannot confirm that F is the clerk until the arithmetic is right. Consider reordering the sentences so the date falls in the second part with the two places and the forger.

**C2. The Paschal documents are findable in Finding I and useless until Finding VII.** Low to medium. The allocation's particulars say "Dated by the Ecclesiastical calendar", which finds the Kalendar, then the Canon and the Letter, and puts a new instrument in the Concordance. An early player has a three-document sum with nothing to apply it to for six Findings.

**C3. Findings I and IV are each one part of six gaps.** Medium, I known. Neither gives a partial confirmation. IV also draws two of its gaps from 39 cover-name slips and is issued together with Schedule A, so it is the heaviest single send in the game with the least feedback.

**C4. The tray.** Medium, known. By the end there are 207 slips: 50 bodies (3 are answers), 49 cover names (7), 24 things (2). A gap filters by kind, which leaves up to 49 candidates.

### D. Dead or thin chains

**D1. Deductions with no payoff.** Low each, but they add up: the writer of the unsigned note (Tibbs, via No. 17: no gap checks it); Barnaby, Octavia and Dunmow (never inked); Jabez and Vetch; Subjects A, B and E (given by Hask, never inked); MAGPIE and CORNCRAKE (markable cover names with no answer anywhere). A player cannot tell these from live puzzles. A single late gap or a line in the ending for the note's writer would pay off the best of them.

**D2. Single sources.** Low. Sound, but each is one document deep: Canon laid finds the allocation by one word, read only in particulars (the trunk of Finding II, covered by a hint); the slip "Curate of St Vane's" can be marked in one document; Quode's name in one; the Paschal Letter by one phrase.

**D3. A shortcut I added this session.** Low. Filing "reader for the press" under the discharged list (to satisfy the dead-end search rule) lets a player reach Marl's name from the Press trades card without Crake's examination or the wage book. It is the same depth as the intended route and still needs the unsworn compositor matched to the man who declined the Oath, but my report that no refiling shortened a deduction was too strong.

**D4. The watch return of 12 Tallow** needs a date no document writes out ("on Friday", in a letter dated the Saturday before). It is corroboration only. Fine as an optional find; listed so that it is a decision.

### E. Hints

Three gaps have no hint that reaches them:

1. Finding IV: that C is Fenn and that D handed the copy to Nell. The only topic is Gribble.
2. Finding V: who the victim is and how to find the information of Year 24. The machine topic begins "look at what the information itself is made of", which assumes it is found.
3. Finding III: the lodging-house is never named.

## What holds up

- No Finding is stuck and no date is guessed at any milestone (the reach tests already hold this).
- Every answer has at least one honest route, and Findings II, III and V have good redundancy.
- Schedule A: all fourteen open cells are supported, each by a document that says where the party was at the hour.
- The Paschal sum is right and self-checking: the Letter of 1897 agrees with the Canon on every date it gives.
- Hask's schedule signposts the records well: who was examined, what was seized, how many letters were opened and how they are filed.
- LINNET is a clean gate: nothing finds those documents before Finding V names the word.
