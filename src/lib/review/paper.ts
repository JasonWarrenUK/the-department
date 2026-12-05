import { DOCUMENT_BY_ID } from '#lib/case/content/index.ts';
import type { CaseDocument } from '#lib/case/types.ts';
import type { Save } from '#lib/game/logic.ts';
import { paperSourceOf, type Register } from './hands';

/**
 * The paper a document is on, as chosen in the review: its stock, its watermark and what has been done to it. The
 * lists hold only what the player has met, and say what can be seen of a paper and never whose it is. Anything the
 * lists lack is put in words (`also`).
 */
export interface PaperChoice {
	stock: string;
	watermark: string;
	wear: string[];
	also: string;
}

const PLAIN = 'plain';
export const NO_WATERMARK = 'none';

/** Each stock as it is listed, by its id. A test holds this to the documents. */
export const STOCK_LABELS: Record<string, string> = {
	[PLAIN]: 'plain paper',
	issue: 'Department issue paper',
	'canon-laid': 'Canon laid',
	'cream-laid': 'heavy cream laid',
	flimsy: 'copy-flimsy',
	foolscap: 'examination foolscap, ruled',
	ledger: 'ledger leaf, ruled',
	registry: 'Registry stock',
	'requisition-back': 'back of a printed coal requisition',
	'watch-blue': 'Watch issue, blue-lined',
	wove: 'wove'
};

/** The watermark a stock carries. Every other stock has none. */
const WATERMARKS: Record<string, string> = { 'canon-laid': 'a bell' };

/** What has been done to a sheet, as it is listed. */
export const WEAR_LABELS: Record<string, string> = {
	'torn-top': 'torn across the top',
	'cut-top': 'top cut away',
	'crest-cut': 'crest cut away',
	penknife: 'cut from a book with a penknife',
	stained: 'water-stained',
	folded: 'folded in four',
	scraped: 'arms scraped off',
	pinned: 'something pinned to it'
};

const stockOf = (register: Register, document: CaseDocument): string => {
	const source = paperSourceOf(register, document)?.stock?.id;
	return document.stock ?? (source && STOCK_LABELS[source] ? source : PLAIN);
};

/** The paper a document is on now. */
export function paperNow(register: Register, document: CaseDocument): PaperChoice {
	const stock = stockOf(register, document);
	return { stock: STOCK_LABELS[stock] ?? STOCK_LABELS[PLAIN], watermark: WATERMARKS[stock] ?? NO_WATERMARK, wear: (document.wear ?? []).map((mark) => WEAR_LABELS[mark]), also: '' };
}

export interface PaperLists {
	stocks: string[];
	watermarks: string[];
	wear: string[];
}

/** The stocks, watermarks and wear met in what has been read, and on this document. */
export function papersKnown(save: Save, register: Register, document: CaseDocument): PaperLists {
	const met = [document, ...save.read.flatMap((id) => DOCUMENT_BY_ID[id] ?? [])].map((read) => paperNow(register, read));
	const sorted = (words: string[]): string[] => [...new Set(words)].sort((a, b) => a.localeCompare(b, 'en-GB'));
	return {
		stocks: sorted([STOCK_LABELS[PLAIN], ...met.map(({ stock }) => stock)]),
		watermarks: [NO_WATERMARK, ...sorted(met.map(({ watermark }) => watermark).filter((mark) => mark !== NO_WATERMARK))],
		wear: sorted(met.flatMap(({ wear }) => wear))
	};
}

/** A choice of paper in words, which is all that is saved. */
export function describePaper({ stock, watermark, wear, also }: PaperChoice): string {
	const words = also.trim().replace(/\s+/g, ' ');
	return [stock, `watermark: ${watermark}`, ...[...wear].sort(), ...(words ? [`also: ${words}`] : [])].join('; ');
}

/** The choice that a saved description stands for, or nothing if the lists no longer hold it. */
export function paperFrom(described: string, lists: PaperLists): PaperChoice | undefined {
	const [, main, also = ''] = /^(.*?)(?:; also: (.*))?$/.exec(described) ?? [];
	const [stock, watermark = '', ...wear] = (main ?? '').split('; ');
	const choice = { stock, watermark: watermark.replace('watermark: ', ''), wear, also };
	return lists.stocks.includes(stock) && lists.watermarks.includes(choice.watermark) && wear.every((mark) => lists.wear.includes(mark)) ? choice : undefined;
}
