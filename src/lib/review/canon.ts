import { DOCUMENTS, PERSON_NAMES, SLIPS, UI_TEXT } from '#lib/case/content/index.ts';
import type { CaseDocument, Slip } from '#lib/case/types.ts';
import { slipLabelFor, type Save } from '#lib/game/logic.ts';
import { fillTokens, marksIn, type PlayerTokens } from '#lib/game/markup.ts';
import { plainMarkup } from './items';

/** A name in the canon, shown only as far as the player could know it. */
export interface CanonItem {
	/** The slip's id, for the page to send when a name is changed. Never shown and never saved. */
	slip: string;
	group: string;
	name: string;
	/** Other words for it in what has been read. */
	forms: string[];
	/** Every line that names it, in what has been read. */
	places: { title: string; line: string }[];
	/** Whether a new name can be put everywhere at once. Any other is kept as a request. */
	direct: boolean;
}

/** What has been said of a name. Words only: an id could give away who or what something is. */
export interface CanonEntry {
	status: 'verified' | 'requested' | 'renamed';
	group: string;
	/** The name as it stands. */
	name: string;
	/** For a request: the name wanted. For a name that has been changed: what it was. */
	now?: string;
	was?: string;
	note?: string;
	updated: string;
}

/** The only characters a new name may have. It is written into the game's own source, so nothing that means anything there is let through. */
export const NAME_PATTERN = /^[A-Za-z0-9À-ÖØ-öø-ÿ][A-Za-z0-9À-ÖØ-öø-ÿ '&(),.-]{0,78}[A-Za-z0-9À-ÖØ-öø-ÿ).']$/;

const bare = (text: string): string => text.toLowerCase().replace(/^the /, '');
const markup = (document: CaseDocument): string => `${document.body}\n${document.particulars}\n${document.docket ?? ''}`;
const prose = DOCUMENTS.map((document) => plainMarkup(document.body)).join('\n');
const words = (text: string): string[] => text.match(/[A-Za-z]+/g) ?? [];
const surnames = new Set(Object.values(PERSON_NAMES).map((name) => name.surname));

/**
 * Whether a name is plain enough to be changed by search alone. A person's name is tangled up in initials, houses
 * and the spelling of clues; a post is a common noun; and a single word may be one that is also used in its
 * ordinary sense.
 */
export function canRename(slip: Slip): boolean {
	if (!['thing', 'body', 'place'].includes(slip.kind) || /^(house|machine)-/.test(slip.id) || /^house of|\{/.test(slip.label)) return false;
	if (words(slip.label).some((word) => surnames.has(word))) return false;
	if (words(slip.label).length > 1) return true;
	return slip.kind === 'place' && !new RegExp(`\\b${slip.label.toLowerCase()}\\b`).test(prose);
}

/** Descriptions and loose given names are not names of anything until the player has worked out whose. */
const isName = (slip: Slip): boolean => !/^[dg]-/.test(slip.id);

/** Every name met in what the player has read, by the same gate as the documents in review. */
export function canonItems(save: Save, tokens: PlayerTokens): CanonItem[] {
	const read = DOCUMENTS.filter((document) => save.read.includes(document.id));
	const seenText = read.map((document) => plainMarkup(markup(document))).join('\n').toLowerCase();
	return SLIPS.filter(isName).flatMap((slip): CanonItem[] => {
		const mentions = read.flatMap((document) => marksIn(markup(document)).filter((mark) => mark.slip === slip.id).map((mark) => fillTokens(mark.text, tokens)));
		if (mentions.length === 0) return [];
		// A slip's own words may say more than anything read so far. They are shown once filed or met.
		const label = save.slips.includes(slip.id) ? slipLabelFor(save, tokens, slip.id) : slip.kind !== 'person' && seenText.includes(slip.label.toLowerCase()) ? slip.label : undefined;
		const name = label ?? mentions[0];
		const forms = [...new Map(mentions.filter((mention) => !bare(mention).includes(bare(name))).map((mention) => [bare(mention), mention])).values()];
		const places = read.flatMap((document) =>
			markup(document)
				.split('\n')
				.filter((line) => line.includes(`[[${slip.id}|`) || (slip.kind !== 'person' && bare(name).includes(' ') && plainMarkup(line).toLowerCase().includes(bare(name))))
				.map((line) => ({ title: document.title, line: fillTokens(plainMarkup(line), tokens) }))
		);
		return [{ slip: slip.id, group: UI_TEXT.terms.slipKinds[slip.kind], name, forms, places, direct: label !== undefined && canRename(slip) }];
	});
}

/** What has been said of a name. One that has filled out since is no longer the name that was looked at. */
export const entryFor = (entries: CanonEntry[], item: CanonItem): CanonEntry | undefined => entries.find((entry) => entry.group === item.group && entry.name === item.name);
