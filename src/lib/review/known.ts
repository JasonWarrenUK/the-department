import { handLabel, type Hand } from './hands';
import { UNKNOWN_HAND } from './hand-names';

/** What a paper's source is called until the player could know it. */
export const UNKNOWN_SOURCE = 'an unknown source';

/** What the player could see of a document's hands when they reviewed it: each hand's label and the name it went by, in the words shown. */
export type Known = Record<string, string>;

export interface NewDetail {
	label: string;
	was: string;
	now: string;
}

export const knownOf = (credits: { hand: Hand; name: string }[]): Known => Object.fromEntries(credits.map(({ hand, name }) => [handLabel(hand), name]));

/** Whether a name says no more than another did: nothing at all, or only the start of it, as an initial is of a given name. A new game is not a discovery. */
const saysNoMore = (now: string, was: string): boolean => now === UNKNOWN_HAND || now === UNKNOWN_SOURCE || was.startsWith(now.replace(/\.$/, ''));

/**
 * What has come to light since a review. Only a hand that was on the sheet then and still is can have: one added or
 * taken away is a change to the document and not something the player has found out.
 */
export function newDetails(was: Known | undefined, now: Known): NewDetail[] {
	return Object.entries(was ?? {}).flatMap(([label, name]) => (now[label] !== undefined && !saysNoMore(now[label], name) ? [{ label, was: name, now: now[label] }] : []));
}
