import {
	DOCUMENTS,
	ENDING,
	HEAD_LABELS,
	HINTS,
	LEDGER_COUNTERSIGN,
	RETURNS,
	SECTIONS,
	SIDE_COUNTERSIGN,
	SIDE_IDENTITIES,
	SIDE_RETURN,
	SIDE_RETURNS,
	TIBBS_MANNER,
	UI_TEXT
} from '#lib/case/content/index.ts';
import { issuedSections, type Save } from '#lib/game/logic.ts';

export type ReviewGroup = 'Papers' | 'The Finding' | 'The Registrar' | 'Hints' | 'Interface';

export interface ReviewItem {
	id: string;
	group: ReviewGroup;
	/** A heading within the group, under which like pieces are gathered. */
	subgroup: string;
	title: string;
	/** Where in the game the text appears. */
	where: string;
	text: string;
	/** False until the player has met this text in their own game. Unseen text is never shown. */
	seen: boolean;
}

/** A paper's text as prose: marks and corrections reduced to the words on the page. */
export function plainMarkup(markup: string): string {
	return markup
		.replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g, '$1')
		// The review's own notation, which is also how Jason writes these in a correction:
		// <!added> pencilled in, <!~added> pencilled in and then struck out,
		// <~struck> struck out, <~struck|written> struck out and replaced.
		.replace(/\{\{\+~([^}]*)\}\}/g, '<!~$1>')
		.replace(/\{\{\+([^}]*)\}\}/g, '<!$1>')
		.replace(/\{\{([^=}]*)=>\}\}/g, '<~$1>')
		.replace(/\{\{([^=}]*)=>([^}]*)\}\}/g, '<~$1|$2>');
}

/**
 * Every piece of writing in the game, each marked seen or unseen for this
 * save. The list is in the order a player meets things.
 */
