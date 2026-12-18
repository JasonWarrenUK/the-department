import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REGISTER as register } from '../../../../docs/SPOILERS-authors';
import {
	annotatorsIn,
	authorOfHand,
	authorshipOf,
	creditsFor,
	describeWriting,
	drawnColour,
	handsOfDocument,
	makerOf,
	paperSourceOf,
	producerOf,
	type Annotating,
	type Author
} from '#lib/review/hands.ts';
import { ANNOTATORS } from './annotators';
import { DOCUMENTS, PERSON_NAMES, SLIP_BY_ID } from './index';

/** Every hand of every document, with who wrote, made or supplied it. */
const hands = DOCUMENTS.flatMap((document) => handsOfDocument(register, document).map((hand) => ({ document, hand, author: authorOfHand(register, document, hand) })));

/** Everything an author makes a mark with or supplies, as the player would be told of it. */
function seenOf(author: Author): { where: string; text: string }[] {
	const writing: Annotating[] = [...(author.handWritten ?? []), ...(author.handAnnotated ? [author.handAnnotated] : [])];
	return [...writing.map(describeWriting), ...(author.stocks ?? []).map((stock) => stock.seen)].map((text) => ({ where: author.who, text }));
}

describe('the register of authors', () => {
	it('names who wrote every document, and every other hand on it', () => {
		for (const document of DOCUMENTS) expect(authorshipOf(register, document.id)?.body, document.id).toBeDefined();
		for (const { document, hand, author } of hands) {
			expect(author, `${document.id}: ${hand}`).toBeDefined();
			expect(register.authors[author!], `${document.id}: ${hand}`).toBeDefined();
		}
	});

	it('accounts for the machine, fount or hand of every document, in the author or in whoever made its marks', () => {
		for (const document of DOCUMENTS) expect(producerOf(register, document), `${document.id}: ${document.form}/${document.face}${document.medium ? '/' + document.medium : ''}`).toBeDefined();
	});

	it('lists no handwriting that no document is in, and no machine or press of an author\'s that does not exist', () => {
		const used = new Set(DOCUMENTS.map((document) => producerOf(register, document)?.entry));
		for (const [id, author] of Object.entries(register.authors)) {
			for (const writing of author.handWritten ?? []) expect(used.has(writing), `${id}: ${writing.face}`).toBe(true);
			if (author.typed) expect(register.means[author.typed.own]?.form, id).toBe('typed');
			if (author.printed) expect(register.means[author.printed.own]?.form, id).toBe('print');
		}
	});

	it('accounts for the paper of every document that has a stock, from a source that lists it, and lists no stock that no document is on', () => {
		const used = new Set<unknown>();
		for (const document of DOCUMENTS.filter((candidate) => candidate.stock || authorshipOf(register, candidate.id)?.paper)) {
			const source = paperSourceOf(register, document);
			expect(source, `${document.id} is on ${document.stock}`).toBeDefined();
			expect(source!.stock, `${document.id}: ${source!.author} does not list ${document.stock}`).toBeDefined();
			used.add(source!.stock);
		}
		for (const [id, author] of Object.entries(register.authors)) {
			for (const stock of author.stocks ?? []) expect(used.has(stock), `${id}: ${stock.id}`).toBe(true);
		}
	});

	it('draws each hand in the colour the sheet draws it in', () => {
		for (const [id, author] of Object.entries(register.authors)) {
			for (const writing of author.handWritten ?? []) {
				const pencil = writing.instrument === 'pencil' && writing.hardness ? `pencil-${writing.hardness}` : undefined;
				expect(writing.colour, `${id}: ${writing.face}`).toBe(drawnColour(writing.face, pencil));
			}
		}
	});

	it('draws every hand in a font that no other hand is drawn in', () => {
		const fonts = [...readFileSync('src/lib/theme/tokens.css', 'utf8').matchAll(/--font-hand-([\w-]+): '([^']+)'/g)].map(([, name, family]) => ({ name, family }));
		expect(new Set(fonts.map(({ family }) => family)).size).toBe(fonts.length);
		const sheet = readFileSync('src/lib/components/DocumentSheet.svelte', 'utf8');
		const page = readFileSync('src/app.html', 'utf8');
		for (const { family } of fonts) expect(page, family).toContain(`family=${family.replaceAll(' ', '+')}`);

		const owner = new Map<string, string>([['clerk', 'the clerk'], ['counter', 'the Registry counter']]);
		const claim = (font: string | undefined, author: string): void => {
			expect(font, author).toBeDefined();
			expect(fonts.map(({ name }) => name), author).toContain(font);
			expect(owner.get(font!) ?? author, font).toBe(author);
			owner.set(font!, author);
		};
		for (const [id, author] of Object.entries(register.authors)) {
			const faces = [...new Set(author.handWritten?.map((writing) => writing.face))];
			const drawn = faces.map((face) => sheet.match(new RegExp(`\\.face-${face} \\{\\s*font-family: var\\(--font-hand-([\\w-]+)\\)`))?.[1]);
			// What a printer adds is set in a fount, which is a press's and no one's hand.
			const notes = author.handAnnotated?.instrument === 'press' ? undefined : author.handAnnotated;
			const lettering = notes?.lettering;
			if (author.handAnnotated && !notes) {
				// Type with no fount of its own is in the type of the sheet, so the sheet must be a printed one.
				const founts = author.handAnnotated.fount ? [author.handAnnotated.fount] : DOCUMENTS.filter((document) => document.annotators?.some((annotator) => register.authors[annotator] === author)).map((document) => document.face);
				for (const fount of founts) expect(register.means[fount]?.form, id).toBe('print');
			}
			if (notes) expect(sheet, id).toContain(`--lettering: var(--font-hand-${lettering})`);
			for (const font of drawn) claim(font, id);
			if (notes) claim(lettering, id);
			// One writer has one font, whether the document is theirs or they only add to it.
			expect(new Set([...drawn, ...(lettering ? [lettering] : [])]).size, id).toBeLessThanOrEqual(1);
		}
	});

	it('shows what each hand made its mark with, and only what the player can see', () => {
		for (const document of DOCUMENTS) {
			const producer = producerOf(register, document);
			for (const credit of creditsFor(register, document)) {
				const label = `${credit.author} as ${credit.hand} on ${document.id}`;
				// The author shows a medium only where they made the marks themselves, and the maker only where they did.
				if (credit.hand === 'body') expect(Boolean(credit.material), label).toBe(producer?.author === credit.author);
				else expect(credit.material.trim(), label).toBeTruthy();
			}
		}
		const surnames = Object.values(PERSON_NAMES).map((name) => name.surname);
		for (const { seen } of Object.values(register.means)) expect(/Machine No\./i.test(seen) || surnames.some((surname) => seen.includes(surname)), seen).toBe(false);
		for (const author of Object.values(register.authors)) {
			for (const { where, text } of seenOf(author)) {
				expect(/Machine No\./i.test(text), `${where}: ${text}`).toBe(false);
				expect(surnames.filter((surname) => text.includes(surname)), `${where}: ${text}`).toEqual([]);
			}
		}
	});

	it('keeps the author of the text apart from whoever made its marks, where they are not the same', () => {
		for (const document of DOCUMENTS.filter((candidate) => /^A Registry copy/.test(candidate.particulars))) {
			const writer = register.authors[authorshipOf(register, document.id)!.body!];
			// A text of the Registry's own is its own sheet; a text of someone else's has been copied by the Registry.
			if (writer.institution !== 'registry') expect(makerOf(register, document), `${document.id} is a Registry copy of another's text`).toBe('registry-stationery');
		}
	});

	it('tells the printer of a printed sheet and the source of its paper from its author', () => {
		const lamp = DOCUMENTS.find((document) => document.id === 'lamp7')!;
		expect(creditsFor(register, lamp).map((credit) => [credit.hand, credit.author])).toEqual([
			['body', 'ambrose'],
			['maker', 'crake'],
			['paper', 'diocese-stationery']
		]);
		// Canon laid does not say whose it is, so the source is something to be worked out.
		expect(creditsFor(register, lamp).find((credit) => credit.hand === 'paper')).toMatchObject({ named: false, revealedBy: ['allocation', 'paper-injunction'] });
	});

	it("keeps the source of Tibbs's first note, a form he did not make, apart from its author", () => {
		const note = DOCUMENTS.find((document) => document.id === 'tibbs-note')!;
		expect(creditsFor(register, note).map((credit) => [credit.hand, credit.author])).toEqual([
			['body', 'tibbs'],
			['paper', 'stores']
		]);
	});

	it("shows the Department's own stationery on its officers' papers (Jason, 2026-12-05)", () => {
		const onDepartmentPaper = DOCUMENTS.filter((document) => paperSourceOf(register, document)?.author === 'department-stationery');
		expect(onDepartmentPaper.length).toBeGreaterThan(0);
		for (const document of onDepartmentPaper) {
			expect(creditsFor(register, document).find((credit) => credit.hand === 'paper')?.author, document.id).toBe('department-stationery');
		}
	});

	it('gives every author markers to match a new document against', () => {
		for (const [id, author] of Object.entries(register.authors)) expect(author.markers?.length ?? 0, id).toBeGreaterThan(0);
	});

	it('lists no document that does not exist and no author who wrote, made or supplied nothing', () => {
		const ids = new Set(DOCUMENTS.map((document) => document.id));
		expect(Object.keys(register.documents).filter((id) => !ids.has(id))).toEqual([]);
		const used = new Set(hands.map(({ author }) => author));
		expect(Object.keys(register.authors).filter((author) => !used.has(author))).toEqual([]);
	});

	it('names every annotator a document needs, and no more, each of them drawn from annotators.ts', () => {
		for (const document of DOCUMENTS) {
			expect(annotatorsIn(document.body), document.id).toEqual((document.annotators ?? []).map((_, index) => index + 1));
			for (const id of document.annotators ?? []) {
				expect(ANNOTATORS[id], `${document.id}: ${id}`).toBeDefined();
				expect(register.authors[id]?.handAnnotated, `${document.id}: ${id}`).toBe(ANNOTATORS[id]);
			}
		}
		const used = new Set(DOCUMENTS.flatMap((document) => document.annotators ?? []));
		expect(Object.keys(ANNOTATORS).filter((id) => !used.has(id))).toEqual([]);
	});

	it('points each person author at the slip of that person, and each cover name at a real alias', () => {
		for (const [id, author] of Object.entries(register.authors)) {
			if (author.person) expect(SLIP_BY_ID[author.person]?.kind, `${id}: person ${author.person}`).toBe('person');
			for (const alias of author.aliases ?? []) expect(SLIP_BY_ID[alias]?.kind, `${id}: alias ${alias}`).toBe('alias');
			if ((author.aliases ?? []).length > 0) expect(author.person, `${id} has aliases but no person`).toBeDefined();
		}
	});
});
