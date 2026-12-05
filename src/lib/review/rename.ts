import ts from 'typescript';
import { normaliseTerm } from '#lib/game/logic.ts';

/** A change of name. With `form`, only marks of that slip that read exactly so are changed; otherwise the name is, everywhere. */
export interface Rename {
	slip: string;
	from: string;
	to: string;
	form?: boolean;
}

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const whole = (text: string): RegExp => new RegExp(`(?<![A-Za-z0-9])${escape(text)}(?![A-Za-z0-9])`, 'g');

/** Changes a name in prose, as it is written and in capitals. */
export function renameText(text: string, { slip, from, to, form }: Rename): string {
	if (form) return text.replace(new RegExp(`(\\[\\[${slip}\\|)${escape(from)}(?=\\]\\])`, 'g'), (_, mark: string) => mark + to);
	const capitals = from.toUpperCase();
	const renamed = text.replace(whole(from), () => to);
	return capitals === from ? renamed : renamed.replace(whole(capitals), () => to.toUpperCase());
}

const named = (node: ts.Node | undefined, names: string[]): boolean => !!node && ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && names.includes(node.name.text);

/**
 * Changes a name in TypeScript source, in the text of its strings and nowhere else. Search words in `terms` and
 * `keys` follow it, and the card about the thing can be found by its new name.
 */
export function renameSource(source: string, rename: Rename): string {
	const file = ts.createSourceFile('source.ts', source, ts.ScriptTarget.Latest, true);
	const edits: { start: number; end: number; text: string }[] = [];
	const asked = normaliseTerm(rename.from);

	const visit = (node: ts.Node): void => {
		const literal = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node);
		const inList = ts.isArrayLiteralExpression(node.parent) && named(node.parent.parent, ['terms', 'keys']);
		if (literal && !ts.isImportDeclaration(node.parent)) {
			const start = node.getStart(file);
			const raw = source.slice(start, node.end);
			if (inList && !rename.form) {
				const term = normaliseTerm(node.text);
				const next = term.replace(whole(asked), () => normaliseTerm(rename.to));
				if (next !== term) edits.push({ start, end: node.end, text: JSON.stringify(next) });
			} else {
				// Within quotes of one kind, that kind is written with a backslash before it.
				const quote = ts.isStringLiteral(node) ? raw[0] : '`';
				const quoted = (text: string): string => text.replaceAll(quote, `\\${quote}`);
				const text = renameText(raw, { ...rename, from: quoted(rename.from), to: quoted(rename.to) });
				if (text !== raw) edits.push({ start, end: node.end, text });
			}
		}
		if (!rename.form && ts.isObjectLiteralExpression(node)) addTerm(node);
		ts.forEachChild(node, visit);
	};

	/** The card headed by the thing answers to its new name, where its search words were only parts of the old one. */
	const addTerm = (document: ts.ObjectLiteralExpression): void => {
		const body = document.properties.find((property) => named(property, ['body']));
		const listed = document.properties.find((property) => named(property, ['source']));
		if (!body || !listed || !ts.isPropertyAssignment(listed) || !ts.isObjectLiteralExpression(listed.initializer)) return;
		const heading = (body as ts.PropertyAssignment).initializer.getText(file).split('\n')[0];
		const terms = listed.initializer.properties.find((property) => named(property, ['terms']));
		if (!heading.includes(`[[${rename.slip}|`) || !terms || !ts.isPropertyAssignment(terms) || !ts.isArrayLiteralExpression(terms.initializer)) return;
		const heads = terms.initializer.elements.flatMap((element) => (ts.isStringLiteral(element) ? [normaliseTerm(element.text)] : []));
		const at = terms.initializer.elements.end;
		if (!heads.includes(asked) && !heads.includes(normaliseTerm(rename.to))) edits.push({ start: at, end: at, text: `, ${JSON.stringify(normaliseTerm(rename.to))}` });
	};

	ts.forEachChild(file, visit);
	return edits.sort((a, b) => b.start - a.start).reduce((text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end), source);
}

interface Kept {
	original?: string;
	text?: string;
	title?: string;
	known?: Record<string, string>;
	updated: string;
}

/** Changes a name in the saved reviews, so that a document is not said to have changed for that alone. The browser's own copy gives way to the later one. */
export function renameCorrections(json: string, rename: Rename, words: string): string {
	const corrections = JSON.parse(json) as Record<string, Kept>;
	// The review shows marks as plain words, so another form of a name cannot be told there from the same words elsewhere.
	if (rename.form) return json;
	const change = (text: string): string => renameText(text, rename);
	for (const entry of Object.values(corrections)) {
		const before = JSON.stringify(entry);
		if (entry.original) entry.original = change(entry.original);
		if (entry.text) entry.text = change(entry.text);
		if (entry.title) entry.title = change(entry.title);
		if (entry.known) entry.known = Object.fromEntries(Object.entries(entry.known).map(([label, name]) => [label, change(name)]));
		if (JSON.stringify(entry) !== before) entry.updated = words;
	}
	return JSON.stringify(corrections, null, '\t');
}
