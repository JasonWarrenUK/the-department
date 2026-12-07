import { DOCUMENTS, DOCUMENT_BY_ID, LEDGER_CELLS, LEDGER_SECTION, LIKENESS_BY_ID, PERSON_BY_ID, RELATIONS, SECTIONS, SLIP_BY_ID } from '#lib/case/content/index.ts';
import { MONTHS, formatDate, toOldCalendar } from '#lib/case/calendar.ts';
import type { CaseDocument, RecordClass, RepublicanDate } from '#lib/case/types.ts';
import * as logic from '#lib/game/logic.ts';
import { fillTokens, marksIn, playerTokens, type Gender } from '#lib/game/markup.ts';

/**
 * Development tools: what a clerk could have on the desk at a given point in
 * the file, and how each thing would have been come by. Nothing here is a
 * rule of the game. It plays a scratch save forward the way the honest clerk
 * of the tests does, and keeps a note of the reason for every step.
 */

/** Where a word, a slip or a date was first met: a document's id, or `finding:<section>`. */
export type Sighting = string;

export type Origin =
	| { how: 'box'; box: number; after?: string }
	| { how: 'index'; term: string; seenIn: Sighting }
	| { how: 'record'; recordClass: RecordClass; keys: { slip: string; seenIn: Sighting }[]; date?: RepublicanDate; dateSeenIn?: Sighting }
	| { how: 'personal'; person: string }
	/** `relations` are the connections (indices into RELATIONS) confirmed on the Board when the sheet came up. */
	| { how: 'cross'; strings: number; relations: number[] }
	| { how: 'attachment'; parent: string }
	/** The Registrar's notice that a countersignature returned a withdrawn card already on the counter. */
	| { how: 'notice'; after: string };

export interface Search {
	term: string;
	seenIn: Sighting;
	finds: string[];
	/** Documents the head answers to that are still held back. */
	withdrawn: string[];
}

/**
 * A point in the file. `after: false` is the moment before the Finding is sent
 * up, with everything that could by then have been found. `after: true` is the
 * moment it is countersigned: the same, and whatever is sent down with the
 * countersignature, before anything is done with it.
 */
export interface Milestone {
	finding: number;
	after: boolean;
}

/**
 * Dates that a document gives without writing them out, so that a search of
 * its text does not find them: "on Friday", in a letter with a dateline.
 */
const IMPLIED_DATES: { document: string; date: RepublicanDate }[] = [{ document: 'post-verger', date: { month: 9, day: 12 } }];

export interface Reach {
	milestone: Milestone;
	/** Every document reachable, in the order it would reach the Desk. */
	documents: string[];
	origins: Record<string, Origin>;
	/** Each slip that can be filed, and the mention that says most of the name. */
	slips: { slip: string; mention: string; seenIn: Sighting }[];
	searches: Search[];
	/** Findings the walk could not get countersigned before the milestone. Should be empty. */
	stuck: string[];
	/** Records that could be had only by asking for a date no document gives. Should be empty. */
	guessed: string[];
}

const KEY_KINDS = ['person', 'alias', 'place'];

const plain = (markup: string): string => markup.replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g, '$1');

/** Whether a date is written out, in either calendar, somewhere in a text. */
function datePattern(date: RepublicanDate): RegExp {
	const old = toOldCalendar(date);
	const month = old.month.toLowerCase();
	return new RegExp(`\\b${date.day} ${MONTHS[date.month - 1].toLowerCase()}\\b|\\b${old.day}(st|nd|rd|th)? (of )?${month}\\b|\\b${month} ${old.day}\\b`);
}

