/**
 * The marks Jason can use in the editable copy of a document in the writing review, shown beneath it.
 * One table, so that it is the only place to keep up to date, and `syntax.test.ts` holds it to the
 * parser: each entry's source must parse to what it says it covers, its review form must be what
 * `plainMarkup` makes of its source, and every kind of mark the parser can produce (`PARSED` in
 * `markup.ts`) must be covered by some entry.
 */
export interface SyntaxMark {
	/** Where the mark belongs: at the start of a line, or within one. */
	group: 'line' | 'within';
	/** As Jason types it in the review. */
	review: string;
	/** As it is written in the game's own source, which is what is parsed to check the entry. */
	source: string;
	/** What it does. */
	meaning: string;
	/** Whether the mark is an annotator's. What it is written with follows from who they are. */
	added?: true;
	/** What the parser makes of the source: `block:`, `kind:`, `tone:` or `segment:` and the name. Empty for a mark that is filled in rather than parsed. */
	covers: string[];
}

export const SYNTAX_MARKS: SyntaxMark[] = [
	{ group: 'line', review: '# Heading', source: '# Heading', meaning: 'Heading of the document.', covers: ['block:h1'] },
	{ group: 'line', review: '## Heading', source: '## Heading', meaning: 'Subheading, usually the body that issued the document.', covers: ['block:h2'] },
	{ group: 'line', review: '### Heading', source: '### Heading', meaning: 'Minor heading.', covers: ['block:h3'] },
	{ group: 'line', review: '**Heavy line**', source: '**Heavy line**', meaning: 'A line printed heavy and centred: a rubric, or an order at the head of a form.', covers: ['tone:strong'] },
	{ group: 'line', review: '*Notice*', source: '*Notice*', meaning: 'A notice of what an extract leaves out, centred. Underlined on a typed or handwritten sheet, italic on a printed one.', covers: ['tone:omission'] },
	{ group: 'line', review: '- Item', source: '- Item', meaning: 'An item in a list.', covers: ['tone:item'] },
	{ group: 'line', review: '2a. Sub-clause', source: '2a. Sub-clause', meaning: 'A sub-clause, set in under its clause; 12bi. is set in twice.', covers: ['tone:subclause'] },
	{ group: 'line', review: '~ Signature', source: '~ Signature', meaning: 'A signature.', covers: ['kind:signature'] },
	{ group: 'line', review: '! Note', added: true, source: '! Note', meaning: 'A note by the annotator.', covers: ['kind:margin'] },
	{ group: 'line', review: '!@2 Note', added: true, source: '!@2 Note', meaning: 'A note by the second annotator. Number any of these marks this way when more than one person has added to the sheet.', covers: ['kind:margin'] },
	{ group: 'line', review: '~@1 Signature', added: true, source: '~@1 Signature', meaning: 'A signature by an annotator. It is always numbered; a signature with no number is the author\'s.', covers: ['kind:signature'] },
	{ group: 'line', review: '^ Line', added: true, source: '^ Line', meaning: 'A line by an annotator, set in among the author\'s.', covers: ['tone:inline'] },
	{ group: 'line', review: '[^1] Note', source: '[^1] Note', meaning: 'A footnote, set small at the foot of the sheet. It answers to the [^1] in the text.', covers: ['kind:footnote'] },
	{ group: 'line', review: '! [^1] Note', added: true, source: '! [^1] Note', meaning: "An annotator's footnote, at the foot of the sheet in their hand. It answers to the <![^1]> in the text.", covers: ['kind:footnote'] },
	{ group: 'within', review: '**heavy** words', source: '**heavy** words', meaning: 'Words printed heavy within a line, such as the name of a field.', covers: ['segment:heavy'] },
	{ group: 'within', review: 'words <!added>', added: true, source: 'words {{+added}}', meaning: 'Added by the annotator. It takes no room; one that cannot fit where it stands becomes an asterisk in the line and a note at the foot.', covers: ['segment:insert'] },
	{ group: 'within', review: 'words <!~added>', added: true, source: 'words {{+~added}}', meaning: 'Added by the annotator, then struck out.', covers: ['segment:insert'] },
	{ group: 'within', review: '<~struck|written>', added: true, source: '{{struck=>written}}', meaning: 'Struck out and corrected by the annotator.', covers: ['segment:correction'] },
	{ group: 'within', review: '<~struck>', added: true, source: '{{struck=>}}', meaning: 'Struck out by the annotator, nothing written in its place.', covers: ['segment:correction'] },
	{ group: 'within', review: '<~@2 struck|written>', added: true, source: '{{@2 struck=>written}}', meaning: 'The same, by the second annotator. <!@2 added> and <!~@2 added> work the same way.', covers: ['segment:correction'] },
	{ group: 'within', review: 'word [^1]', source: 'word [^1]', meaning: 'A footnote mark, raised against the word. Number the marks from 1 in the order they come; the sheet draws them as its kind of sheet would.', covers: ['segment:footnote'] },
	{ group: 'within', review: 'word <![^1]>', added: true, source: 'word {{+[^1]}}', meaning: "An annotator's footnote mark, drawn as asterisks in their hand. <!@2 [^1]> is the second annotator's.", covers: ['segment:footnote'] },
	{ group: 'within', review: '{redacted}', source: '{redacted}', meaning: 'Blacked out by the Department. Never filled in.', covers: ['segment:redaction'] },
	{ group: 'within', review: '{given}', source: '{given}', meaning: "The clerk's given name, filled in from the staff card. {title} and {child} likewise. Keep them exactly as written.", covers: [] }
];
