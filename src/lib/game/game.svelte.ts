import { RELATIONS, STRING_TYPES, DOCUMENT_BY_ID, SLIP_BY_ID, UI_TEXT } from '#lib/case/content/index.ts';
import type { RecordClass, RepublicanDate, StringType } from '#lib/case/types.ts';
import { playCue, setAmbience } from './audio';
import * as logic from './logic';
import type { BlankValue, IndexResult, Save, Verdict } from './logic';
import { fill, playerTokens, slipLabel, type Gender, type PlayerTokens } from './markup';

const STORAGE_KEY = logic.SAVE_KEY;

export type Work = 'intray' | 'finding' | 'schedule' | 'board' | 'registry' | 'compare' | 'notebook' | 'help';
export type Layout = 'paper' | 'both' | 'work';

function load(): Save {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw) {
			const parsed = JSON.parse(raw) as Save;
			if (parsed.version === 2) {
				const save = { ...logic.newSave(), ...parsed };
				// Saves from before the rule had four strips held less: start the rule afresh and keep the pencilled dates.
				if (save.rule.dayName === undefined) save.rule = logic.newSave().rule;
				for (const [day, entry] of Object.entries(save.almanac)) {
					if (typeof entry === 'number') save.almanac[Number(day)] = { old: entry, dayName: Number(day) % 10, weekday: (5 + entry) % 7 };
				}
				// Kin and betrothal were single kinds of string before ties could be read from either end.
				for (const string of save.strings as { type: string; from: string; to: string }[]) {
					if (string.type === 'betrothed') string.type = 'betrothed-former';
					if (string.type !== 'kin') continue;
					string.type = 'parent';
					const sitter = (cardId: string): string | undefined => {
						const card = save.cards.find((candidate) => candidate.id === cardId);
						return card ? logic.cardSitter(card) : undefined;
					};
					const backwards = RELATIONS.some((relation) => relation.type === 'parent' && relation.from === sitter(string.to) && relation.to === sitter(string.from));
					if (backwards) [string.from, string.to] = [string.to, string.from];
				}
				// Hints asked for before their order was kept are taken to have been asked topic by topic.
				for (const [topic, steps] of Object.entries(save.hints)) {
					for (let step = 0; step < steps; step += 1) if (!save.hintOrder.includes(`${topic}#${step}`)) save.hintOrder.push(`${topic}#${step}`);
				}
				// A string of a kind the game no longer has is taken down.
				save.strings = save.strings.filter((string) => string.type in STRING_TYPES);
				// The parts of a Finding may have been cut afresh since the save was made.
				logic.mendParts(save);
				return save;
			}
		}
	} catch {
		// A save that cannot be read is treated as no save.
	}
	return logic.newSave();
}

/** The whole desk: saved state, what is open, and every action the clerk can take. */
class Game {
	save = $state<Save>(logic.newSave());
	/** The paper in the reading pane. */
	paper = $state<string | undefined>(undefined);
	/** The surface in the working pane. */
	work = $state<Work>('finding');
	layout = $state<Layout>('both');
	/** The second paper, laid beside the first for comparison. */
	compareWith = $state<string | undefined>(undefined);
	/** The last card-index answer, kept while the clerk reads what it found. */
	indexResult = $state<IndexResult | undefined>(undefined);
	toasts = $state<{ id: number; text: string }[]>([]);
	/** The slip most recently filed, so the tray can show where it went. */
	lastSlip = $state<string | undefined>(undefined);
	/** The face most recently marked. */
	lastFace = $state<string | undefined>(undefined);
	/** False while the title screen is showing. */
	entered = $state(false);
	dialog = $state<'intro' | 'log' | 'calendar' | 'ending' | 'countersigned' | undefined>(undefined);
	/** What the Registrar wrote on countersigning, shown once in full when it happens. */
	countersignature = $state<{ what: string; unit: string; note: string; released: string[] } | undefined>(undefined);
	/** Set by the page so that the browser's Back button steps through papers and surfaces. */
	onNavigate: ((state: { paper?: string; work?: Work }) => void) | undefined;