/** Plays a scratch file forward to the point where the given Finding is about to be sent up. */
export function reach(milestone: Milestone, given: string, gender: Gender): Reach {
	const tokens = playerTokens(given, gender);
	const sim = logic.newSave();
	const origins: Record<string, Origin> = {};
	const slipSeen: Record<string, { mention: string; seenIn: Sighting }> = {};

	const note = (ids: string[], origin: Origin): void => {
		for (const id of ids) {
			const source = DOCUMENT_BY_ID[id].source;
			origins[id] ??= source.type === 'attachment' ? { how: 'attachment', parent: source.parent } : origin;
		}
	};

	logic.startGame(sim, given, gender);
	note([...sim.pulled], { how: 'box', box: 0 });

	// Normalised as the index normalises what is asked of it, so that "Looking-Glass" read is "looking glass" asked for.
	const textOf = (document: CaseDocument): string => logic.normaliseTerm(fillTokens(plain(`${document.title}\n${document.body}\n${document.particulars}`), tokens));
	const findingText = (sectionId: string): string => {
		const section = SECTIONS.find((candidate) => candidate.id === sectionId)!;
		return logic.normaliseTerm(section.text + (sim.countersigned.includes(sectionId) ? ` ${section.countersign}` : ''));
	};
	/** The first thing on the Desk in which a test passes. */
	const sighting = (test: (text: string) => boolean): Sighting | undefined => {
		const document = sim.pulled.find((id) => test(textOf(DOCUMENT_BY_ID[id])));
		if (document) return document;
		const finding = logic.issuedSections(sim).find((id) => test(findingText(id)));
		return finding ? `finding:${finding}` : undefined;
	};

	const guessed: string[] = [];
	const fillAndSend = (section: (typeof SECTIONS)[number]): void => {
		for (const blank of section.blanks) {
			if (typeof blank.answer !== 'string' || sim.slips.includes(blank.answer)) sim.report[blank.id] = blank.answer;
		}
		const verdict = logic.submitSection(sim, section.id);
		if (verdict.outcome !== 'countersigned') return;
		const notices = verdict.released.filter((id) => DOCUMENT_BY_ID[id].source.type === 'notice');
		note(notices, { how: 'notice', after: section.id });
		if (section.releasesBox !== undefined) note(verdict.released.filter((id) => !notices.includes(id)), { how: 'box', box: section.releasesBox, after: section.id });
	};

	let guessing = false;
	for (let round = 0; round < 80; round += 1) {
		const before = JSON.stringify([sim.pulled, sim.slips, sim.names, sim.countersigned, sim.ledgerSigned, sim.cards, sim.strings]);

		for (const id of sim.pulled) {
			logic.readDocument(sim, id);
			const document = DOCUMENT_BY_ID[id];
			for (const likeness of document.likenesses ?? []) logic.pinLikeness(sim, likeness);
			for (const mark of marksIn(`${document.body}\n${document.particulars}`)) {
				const fresh = !sim.slips.includes(mark.slip);
				logic.collectSlip(sim, mark.slip, mark.text);
				if (fresh) slipSeen[mark.slip] = { mention: mark.text, seenIn: id };
			}
		}

		for (const document of DOCUMENTS) {
			if (document.source.type !== 'index' || sim.pulled.includes(document.id)) continue;
			for (const term of document.source.terms) {
				const head = logic.normaliseTerm(term);
				const seenIn = sighting((text) => text.includes(head));
				if (!seenIn) continue;
				for (const found of logic.searchIndex(sim, term).found) note(logic.takeIndexCard(sim, found.id), { how: 'index', term, seenIn });
			}
		}

		const keys = sim.slips.filter((id) => KEY_KINDS.includes(SLIP_BY_ID[id].kind));
		for (const document of DOCUMENTS) {
			const source = document.source;
			if (source.type !== 'record' || sim.pulled.includes(document.id) || !logic.clearedClasses(sim).includes(source.recordClass)) continue;
			const mine = source.keys.filter((key) => keys.includes(key));
			const pairs = mine.flatMap((first, index) => mine.slice(index + 1).map((second) => [first, second]));
			const implied = IMPLIED_DATES.find((entry) => sim.pulled.includes(entry.document) && entry.date.month === source.date.month && entry.date.day === source.date.day);
			const dateSeenIn = sighting((text) => datePattern(source.date).test(text)) ?? implied?.document;
			// The plainest request first: one particular, then two, then the same with the date.
			const requests: { keys: string[]; date?: RepublicanDate }[] = [
				...mine.map((key) => ({ keys: [key] })),
				...pairs.map((pair) => ({ keys: pair })),
				// A date nobody has written down is tried only once there is nothing else left to do.
				...(dateSeenIn || guessing ? [...mine.map((key) => ({ keys: [key], date: source.date })), ...pairs.map((pair) => ({ keys: pair, date: source.date }))] : [])
			];
			for (const request of requests) {
				const answering = DOCUMENTS.filter(
					(other) =>
						other.source.type === 'record' &&
						other.source.recordClass === source.recordClass &&
						(!request.date || (other.source.date.month === request.date.month && other.source.date.day === request.date.day)) &&
						request.keys.every((key) => other.source.type === 'record' && other.source.keys.includes(key))
				);
				if (answering.length !== 1) continue;
				const had = [...sim.pulled];
				logic.requisition(sim, source.recordClass, request.keys, request.date);
				if (request.date && !dateSeenIn) guessed.push(document.id);
				note(
					sim.pulled.filter((id) => !had.includes(id)),
					{
						how: 'record',
						recordClass: source.recordClass,
						keys: request.keys.map((slip) => ({ slip, seenIn: slipSeen[slip].seenIn })),
						date: request.date,
						dateSeenIn: request.date ? dateSeenIn : undefined
					}
				);
				break;
			}
		}

		for (const card of sim.cards) {
			if (card.locked) continue;
			const sitter = LIKENESS_BY_ID[card.likenesses[0]].person;
			const person = PERSON_BY_ID[sitter];
			const place = person.places.find((candidate) => sim.slips.includes(candidate));
			if (sim.slips.includes(sitter) && sim.slips.includes(person.post) && place) Object.assign(card, { name: sitter, post: person.post, place });
		}
		const lockedRelation = (index: number): boolean => {
			const relation = RELATIONS[index];
			const personOf = (cardId: string): string | undefined => {
				const card = sim.cards.find((candidate) => candidate.id === cardId);
				return card?.locked ? logic.cardPerson(card) : undefined;
			};
			return sim.strings.some((string) => {
				if (!string.locked || string.type !== relation.type) return false;
				const ends = [personOf(string.from), personOf(string.to)];
				return ends.includes(relation.from) && ends.includes(relation.to);
			});
		};
		const confirm = (): void => {
			const confirmation = logic.confirmBoard(sim);
			confirmation.persons.forEach((person) => note([`file-${person}`].filter((id) => sim.pulled.includes(id)), { how: 'personal', person }));
			for (const sheet of confirmation.sheets) {
				const source = DOCUMENT_BY_ID[sheet].source;
				const relations = RELATIONS.map((_, index) => index).filter((index) => lockedRelation(index));
				if (source.type === 'cross') note([sheet], { how: 'cross', strings: source.strings, relations });
			}
			note(confirmation.files, { how: 'personal', person: '' });
		};
		confirm();
		const lockedCard = (person: string): logic.Card | undefined => sim.cards.find((card) => card.locked && logic.cardPerson(card) === person);
		for (const relation of RELATIONS) {
			const from = lockedCard(relation.from);
			const to = lockedCard(relation.to);
			if (from && to) logic.tieString(sim, from.id, to.id, relation.type);
		}
		confirm();

		// Only the Findings before the milestone are sent up; the one named is left on the Desk.
		for (const [index, section] of SECTIONS.entries()) {
			if (index >= milestone.finding || !logic.issuedSections(sim).includes(section.id) || sim.countersigned.includes(section.id)) continue;
			fillAndSend(section);
		}
		// The Finding after the one Schedule A comes with is not issued until the Schedule is signed.
		const ledgerDue = milestone.finding > SECTIONS.findIndex((section) => section.id === LEDGER_SECTION);
		if (ledgerDue && logic.ledgerIssued(sim) && !sim.ledgerSigned) {
			for (const cell of LEDGER_CELLS) {
				if (cell.state === 'open' && sim.slips.includes(cell.answer!)) sim.ledger[logic.ledgerKey(cell.row, cell.hour)] = cell.answer!;
			}
			logic.submitLedger(sim);
		}

		const after = JSON.stringify([sim.pulled, sim.slips, sim.names, sim.countersigned, sim.ledgerSigned, sim.cards, sim.strings]);
		if (before !== after) guessing = false;
		else if (guessing) break;
		else guessing = true;
	}

	// The countersignature itself, and what comes down with it. Nothing is done with what comes down.
	if (milestone.after && SECTIONS[milestone.finding]) fillAndSend(SECTIONS[milestone.finding]);

	// Every head of the card index that the clerk has now seen written somewhere, and what it would turn up.
	const searches = new Map<string, Search>();
	for (const document of DOCUMENTS) {
		if (document.source.type !== 'index') continue;
		for (const term of document.source.terms) {
			const head = logic.normaliseTerm(term);
			if (searches.has(head)) continue;
			const seenIn = sighting((text) => text.includes(head));
			if (!seenIn) continue;
			const result = logic.searchIndex(structuredClone(sim), term);
			searches.set(head, { term, seenIn, finds: result.found.map((found) => found.id), withdrawn: result.withdrawn.map((found) => found.id) });
		}
	}

	return {
		milestone,
		documents: [...sim.pulled],
		origins,
		slips: sim.slips.map((slip) => ({ slip, ...slipSeen[slip] })),
		searches: [...searches.values()].filter((search) => search.finds.length + search.withdrawn.length > 0).sort((a, b) => a.term.localeCompare(b.term)),
		stuck: SECTIONS.slice(0, milestone.finding + (milestone.after ? 1 : 0)).map((section) => section.id).filter((id) => !sim.countersigned.includes(id)),
		guessed
	};
}

