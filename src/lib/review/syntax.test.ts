import { describe, expect, it } from 'vitest';
import * as fixtures from '../../../tests/fixtures/markup';
import { PARSED, PARSED_IS_COMPLETE, fillTokens, parseBody, type Block } from '#lib/game/markup.ts';
import { annotatorsIn } from './hands';
import { plainMarkup } from './items';
import { SYNTAX_MARKS } from './syntax';

/** What a piece of markup parses to, as `block:`, `kind:`, `tone:` and `segment:` tags. */
function tagsOf(markup: string): Set<string> {
	const tags = new Set<string>();
	const blocks: Block[] = parseBody(markup, fixtures.tokens);
	for (const block of blocks) {
		tags.add(`block:${block.type}`);
		for (const line of block.lines) {
			tags.add(`kind:${line.kind}`);
			if (line.tone) tags.add(`tone:${line.tone}`);
			for (const segment of line.segments) tags.add(`segment:${segment.type}`);
		}
	}
	return tags;
}

describe("the list of marks shown beneath a document in the writing review", () => {
	it('is held to a parser that has named everything it can produce', () => {
		expect(PARSED_IS_COMPLETE).toBe(true);
	});

	it('gives every mark a source that parses to what the list says it covers', () => {
		for (const entry of SYNTAX_MARKS) {
			const tags = tagsOf(entry.source);
			for (const covered of entry.covers) expect(tags.has(covered), `${entry.review} should give ${covered}`).toBe(true);
		}
	});

	it('shows a mark in the form the review itself writes it', () => {
		for (const entry of SYNTAX_MARKS) expect(plainMarkup(entry.source), entry.review).toBe(entry.review);
	});

	it('fills in the marks that are filled in and not parsed', () => {
		for (const entry of SYNTAX_MARKS.filter((candidate) => candidate.covers.length === 0)) expect(fillTokens(entry.source, fixtures.tokens), entry.review).not.toBe(entry.source);
	});

	it('leaves no kind of mark out: everything the parser can produce is covered by some entry', () => {
		const covered = new Set(SYNTAX_MARKS.flatMap((entry) => entry.covers));
		// Plain text is no mark, and a marked word is not something Jason types: the review leaves those marks off and they are put back when a correction is applied.
		const required = [
			...PARSED.segments.filter((name) => name !== 'text' && name !== 'slip').map((name) => `segment:${name}`),
			...PARSED.kinds.filter((name) => name !== 'plain').map((name) => `kind:${name}`),
			...PARSED.tones.map((name) => `tone:${name}`),
			...PARSED.blocks.filter((name) => name !== 'p').map((name) => `block:${name}`)
		];
		expect(required.filter((tag) => !covered.has(tag))).toEqual([]);
	});

	it('says of every mark whether it is an annotator\'s', () => {
		for (const entry of SYNTAX_MARKS) expect(annotatorsIn(entry.source).length > 0, entry.review).toBe(!!entry.added);
	});

	it('gives no mark a colour or an instrument', () => {
		for (const entry of SYNTAX_MARKS) expect(entry.meaning).not.toMatch(/violet|red pencil|graphite|green|in pencil|in ink/);
	});
});