export function reviewItems(save: Save): ReviewItem[] {
	const items: ReviewItem[] = [];
	const issued = issuedSections(save);

	for (const document of DOCUMENTS) {
		const seen = save.read.includes(document.id);
		items.push({ id: `paper:${document.id}`, group: 'Papers', subgroup: document.shelf, title: document.title, where: `Paper, filed under "${document.shelf}"`, text: plainMarkup(document.body), seen });
		items.push({
			id: `light:${document.id}`,
			group: 'Papers',
			subgroup: document.shelf,
			title: `${document.title}: held to the light`,
			where: 'The note above a paper saying what it is made of',
			text: plainMarkup(document.particulars) + (document.docket ? `\n\nDocket: ${document.docket}` : ''),
			seen
		});
	}

	for (const section of SECTIONS) {
		const label = HEAD_LABELS[section.id];
		items.push({
			id: `section:${section.id}`,
			group: 'The Finding',
			subgroup: 'Sections',
			title: `Section ${label}`,
			where: 'The form, with ____ for each gap',
			text: `${section.title}\n\n${section.text.replace(/\{[a-z0-9-]+\}/g, '____')}`,
			seen: issued.includes(section.id)
		});
		items.push({
			id: `countersign:${section.id}`,
			group: 'The Registrar',
			subgroup: 'Countersignatures',
			title: `On countersigning Section ${label}`,
			where: 'Pop-up when a section is countersigned, and under the section afterwards',
			text: section.countersign,
			seen: save.countersigned.includes(section.id)
		});
	}
	items.push({ id: 'countersign:ledger', group: 'The Registrar', subgroup: 'Countersignatures', title: 'On countersigning Schedule A', where: 'Pop-up when Schedule A is countersigned', text: LEDGER_COUNTERSIGN, seen: save.ledgerSigned });
	items.push({
		id: 'countersign:notebook',
		group: 'The Registrar',
		subgroup: 'Countersignatures',
		title: 'On reconciling the Notebook',
		where: 'Red pencil in the Notebook when every link sent up is reconciled',
		text: SIDE_COUNTERSIGN,
		seen: SIDE_IDENTITIES.every((identity) => save.reconciled.includes(identity.alias))
	});
	for (const [key, text] of Object.entries(SIDE_RETURNS)) {
		items.push({
			id: `return:notebook:${key}`,
			group: 'The Registrar',
			subgroup: 'Returns',
			title: `Return on the Notebook: ${key}`,
			where: 'Red pencil in the Notebook under links sent up',
			text,
			seen: (key === 'reconciled' && save.reconciled.length > 0) || (save.returns[SIDE_RETURN] ?? '').includes(text)
		});
	}
	for (const [key, text] of Object.entries(RETURNS)) {
		items.push({ id: `return:${key}`, group: 'The Registrar', subgroup: 'Returns', title: `Return: ${key}`, where: 'Red pencil under a section sent up and not yet right', text, seen: true });
	}
	items.push({ id: 'ending:registrar', group: 'The Registrar', subgroup: 'The ending', title: "The Registrar's last minute", where: 'The ending', text: ENDING.registrar, seen: save.ended });
	items.push({ id: 'ending:epilogue', group: 'The Registrar', subgroup: 'The ending', title: 'The last lines', where: 'The ending', text: ENDING.epilogue.join('\n'), seen: save.ended });

	for (const topic of HINTS) {
		topic.tiers.forEach((tier, index) => {
			items.push({
				id: `hint:${topic.id}:${index}`,
				group: 'Hints',
				subgroup: HEAD_LABELS[topic.unit] ? `Section ${HEAD_LABELS[topic.unit]}` : ({ general: 'The desk', board: 'The Board', ledger: 'Schedule A' }[topic.unit] ?? topic.unit),
				title: `${topic.question}: step ${index + 1}`,
				where: 'An appeal to Mr Tibbs. Three wordings, one to a line: courteous (early), brisk, curt (after many hints).',
				text: tier.join('\n'),
				seen: (save.hints[topic.id] ?? 0) > index
			});
		});
	}
	TIBBS_MANNER.forEach((text, index) => {
		items.push({ id: `manner:${index}`, group: 'Hints', subgroup: "Mr Tibbs's manner", title: `Mr Tibbs's manner ${index + 1}`, where: 'Help, above the hints', text, seen: true });
	});

	const ui = (id: string, subgroup: string, title: string, where: string, text: string, seen = true): void => {
		items.push({ id: `ui:${id}`, group: 'Interface', subgroup, title, where, text, seen });
	};
	// A tool counts as opened once its explanation has been shown, which happens the first time it is on screen.
	const opened = (tool: string): boolean => save.seen.includes(`explain-${tool}`);
	const ruleLent = save.ticked.includes('s1-date');

	ui('title', 'Opening', 'Title screen', 'The opening screen', Object.values(UI_TEXT.title).join('\n'));
	const intro = UI_TEXT.intro;
	ui(
		'intro',
		'Opening',
		'How to play',
		'The page shown on opening a file, and from "How to play"',
		[
			`## ${intro.title}`,
			intro.lead,
			'',
			`## ${intro.areasTitle}`,
			...intro.areas.map((area) => `### ${area.where}\n${area.name}\n${area.what}\n`),
			`## ${intro.loopTitle}`,
			...intro.steps.map((step, index) => `${index + 1}. ${step}`),
			'',
			intro.linking,
			'',
			`## ${intro.hardTitle}`,
			intro.hard,
			'',
			`## ${intro.helpTitle}`,
			intro.help.join('\n\n')
		].join('\n')
	);
	for (const [key, explain] of Object.entries(UI_TEXT.explain)) {
		ui(`explain:${key}`, 'Explanations of each tool', explain.title, `Explanation at the top of the ${key} tool`, explain.paragraphs.join('\n\n'), opened(key));
	}
	// Tips shown before they were being recorded are taken as seen once play has moved past the point where each appears.
	const TIP_PASSED: Record<string, boolean> = {
		intray: true,
		mark: true,
		fill: save.slips.length > 0,
		send: Object.keys(save.report).length > 0,
		registry: save.countersigned.length > 0,
		requisition: save.pulled.some((id) => DOCUMENTS.find((document) => document.id === id)?.source.type === 'record'),
		board: save.cards.some((card) => card.name || card.post)
	};
	for (const [key, text] of Object.entries(UI_TEXT.coach)) {
		ui(`coach:${key}`, 'Next-step tips', `Next-step tip: ${key}`, 'The tip at the top of the Toolkit', text, save.seen.includes(`tip-${key}`) || !!TIP_PASSED[key]);
	}

	// Buttons, headings, placeholders and one-line messages, a screen at a time and a line each.
	const SCREEN_SEEN: Record<string, boolean> = {
		Schedule: opened('schedule'),
		Registry: opened('registry'),
		Board: opened('board'),
		Compare: opened('compare'),
		Notebook: opened('notebook'),
		Concordance: ruleLent,
		Kalendar: ruleLent && save.read.includes('kalendar'),
		Ending: save.ended
	};
	for (const [screen, table] of Object.entries(UI_TEXT.labels)) {
		ui(
			`labels:${screen}`,
			'Buttons and labels',
			(UI_TEXT.labelScreens as Record<string, string>)[screen] ?? screen,
			'Buttons, headings, placeholders and short messages on this screen. One to a line: keep the lines in order.',
			Object.values(table).join('\n'),
			SCREEN_SEEN[screen] ?? true
		);
	}

	// Sentences with values in them, gathered by the tool they belong to and shut until that tool has been opened.
	const TEMPLATE_GROUPS: { id: string; title: string; prefixes: string[]; seen: boolean }[] = [
		{ id: 'rule', title: 'The concordance rule', prefixes: ['rule', 'almanac'], seen: ruleLent },
		{ id: 'kalendar', title: 'The Kalendar', prefixes: ['kalendar'], seen: ruleLent && save.read.includes('kalendar') },
		{ id: 'board', title: 'The Board', prefixes: ['board'], seen: opened('board') },
		{ id: 'registry', title: 'The Registry', prefixes: ['requisition', 'index', 'logIndex', 'logRequisition'], seen: opened('registry') },
		{ id: 'compare', title: 'Compare', prefixes: ['compare'], seen: opened('compare') }
	];
	const claimed = new Set<string>();
	for (const group of TEMPLATE_GROUPS) {
		const keys = Object.keys(UI_TEXT.templates).filter((key) => group.prefixes.some((prefix) => key.startsWith(prefix)));
		keys.forEach((key) => claimed.add(key));
		ui(
			`templates:${group.id}`,
			'Sentences with slots',
			group.title,
			'Messages, counts and tooltips with values filled in as they are shown. One to a line, in order. Keep each {slot} exactly as written.',
			keys.map((key) => (UI_TEXT.templates as Record<string, string>)[key]).join('\n'),
			group.seen
		);
	}
	ui(
		'templates:general',
		'Sentences with slots',
		'Everywhere else',
		'Messages, counts and tooltips with values filled in as they are shown. One to a line, in order. Keep each {slot} exactly as written.',
		Object.entries(UI_TEXT.templates)
			.filter(([key]) => !claimed.has(key))
			.map(([, text]) => text)
			.join('\n')
	);

	const TERMS: Record<string, { title: string; seen: boolean }> = {
		tabs: { title: 'Toolkit tabs', seen: true },
		layouts: { title: 'Width buttons', seen: true },
		strips: { title: 'Strips of the concordance rule', seen: ruleLent },
		hintSteps: { title: 'Hint buttons', seen: true },
		hintUnits: { title: 'Hint headings', seen: true },
		gapPrompts: { title: 'Prompts in empty gaps', seen: true },
		slipSorts: { title: 'Group headings in a gap\'s list of slips', seen: true },
		emptyGap: { title: 'Messages when a gap has nothing to offer', seen: true },
		slipKinds: { title: 'Kinds of slip', seen: true },
		recordClasses: { title: 'Classes of record', seen: opened('registry') },
		strings: { title: 'Kinds of string on the Board', seen: opened('board') },
		ledgerNotes: { title: 'Notes in closed cells of Schedule A', seen: opened('schedule') }
	};
	for (const [key, table] of Object.entries(UI_TEXT.terms)) {
		ui(`terms:${key}`, 'Word lists', TERMS[key]?.title ?? key, 'A fixed list of words used across the game. One to a line, in order.', Object.values(table).join('\n'), TERMS[key]?.seen ?? true);
	}
	return items;
}