/** The documents a document was reached through, nearest first. */
export function parentsOf(origin: Origin | undefined): Sighting[] {
	if (!origin) return [];
	if (origin.how === 'index') return [origin.seenIn];
	if (origin.how === 'attachment') return [origin.parent];
	if (origin.how === 'record') return [...origin.keys.map((key) => key.seenIn), ...(origin.dateSeenIn ? [origin.dateSeenIn] : [])];
	return [];
}

const titleOf = (sighting: Sighting): string => {
	if (sighting.startsWith('finding:')) return `Finding ${SECTIONS.find((section) => section.id === sighting.slice(8))?.numeral ?? ''}`;
	return DOCUMENT_BY_ID[sighting]?.title ?? sighting;
};

/** One step, in words: how a document came to the Desk. */
export function describe(origin: Origin | undefined, label: (slip: string) => string): string {
	if (!origin) return 'no reason recorded';
	switch (origin.how) {
		case 'box':
			return origin.after ? `sent down in Box ${origin.box} when Finding ${SECTIONS.find((section) => section.id === origin.after)?.numeral} was countersigned` : `in Box ${origin.box}, on the Desk from the start`;
		case 'index':
			return `card index, under "${origin.term}", a head written in ${titleOf(origin.seenIn)}`;
		case 'record': {
			const keys = origin.keys.map((key) => `${label(key.slip)} (marked in ${titleOf(key.seenIn)})`);
			const date = origin.date ? [`${formatDate(origin.date)} (${origin.dateSeenIn ? `given in ${titleOf(origin.dateSeenIn)}` : 'given in no document reached'})`] : [];
			return `requisition, class "${origin.recordClass}", for ${[...keys, ...date].join(' + ')}`;
		}
		case 'personal':
			return 'personal file, sent up when the person was established on the Board';
		case 'cross':
			return `cross-index sheet, sent up when ${origin.strings} Strings were confirmed`;
		case 'attachment':
			return `pinned to ${titleOf(origin.parent)}`;
		case 'notice':
			return `the Registrar's notice when Finding ${SECTIONS.find((section) => section.id === origin.after)?.numeral} was countersigned, a withdrawn card being on the counter`;
	}
}

