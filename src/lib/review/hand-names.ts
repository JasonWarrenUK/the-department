import { nameLevel, type NameLevel } from '#lib/case/content/index.ts';
import { identify, knownLevel, slipLabelFor, type Save } from '#lib/game/logic.ts';
import { addedLine, marksIn, slipLabel, type PlayerTokens } from '#lib/game/markup.ts';
import { shortName, type Author, type Hand } from './hands';

/** What a hand that gives no name is called. */
export const UNKNOWN_HAND = 'an unknown hand';

/** Which hand wrote a line: an annotator, told by the mark that begins it, or the author. */
function handOfLine(line: string): Hand {
	const added = addedLine(line);
	return added ? `added:${added.by}` : 'body';
}

/**
 * The marked words on the lines of one hand: what that hand itself puts down, such as a signature or a set of
 * initials. The maker of a sheet's marks puts down no lines of their own; what names them is an imprint or a
 * heading anywhere on it, so every mark on the sheet is theirs to be read for.
 */
export function marksOfHand(body: string, hand: Hand): { slip: string; text: string }[] {
	if (hand === 'maker') return marksIn(body);
	return body
		.split('\n')
		.map((line) => line.trim())
		.filter((line) => handOfLine(line) === hand)
		.flatMap((line) => marksIn(line));
}

/**
 * Who wrote a hand, named as far as the clerk can know it from the document and from what they have gathered,
 * by the same logic as a slip in the tray: a person is named as much as the clerk has marked (surname, then
 * initial, then given name) and as much as this hand gives; a cover name or set of initials stays what it is
 * until the clerk has joined it to a person, or the Registrar has inked the identity; and a hand that gives
 * no name is an unknown hand. An institution or a voice is named by what it is.
 */
export function handName(save: Save, tokens: PlayerTokens, author: Author, hand: Hand, body: string): string {
	const { person } = author;
	const aliases = author.aliases ?? [];
	if (!person && aliases.length === 0) return author.name ?? shortName(author.who);
	const marks = marksOfHand(body, hand);
	if (person) {
		const named = marks.filter((mark) => mark.slip === person);
		if (named.length > 0) {
			// The clerk has read the name on the hand itself, whether or not it has been marked.
			const level = Math.max(knownLevel(save, person), ...named.map((mark) => nameLevel(person, mark.text))) as NameLevel;
			return level > knownLevel(save, person) ? slipLabel(person, tokens, level) : slipLabelFor(save, tokens, person);
		}
	}
	const known = aliases.filter((alias) => marks.some((mark) => mark.slip === alias));
	if (person && known.some((alias) => identify(save, alias)?.is === person)) return slipLabelFor(save, tokens, person);
	if (known.length > 0) return known.map((alias) => slipLabel(alias, tokens)).join(' / ');
	return UNKNOWN_HAND;
}
