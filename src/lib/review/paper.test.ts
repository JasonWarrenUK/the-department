import { describe, expect, it } from 'vitest';
import { REGISTER } from '../../../docs/SPOILERS-authors';
import { DOCUMENT_BY_ID, DOCUMENTS } from '#lib/case/content/index.ts';
import { newSave, type Save } from '#lib/game/logic.ts';
import { describePaper, NO_WATERMARK, paperFrom, paperNow, papersKnown, STOCK_LABELS, WEAR_LABELS } from './paper';

const reading = (...ids: string[]): Save => ({ ...newSave(), read: ids });

describe('choosing the paper a document is on', () => {
	it('has words for every stock and wear a document has', () => {
		for (const { id, stock, wear } of DOCUMENTS) {
			if (stock) expect(STOCK_LABELS[stock], id).toBeTruthy();
			for (const mark of wear ?? []) expect(WEAR_LABELS[mark], id).toBeTruthy();
		}
	});

	it('finds the paper of every document again from its words', () => {
		for (const document of DOCUMENTS) {
			const lists = papersKnown(reading(document.id), REGISTER, document);
			const now = paperNow(REGISTER, document);
			expect(paperFrom(describePaper(now), lists), document.id).toEqual({ ...now, wear: [...now.wear].sort() });
			const also = { ...now, wear: [], also: 'gilt edge; also: a seal' };
			expect(paperFrom(describePaper(also), lists), document.id).toEqual(also);
		}
	});

	it('lists only papers, watermarks and wear that have been met', () => {
		const tibbs = DOCUMENT_BY_ID['tibbs-note'];
		const now = paperNow(REGISTER, tibbs);
		const lists = papersKnown(reading('tibbs-note'), REGISTER, tibbs);
		expect(lists.stocks.filter((stock) => ![now.stock, STOCK_LABELS.plain].includes(stock))).toEqual([]);
		expect(lists.watermarks).toEqual([NO_WATERMARK]);
		expect(lists.wear).toEqual(now.wear);
		expect(paperFrom('moonlight; watermark: none', lists)).toBeUndefined();
	});
});