/** The whole chain back to a box, one step to a line, the first step first. */
export function chainOf(found: Reach, documentId: Sighting, label: (slip: string) => string): string[] {
	const steps: string[] = [];
	const visited = new Set<string>();
	const walk = (id: Sighting): void => {
		if (visited.has(id) || id.startsWith('finding:')) return;
		visited.add(id);
		const origin = found.origins[id];
		for (const parent of parentsOf(origin)) walk(parent);
		steps.push(`${titleOf(id)}: ${describe(origin, label)}`);
	};
	walk(documentId);
	return steps;
}

/** What has to be true of a file before a set of documents could be on its Desk. */
export interface Needs {
	/** The documents themselves and every document they were reached through, in the order they would arrive. */
	documents: string[];
	/** Persons who must be established on the Board. */
	persons: string[];
	/** Connections (indices into RELATIONS) that must be confirmed. */
	relations: number[];
	/** How many Findings, counting from the first, must be countersigned. */
	findings: number;
	ledger: boolean;
}

/** Works back from the documents wanted to everything that normal play would have had to do first. */
export function needsOf(found: Reach, wanted: string[], stand = false): Needs {
	const documents = new Set<string>();
	const persons = new Set<string>();
	const relations = new Set<number>();
	let findings = 0;
	let ledger = false;
	const seen = Object.fromEntries(found.slips.map((entry) => [entry.slip, entry.seenIn]));
	const ledgerIndex = SECTIONS.findIndex((section) => section.id === LEDGER_SECTION);

	const slip = (id: string): void => {
		if (seen[id]) document(seen[id]);
	};
	const person = (id: string): void => {
		if (persons.has(id)) return;
		persons.add(id);
		const details = PERSON_BY_ID[id];
		[id, details.post, details.places.find((place) => seen[place])].forEach((needed) => needed && slip(needed));
		const face = found.documents.find((candidate) => DOCUMENT_BY_ID[candidate].likenesses?.some((likeness) => LIKENESS_BY_ID[likeness].person === id));
		if (face) document(face);
	};
	const sections = (count: number): void => {
		if (count <= findings) return;
		const from = findings;
		findings = count;
		for (const section of SECTIONS.slice(from, count)) for (const blank of section.blanks) if (typeof blank.answer === 'string') slip(blank.answer);
		// A Finding after the one Schedule A comes with is not issued until the Schedule is signed.
		if (count > ledgerIndex + 1) schedule();
	};
	const schedule = (): void => {
		if (ledger) return;
		ledger = true;
		for (const cell of LEDGER_CELLS) if (cell.state === 'open') slip(cell.answer!);
	};
	function document(id: Sighting): void {
		if (id.startsWith('finding:') || documents.has(id) || !found.origins[id]) return;
		documents.add(id);
		const origin = found.origins[id];
		parentsOf(origin).forEach(document);
		if (origin.how === 'personal' && origin.person) person(origin.person);
		if (origin.how === 'cross') {
			for (const index of origin.relations) {
				relations.add(index);
				person(RELATIONS[index].from);
				person(RELATIONS[index].to);
			}
		}
		if ((origin.how === 'box' || origin.how === 'notice') && origin.after) sections(SECTIONS.findIndex((section) => section.id === origin.after) + 1);
		// A record waits on the Finding that clears its class, and a document held back from the card index on its gate.
		if (origin.how === 'record') sections(SECTIONS.findIndex((section) => section.clears?.includes(origin.recordClass)) + 1);
		const source = DOCUMENT_BY_ID[id].source;
		if (origin.how === 'index' && source.type === 'index' && source.gate) sections(SECTIONS.findIndex((section) => section.id === source.gate) + 1);
	}
	wanted.forEach(document);
	// To stand at the milestone itself, every Finding before it is countersigned, whether or not anything came down with it.
	if (stand) {
		sections(found.milestone.finding + (found.milestone.after ? 1 : 0));
		if (found.milestone.finding > ledgerIndex) schedule();
	}

	return {
		documents: found.documents.filter((id) => documents.has(id)),
		persons: [...persons],
		relations: [...relations],
		findings,
		ledger
	};
}