	tokens: PlayerTokens = $derived(playerTokens(this.save.clerk.given, this.save.clerk.gender));
	issued: string[] = $derived(logic.issuedSections(this.save));
	ledgerIssued: boolean = $derived(logic.ledgerIssued(this.save));
	/** The month table is pinned up once the first date has been reconciled by hand. */
	calendarPinned: boolean = $derived(this.save.ticked.includes('s1-date'));
	tip: string | undefined = $derived(this.save.settings.tips ? logic.coach(this.save) : undefined);

	restore(): void {
		this.save = load();
		this.paper = this.save.read.at(-1);
		if (this.save.settings.sound) this.save.settings.sound = false;
	}

	persist(): void {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
		} catch {
			// Storage may be unavailable; the game carries on unsaved.
		}
	}

	label(slipId: string): string {
		return logic.slipLabelFor(this.save, this.tokens, slipId);
	}

	slipsOfKind(kind: string): string[] {
		return this.save.slips.filter((id) => SLIP_BY_ID[id]?.kind === kind).sort((a, b) => this.label(a).localeCompare(this.label(b)));
	}

	titles(ids: string[]): string {
		return ids.map((id) => DOCUMENT_BY_ID[id].title).join('; ');
	}

	/** Says something to the player: a passing message that is also kept in the log. */
	say(text: string, keep = true): void {
		if (keep) logic.record(this.save, text);
		const id = Date.now() + Math.random();
		this.toasts.push({ id, text });
		setTimeout(() => {
			this.toasts = this.toasts.filter((toast) => toast.id !== id);
		}, 9000);
	}

	dismiss(id: number): void {
		this.toasts = this.toasts.filter((toast) => toast.id !== id);
	}

	seen(key: string): boolean {
		return this.save.seen.includes(key);
	}

	markSeen(key: string): void {
		if (!this.save.seen.includes(key)) {
			this.save.seen.push(key);
			this.persist();
		}
	}

	start(given: string, gender: Gender): void {
		logic.startGame(this.save, given, gender);
		this.entered = true;
		// The Desk starts empty: every document of the first file waits in the Intray.
		this.paper = undefined;
		this.work = 'intray';
		this.dialog = 'intro';
		this.persist();
	}

	burn(): void {
		localStorage.removeItem(STORAGE_KEY);
		this.save = logic.newSave();
		this.entered = false;
		this.paper = undefined;
		this.work = 'finding';
		this.compareWith = undefined;
		this.indexResult = undefined;
		this.toasts = [];
		this.dialog = undefined;
		setAmbience(false);
	}

	/** Opens a paper in the reading pane. */
	read(documentId: string, fromHistory = false): void {
		if (!this.save.pulled.includes(documentId)) return;
		if (this.layout === 'work') this.layout = 'both';
		if (this.paper !== documentId && !fromHistory) this.onNavigate?.({ paper: documentId, work: this.work });
		this.paper = documentId;
		const kalendarNew = documentId === logic.KALENDAR_DOCUMENT && !logic.kalendarHeld(this.save);
		logic.readDocument(this.save, documentId);
		if (kalendarNew) this.say(UI_TEXT.labels.Kalendar.lent);
		playCue('paper');
		this.persist();
	}

	/** Shows a surface in the working pane. */
	go(work: Work, fromHistory = false): void {
		if (this.layout === 'paper') this.layout = 'both';
		if (this.work !== work && !fromHistory) this.onNavigate?.({ paper: this.paper, work });
		this.work = work;
	}

	/** Marks a term in a paper. `mention` is the term as written, which for a person may show more of the name than the slip yet says. */
	collect(slipId: string, mention = ''): void {
		if (logic.collectSlip(this.save, slipId, mention)) {
			playCue('slip');
			this.lastSlip = slipId;
			this.persist();
		}
	}

	/** Marks a face in a paper: it is pinned to the board. */
	pin(likenessId: string): void {
		if (logic.pinLikeness(this.save, likenessId)) {
			playCue('slip');
			this.lastFace = likenessId;
			this.say(UI_TEXT.labels.Messages.facePinned, false);
			this.afterBoardChange();
		}
	}

	markAll(documentId: string): void {
		const { slips, faces } = logic.markAll(this.save, documentId);
		if (slips + faces === 0) return;
		playCue('slip');
		const parts = [
			slips > 0 ? fill(slips === 1 ? UI_TEXT.templates.markedSlip : UI_TEXT.templates.markedSlips, { n: slips }) : '',
			faces > 0 ? fill(faces === 1 ? UI_TEXT.templates.markedFace : UI_TEXT.templates.markedFaces, { n: faces }) : ''
		];
		this.say(fill(UI_TEXT.templates.markedFrom, { what: parts.filter(Boolean).join(UI_TEXT.templates.and) }), false);
		this.afterBoardChange();
	}

	search(term: string): void {
		this.indexResult = logic.searchIndex(this.save, term);
		if (this.indexResult.dealt > 0) playCue('slip');
		this.persist();
	}

	/** Takes a card from the Registry counter, which sends its document to the Intray. */
	takeCard(documentId: string): void {
		const card = this.save.indexCards.find((candidate) => candidate.document === documentId);
		const added = logic.takeIndexCard(this.save, documentId);
		if (!card || added.length === 0) return;
		playCue('paper');
		logic.record(this.save, fill(UI_TEXT.templates.logIndex, { word: card.term, titles: this.titles(added) }));
		this.persist();
	}

	requisition(recordClass: RecordClass, keys: string[], date?: RepublicanDate): logic.RequisitionResult {
		const result = logic.requisition(this.save, recordClass, keys, date);
		if (result.status === 'released' && !result.already) {
			playCue('paper');
			logic.record(this.save, fill(UI_TEXT.templates.logRequisition, { title: result.document.title }));
		}
		if (result.status === 'released') this.read(result.document.id);
		this.afterBoardChange();
		return result;
	}

	setBlank(blankId: string, value: BlankValue | undefined): void {
		if (this.save.ticked.includes(blankId)) return;
		if (value === undefined) delete this.save.report[blankId];
		else this.save.report[blankId] = value;
		this.persist();
	}

	private announce(what: string, verdict: Verdict, unit: string): void {
		if (verdict.outcome === 'countersigned') {
			playCue('stamp');
			logic.record(this.save, fill(UI_TEXT.templates.logCountersigned, { what, note: verdict.note }));
			if (verdict.released.length > 0) logic.record(this.save, fill(UI_TEXT.templates.added, { titles: this.titles(verdict.released) }));
			this.countersignature = { what, unit, note: verdict.note, released: verdict.released };
			this.dialog = 'countersigned';
			return;
		} else if (verdict.ticked > 0) {
			playCue('stamp');
			logic.record(this.save, `${what}: ${verdict.note}`);
		}
		if (verdict.released.length > 0) this.say(fill(UI_TEXT.templates.added, { titles: this.titles(verdict.released) }));
	}

	submitSection(sectionId: string, title: string): Verdict {
		const verdict = logic.submitSection(this.save, sectionId);
		this.announce(title, verdict, sectionId);
		this.afterBoardChange();
		if (this.save.ended) this.dialog = 'ending';
		return verdict;
	}

	setLedger(key: string, slipId: string | undefined): void {
		if (slipId === undefined) delete this.save.ledger[key];
		else this.save.ledger[key] = slipId;
		this.persist();
	}

	/** Sends the notebook's links up for the Registrar to reconcile. Nothing rests on it. */
	submitIdentities(): Verdict {
		const verdict = logic.submitIdentities(this.save);
		if (verdict.ticked > 0) {
			playCue('stamp');
			logic.record(this.save, `${UI_TEXT.labels.Notebook.whoIsWho}: ${verdict.note}`);
		}
		this.persist();
		return verdict;
	}

	submitLedger(): Verdict {
		const verdict = logic.submitLedger(this.save);
		this.announce('Schedule A', verdict, 'ledger');
		this.persist();
		return verdict;
	}

	/** After any change to cards or strings, let the Registry confirm what it can. */
	afterBoardChange(): void {
		const confirmation = logic.confirmBoard(this.save);
		if (confirmation.persons.length > 0) {
			playCue('stamp');
			this.say(fill(UI_TEXT.templates.boardEstablishes, { names: confirmation.persons.map((id) => this.label(id)).join('; '), titles: this.titles(confirmation.files) }));
		}
		if (confirmation.strings > 0) {
			const sheets = confirmation.sheets.length > 0 ? fill(UI_TEXT.templates.boardSheets, { titles: this.titles(confirmation.sheets) }) : '';
			this.say(fill(UI_TEXT.templates.boardConfirms, { n: confirmation.strings }) + sheets);
		}
		this.persist();
	}

	setCardField(cardId: string, field: 'name' | 'post' | 'place', slipId: string | undefined): void {
		const card = this.save.cards.find((candidate) => candidate.id === cardId);
		if (!card || card.locked) return;
		card[field] = slipId;
		this.afterBoardChange();
	}

	moveCard(cardId: string, x: number, y: number): void {
		const card = this.save.cards.find((candidate) => candidate.id === cardId);
		if (!card) return;
		card.x = Math.max(0, x);
		card.y = Math.max(0, y);
	}

	tidy(columns: number): void {
		logic.tidyBoard(this.save, columns);
		this.persist();
	}

	merge(fromId: string, intoId: string): void {
		if (logic.mergeCards(this.save, fromId, intoId)) this.afterBoardChange();
		else this.say(UI_TEXT.labels.Messages.establishedFixed, false);
	}

	addBlank(): void {
		logic.addBlankCard(this.save);
		this.persist();
	}

	removeBlank(cardId: string): void {
		if (logic.removeBlankCard(this.save, cardId)) this.persist();
	}

	split(cardId: string): void {
		if (logic.splitCard(this.save, cardId)) this.afterBoardChange();
	}

	tie(from: string, to: string, type: StringType): void {
		if (logic.tieString(this.save, from, to, type)) this.afterBoardChange();
	}

	cut(stringId: string): void {
		this.save.strings = this.save.strings.filter((string) => string.id !== stringId || string.locked);
		this.persist();
	}

	note(text: string, documentId?: string): void {
		logic.addNote(this.save, text, documentId);
		this.persist();
	}

	dropNote(noteId: string): void {
		this.save.notes = this.save.notes.filter((note) => note.id !== noteId);
		this.persist();
	}

	/** Says that a cover name or description is the same as another slip, or with no target takes that back. */
	link(aliasId: string, targetId: string | undefined): void {
		if (logic.linkSlips(this.save, aliasId, targetId)) this.persist();
		else this.say(UI_TEXT.labels.Messages.circle, false);
	}

	/** What to write beside a cover name or description in the papers: who the clerk, or the Registrar, takes it to be. */
	identity(aliasId: string): { text: string; inked: boolean } | undefined {
		const found = logic.identify(this.save, aliasId);
		if (found) return { text: this.label(found.is), inked: found.inked };
		const note = this.save.lexicon[aliasId];
		return note ? { text: note, inked: false } : undefined;
	}

	gloss(aliasId: string, text: string): void {
		if (text.trim()) this.save.lexicon[aliasId] = text;
		else delete this.save.lexicon[aliasId];
		this.persist();
	}

	hint(topicId: string): void {
		const step = this.save.hints[topicId] ?? 0;
		if (step >= 3) return;
		this.save.hints[topicId] = step + 1;
		this.save.hintOrder.push(`${topicId}#${step}`);
		this.persist();
	}

	toggle(setting: 'sound' | 'plain' | 'plainPinned' | 'tips'): void {
		this.save.settings[setting] = !this.save.settings[setting];
		if (setting === 'sound') setAmbience(this.save.settings.sound);
		this.persist();
	}

	/** Slides one strip of the concordance rule, or with 'all' carries the four along together. */
	slide(strip: logic.Strip | 'all', days: number): void {
		if (strip === 'all') logic.carryRule(this.save, days);
		else logic.slideStrip(this.save, strip, days);
		this.persist();
	}

	slideKalendar(days: number): void {
		logic.slideKalendar(this.save, days);
		this.persist();
	}

	pencil(parts?: logic.AlmanacPart[]): void {
		if (logic.pencilAlmanac(this.save, parts)) this.persist();
	}

	rubOut(index: number): void {
		delete this.save.almanac[index];
		this.persist();
	}

	turnRuleTo(index: number): void {
		logic.turnRuleTo(this.save, index);
		this.persist();
	}

	/** Lays the open paper aside for comparison, so that another can be read beside it. */
	compare(documentId: string): void {
		this.compareWith = documentId;
		this.go('compare');
	}
}

export const game = new Game();
