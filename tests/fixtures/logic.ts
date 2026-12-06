import { DOCUMENTS, LEDGER_CELLS, LIKENESS_BY_ID, PERSON_BY_ID, RELATIONS, SECTIONS, SLIPS } from '../../src/lib/case/content';
import type { RecordClass, RepublicanDate } from '../../src/lib/case/types';
import * as logic from '../../src/lib/game/logic';
import { fillTokens, marksIn, playerTokens } from '../../src/lib/game/markup';

export const tokens = playerTokens('Ada', 'woman');

export function startedSave(): logic.Save {
	const save = logic.newSave();
	logic.startGame(save, 'Ada', 'woman');
	return save;
}

/** A file with the first three Findings countersigned, so that every class of record is cleared. */
export function clearedSave(): logic.Save {
	const save = startedSave();
	save.countersigned.push('s1', 's2', 's3');
	return save;
}

/** Everything the clerk can currently read, as plain lower-case text. */
function corpus(save: logic.Save): string {
	const papers = save.pulled.map((id) => {
		const document = DOCUMENTS.find((candidate) => candidate.id === id)!;
		return `${document.title}\n${document.body}\n${document.particulars}`;
	});
	const heads = SECTIONS.filter((section) => logic.issuedSections(save).includes(section.id)).map(
		(section) => section.text + (save.countersigned.includes(section.id) ? section.countersign : '')
	);
	// Normalised as the index normalises what is asked of it, so that "Looking-Glass" read is "looking glass" asked for.
	return logic.normaliseTerm(fillTokens([...papers, ...heads].join('\n'), tokens).replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g, '$1'));
}

const CLASSES: RecordClass[] = ['watch', 'examination', 'post', 'seizure'];

/**
 * Plays the file as an honest clerk would: marks every term in papers on the
 * desk, looks up only heads that appear in something already read, requisitions
 * only with slips in the tray, and writes an answer only when its slip is filed.
 * Returns the order in which papers reached the desk.
 */
export function playThrough(save: logic.Save): void {
	for (let round = 0; round < 60; round += 1) {
		const before = JSON.stringify([save.pulled, save.slips, save.names, save.countersigned, save.ledgerSigned, save.cards, save.strings]);

		for (const id of save.pulled) {
			logic.readDocument(save, id);
			const document = DOCUMENTS.find((candidate) => candidate.id === id)!;
			for (const likeness of document.likenesses ?? []) logic.pinLikeness(save, likeness);
			for (const mark of marksIn(`${document.body}\n${document.particulars}`)) logic.collectSlip(save, mark.slip, mark.text);
		}

		const readable = corpus(save);
		for (const document of DOCUMENTS) {
			if (document.source.type !== 'index') continue;
			for (const term of document.source.terms) {
				if (!readable.includes(logic.normaliseTerm(term))) continue;
				for (const found of logic.searchIndex(save, term).found) logic.pullDocument(save, found.id);
			}
		}

		const keys = save.slips.filter((id) => ['person', 'alias', 'place'].includes(SLIPS.find((slip) => slip.id === id)!.kind));
		const dates: (RepublicanDate | undefined)[] = [undefined, ...Array.from({ length: 30 }, (_, index) => ({ month: 9, day: index + 1 }))];
		for (const recordClass of CLASSES) {
			for (const first of keys) {
				logic.requisition(save, recordClass, [first]);
				for (const second of keys) logic.requisition(save, recordClass, [first, second]);
				for (const date of dates) logic.requisition(save, recordClass, [first], date);
			}
		}

		for (const card of save.cards) {
			if (card.locked) continue;
			const sitter = LIKENESS_BY_ID[card.likenesses[0]].person;
			const post = PERSON_BY_ID[sitter].post;
			const place = PERSON_BY_ID[sitter].places.find((candidate) => save.slips.includes(candidate));
			if (save.slips.includes(sitter) && save.slips.includes(post) && place) {
				card.name = sitter;
				card.post = post;
				card.place = place;
			}
		}
		logic.confirmBoard(save);

		const lockedCard = (person: string) => save.cards.find((card) => card.locked && logic.cardPerson(card) === person);
		for (const relation of RELATIONS) {
			const from = lockedCard(relation.from);
			const to = lockedCard(relation.to);
			if (from && to) logic.tieString(save, from.id, to.id, relation.type);
		}
		logic.confirmBoard(save);

		for (const section of SECTIONS) {
			if (!logic.issuedSections(save).includes(section.id) || save.countersigned.includes(section.id)) continue;
			for (const blank of section.blanks) {
				if (typeof blank.answer !== 'string' || save.slips.includes(blank.answer)) save.report[blank.id] = blank.answer;
			}
			logic.submitSection(save, section.id);
		}

		if (logic.ledgerIssued(save) && !save.ledgerSigned) {
			for (const cell of LEDGER_CELLS) {
				if (cell.state === 'open' && save.slips.includes(cell.answer!)) save.ledger[logic.ledgerKey(cell.row, cell.hour)] = cell.answer!;
			}
			logic.submitLedger(save);
		}

		const after = JSON.stringify([save.pulled, save.slips, save.names, save.countersigned, save.ledgerSigned, save.cards, save.strings]);
		if (before === after) return;
	}
}