export interface Brought {
	documents: number;
	slips: number;
	findings: number;
	persons: number;
	connections: number;
	/** Documents that the replay could not come by and that were put in the Cabinet outright. Should be empty. */
	forced: string[];
}

/**
 * Brings a real save up to the point where the wanted documents are in the
 * Filing Cabinet, by doing what a clerk would have done to get them: the
 * searches, the requisitions, the cards established, the connections
 * confirmed and the Findings countersigned. Only the slips those steps need
 * are filed, unless `allSlips` asks for every slip the wanted documents give.
 * With `stand`, the save is also left standing at the milestone itself, every
 * Finding before it countersigned. Nothing is marked as read.
 */
export function bring(save: logic.Save, found: Reach, wanted: string[], allSlips: boolean, stand = false): Brought {
	const needs = needsOf(found, wanted, stand);
	const mentions = Object.fromEntries(found.slips.map((entry) => [entry.slip, entry]));
	const had = { documents: save.pulled.length, slips: save.slips.length, findings: save.countersigned.length };
	const established = (person: string): logic.Card | undefined => save.cards.find((card) => card.locked && logic.cardPerson(card) === person);
	const before = { persons: needs.persons.filter(established).length, connections: save.strings.filter((string) => string.locked).length };
	/** Files a slip once the document it was first marked in is in the Cabinet. */
	const file = (slip: string): boolean => {
		if (save.slips.includes(slip)) return true;
		const entry = mentions[slip];
		if (!entry || !save.pulled.includes(entry.seenIn)) return false;
		logic.collectSlip(save, slip, entry.mention);
		return true;
	};
	const onDesk = (sighting: Sighting | undefined): boolean => !sighting || sighting.startsWith('finding:') || save.pulled.includes(sighting);

	for (let round = 0; round < 60; round += 1) {
		const state = JSON.stringify([save.pulled, save.countersigned, save.ledgerSigned, save.cards, save.strings]);

		for (const id of needs.documents) {
			if (save.pulled.includes(id)) continue;
			const origin = found.origins[id];
			if (origin.how === 'box' && !origin.after) logic.pullDocument(save, id);
			// A notice comes only if a card it answers for is on the counter when the Finding is countersigned.
			if (origin.how === 'notice') {
				for (const held of DOCUMENTS) if (held.source.type === 'index' && held.source.gate === origin.after && held.source.box === undefined) logic.searchIndex(save, held.source.terms[0]);
			}
			if (origin.how === 'index' && onDesk(origin.seenIn)) {
				logic.searchIndex(save, origin.term);
				logic.takeIndexCard(save, id);
			}
			if (origin.how === 'record' && origin.keys.every((key) => file(key.slip)) && onDesk(origin.dateSeenIn)) {
				logic.requisition(save, origin.recordClass, origin.keys.map((key) => key.slip), origin.date);
			}
		}

		for (const person of needs.persons) {
			if (established(person)) continue;
			const details = PERSON_BY_ID[person];
			for (const id of save.pulled) for (const likeness of DOCUMENT_BY_ID[id].likenesses ?? []) if (LIKENESS_BY_ID[likeness].person === person) logic.pinLikeness(save, likeness);
			const card = save.cards.find((candidate) => !candidate.locked && logic.cardSitter(candidate) === person);
			const place = details.places.find((candidate) => file(candidate));
			if (card && file(person) && file(details.post) && place) Object.assign(card, { name: person, post: details.post, place });
		}
		logic.confirmBoard(save);
		for (const index of needs.relations) {
			const relation = RELATIONS[index];
			const from = established(relation.from);
			const to = established(relation.to);
			const tied = from && to && save.strings.some((string) => string.type === relation.type && [string.from, string.to].includes(from.id) && [string.from, string.to].includes(to.id));
			if (from && to && !tied) logic.tieString(save, from.id, to.id, relation.type);
		}
		logic.confirmBoard(save);

		for (const section of SECTIONS.slice(0, needs.findings)) {
			if (!logic.issuedSections(save).includes(section.id) || save.countersigned.includes(section.id)) continue;
			for (const blank of section.blanks) if (typeof blank.answer !== 'string' || file(blank.answer)) save.report[blank.id] = blank.answer;
			logic.submitSection(save, section.id);
		}
		if (needs.ledger && logic.ledgerIssued(save) && !save.ledgerSigned) {
			for (const cell of LEDGER_CELLS) if (cell.state === 'open' && file(cell.answer!)) save.ledger[logic.ledgerKey(cell.row, cell.hour)] = cell.answer!;
			logic.submitLedger(save);
		}

		if (state === JSON.stringify([save.pulled, save.countersigned, save.ledgerSigned, save.cards, save.strings])) break;
	}

	const forced = needs.documents.filter((id) => !save.pulled.includes(id));
	forced.forEach((id) => logic.pullDocument(save, id));
	if (allSlips) {
		for (const id of wanted) {
			const document = DOCUMENT_BY_ID[id];
			for (const mark of marksIn(`${document.body}\n${document.particulars}`)) logic.collectSlip(save, mark.slip, mark.text);
		}
	}
	return {
		documents: save.pulled.length - had.documents,
		slips: save.slips.length - had.slips,
		findings: save.countersigned.length - had.findings,
		persons: needs.persons.filter(established).length - before.persons,
		connections: save.strings.filter((string) => string.locked).length - before.connections,
		forced
	};
}

/**
 * A save standing at the milestone and no further: the file begun again by the
 * same clerk and brought to the milestone by replaying the play that leads
 * there. Documents read before stay read if they are still in the Cabinet, and
 * the settings are kept. Everything else the clerk had done is set aside.
 */
export function rollBack(save: logic.Save, found: Reach): { save: logic.Save; brought: Brought; removed: number; added: number } {
	const fresh = logic.newSave();
	logic.startGame(fresh, save.clerk.given, save.clerk.gender);
	fresh.settings = { ...save.settings };
	fresh.seen = [...save.seen];
	const brought = bring(fresh, found, found.documents, false, true);
	fresh.read = save.read.filter((id) => fresh.pulled.includes(id));
	return {
		save: fresh,
		brought,
		removed: save.pulled.filter((id) => !fresh.pulled.includes(id)).length,
		added: fresh.pulled.filter((id) => !save.pulled.includes(id)).length
	};
}
