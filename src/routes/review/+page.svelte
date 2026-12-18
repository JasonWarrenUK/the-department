<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { byTitle, newSave, type Save } from '#lib/game/logic.ts';
	import { reviewItems, type ReviewGroup, type ReviewItem } from '#lib/review/items.ts';
	import { DOCUMENT_BY_ID } from '#lib/case/content/index.ts';
	import { playerTokens } from '#lib/game/markup.ts';
	import { handName } from '#lib/review/hand-names.ts';
	import { knownOf, newDetails, UNKNOWN_SOURCE, type Known, type NewDetail } from '#lib/review/known.ts';
	import { creditsFor, handLabel, type Hand, type Register } from '#lib/review/hands.ts';
	import { FORM_LABELS } from '#lib/review/making.ts';
	import { describePaper, paperFrom, paperNow, papersKnown, type PaperChoice } from '#lib/review/paper.ts';
	import { changesIn, formsIn, NO_ONE, peopleFor, rowsFor, SOMEONE_NEW, waysIn, withBlank, type Known as RowContext, type Row } from '#lib/review/rows.ts';
	import type { CaseDocument } from '#lib/case/types.ts';
	import { SYNTAX_MARKS } from '#lib/review/syntax.ts';

	interface Correction {
		/** `rebuilt`: a correction that has since been applied to the game. It needs nothing more from the reviewer. */
		status: 'corrected' | 'accepted' | 'rebuilt';
		title: string;
		where: string;
		/** The text as it stood when the correction was made. */
		original: string;
		text?: string;
		/** How the document was made, where the reviewer changed it, in the words of the lists and nothing more: the game's own ids for an author or a machine would give away who and whose it is to anyone who opened the file. */
		made?: string;
		/** Every other hand that was changed or added, by its label, in the same words. */
		hands?: Record<string, string>;
		/** The paper, where the reviewer changed it: its stock, watermark and what has been done to it. */
		paper?: string;
		/** Why, in the reviewer's words. The most useful part for drawing general lessons. */
		note?: string;
		/** Ticked by the reviewer: once the correction is applied, the piece is to come back as not yet reviewed. */
		keepUnreviewed?: boolean;
		/** What the reviewer could see of the document's hands at the time, in the words shown. When more can be seen, the piece comes back. */
		known?: Known;
		updated: string;
	}

	const LOCAL = 'the-department.review.v1';
	const GROUPS: ReviewGroup[] = ['Interface', 'The Registrar', 'The Finding', 'Hints', 'Papers'];

	let save = $state<Save>(newSave());
	let corrections = $state<Record<string, Correction>>({});
	let open = $state<string>();
	let draft = $state('');
	let note = $state('');
	let keepUnreviewed = $state(false);
	/** How the document in review was made: a row for each hand, and a blank one. */
	let rows = $state<Row[]>([]);
	let paper = $state<PaperChoice>();
	/** A saved choice of paper that the lists no longer hold. It is kept until another is chosen. */
	let keptPaper = $state<string>();
	let filter = $state<'all' | 'todo' | 'corrected' | 'accepted' | 'rebuilt'>('todo');
	let saved = $state<'file' | 'browser' | 'unsaved'>('unsaved');
	let copied = $state(false);
	/** The private register of authors, served only while the dev server runs. */
	let register = $state<Register>();

	const items = $derived(reviewItems(save));
	const seen = $derived(items.filter((item) => item.seen));
	const current = $derived(seen.find((item) => item.id === open));
	const documentId = $derived(current?.id.startsWith('paper:') ? current.id.slice('paper:'.length) : undefined);
	const tokens = $derived(playerTokens(save.clerk.given, save.clerk.gender));
	/**
	 * Each hand on a document with who wrote it and what they wrote it with. A hand is named only as far as the
	 * clerk could know it, by the same logic as the slips in the tray: see `handName`.
	 */
	const creditsOf = (id: string): { hand: Hand; name: string; material: string }[] =>
		register && DOCUMENT_BY_ID[id]
			? creditsFor(register, DOCUMENT_BY_ID[id]).map((credit) => ({
					hand: credit.hand,
					// A paper's source is a deduction where the stock does not say whose it is, until a document that says so has been read.
					name:
						credit.hand === 'paper' && credit.named === false && !(credit.revealedBy ?? []).some((revealing) => save.read.includes(revealing))
							? UNKNOWN_SOURCE
							: handName(save, tokens, register!.authors[credit.author], credit.hand, DOCUMENT_BY_ID[id].body),
					material: credit.material
				}))
			: [];
	const reviewed = $derived(documentId ? DOCUMENT_BY_ID[documentId] : undefined);
	const contextOf = (document: CaseDocument | undefined): RowContext | undefined => (register && document ? { save, tokens, register, document } : undefined);
	const context = $derived(contextOf(reviewed));
	const paperLists = $derived(register && reviewed ? papersKnown(save, register, reviewed) : undefined);
	const rowChanges = $derived(context ? changesIn(context, rows) : {});
	const paperChanged = $derived.by((): string | undefined => {
		if (!register || !reviewed || !paper) return undefined;
		const described = describePaper(paper);
		return described === describePaper(paperNow(register, reviewed)) ? keptPaper : described;
	});
	const madeChanged = $derived(!!rowChanges.made || !!rowChanges.hands || !!paperChanged);
	const credits = $derived(documentId ? creditsOf(documentId) : []);
	/** A correction applied to the game and marked to be looked at again: listed as not yet reviewed. */
	const reopened = (item: ReviewItem): boolean => corrections[item.id]?.status === 'rebuilt' && !!corrections[item.id].keepUnreviewed;
	/** What can be seen now of a document's hands. Nothing for any other piece, or where there is no register to read. */
	const knownNow = (itemId: string): Known | undefined => (register && itemId.startsWith('paper:') ? knownOf(creditsOf(itemId.slice('paper:'.length))) : undefined);
	/** What has come to light about each reviewed document since its review. */
	const lit = $derived(
		Object.fromEntries(
			seen.flatMap((item): [string, NewDetail[]][] => {
				const details = corrections[item.id] ? newDetails(corrections[item.id].known, knownNow(item.id) ?? {}) : [];
				return details.length > 0 ? [[item.id, details]] : [];
			})
		)
	);
	const status = (item: ReviewItem): 'todo' | 'corrected' | 'accepted' | 'rebuilt' => (reopened(item) || lit[item.id] ? 'todo' : (corrections[item.id]?.status ?? 'todo'));
	/** A document and the note on its paper stay together when documents are sorted. */
	const documentTitle = (item: ReviewItem): string => item.title.replace(/: held to the light$/, '');
	/** Documents go in order of title. Everything else stays in the order the player meets it. */
	const inOrder = (listed: ReviewItem[]): ReviewItem[] => [...listed].sort((a, b) => (a.group === 'Papers' ? byTitle(documentTitle(a), documentTitle(b)) : 0));
	const stale = (item: ReviewItem): boolean => !!corrections[item.id] && corrections[item.id].original !== item.text;
	const counts = $derived({
		seen: seen.length,
		unseen: items.length - seen.length,
		corrected: seen.filter((item) => status(item) === 'corrected').length,
		accepted: seen.filter((item) => status(item) === 'accepted').length,
		rebuilt: seen.filter((item) => status(item) === 'rebuilt').length
	});

	onMount(async () => {
		try {
			const raw = localStorage.getItem('the-department.save.v2');
			if (raw) save = { ...newSave(), ...(JSON.parse(raw) as Save) };
			corrections = JSON.parse(localStorage.getItem(LOCAL) ?? '{}') as Record<string, Correction>;
		} catch {
			// Start empty if the browser's storage cannot be read.
		}
		try {
			register = (await (await fetch('/__authors')).json()) as Register;
			if (!register.authors) register = undefined;
		} catch {
			// The built game has no register to read; the page simply leaves the authors out.
		}
		try {
			const onFile = (await (await fetch('/__review')).json()) as Record<string, Correction>;
			// The file and the browser's copy can each be ahead of the other: for each piece, the later one stands.
			const merged = { ...corrections };
			for (const [id, entry] of Object.entries(onFile)) {
				if (!merged[id] || entry.updated > merged[id].updated) merged[id] = { ...entry, known: entry.known ?? merged[id]?.known };
			}
			corrections = merged;
			saved = 'file';
			// Entries saved before the ids were left out still carry them, in this browser or in the file.
			const withIds = Object.values(corrections).filter((entry) => 'making' in entry);
			for (const entry of withIds) delete (entry as { making?: unknown }).making;
			// Documents reviewed before this was kept start from what can be seen of them now.
			const withoutKnown = seen.filter((item) => corrections[item.id] && !corrections[item.id].known && knownNow(item.id));
			for (const item of withoutKnown) corrections[item.id].known = knownNow(item.id);
			if (withIds.length + withoutKnown.length > 0) void persist();
		} catch {
			saved = 'browser';
		}
	});

	function choose(item: ReviewItem): void {
		open = item.id;
		draft = corrections[item.id]?.text ?? item.text;
		// A rebuilt piece starts a fresh review: its note was handled when it was rebuilt, and is shown beside it only when reopened.
		note = corrections[item.id]?.status === 'rebuilt' ? '' : (corrections[item.id]?.note ?? '');
		const document = item.id.startsWith('paper:') ? DOCUMENT_BY_ID[item.id.slice('paper:'.length)] : undefined;
		const entry = corrections[item.id]?.status === 'corrected' ? corrections[item.id] : undefined;
		chooseMaking(document, entry);
		keepUnreviewed = corrections[item.id]?.status === 'corrected' && !!corrections[item.id].keepUnreviewed;
	}

	/** Sets the lists to how a document was corrected to be made, or else to how it is made now. */
	function chooseMaking(document: CaseDocument | undefined, entry?: Correction): void {
		const known = contextOf(document);
		rows = known ? rowsFor(known, entry?.made, entry?.hands) : [];
		paper = undefined;
		keptPaper = undefined;
		if (!known) return;
		paper = paperNow(known.register, known.document);
		if (!entry?.paper) return;
		const found = paperFrom(entry.paper, papersKnown(save, known.register, known.document));
		if (found) paper = found;
		else keptPaper = entry.paper;
	}

	/** Someone else may have nothing in the chosen form: it falls back to one they can be given. */
	function whoChosen(row: Row): void {
		row.kept = undefined;
		const forms = context ? formsIn(context, row) : [];
		if (forms.length > 0 && !forms.includes(row.form)) row.form = forms[0];
		row.wayAt = 0;
		rows = withBlank(rows);
	}

	function formChosen(row: Row): void {
		row.kept = undefined;
		row.wayAt = 0;
	}

	const rowTitle = (row: Row): string => (row.added && row.who === NO_ONE && !row.kept ? 'Add another author' : handLabel(row.hand));

	/** `removed` is a review just taken away here, which the file must not put back. */
	async function persist(removed?: string): Promise<void> {
		try {
			// The file may have been changed since this page was opened: whatever is later there stands, and is not written over.
			const onFile = (await (await fetch('/__review')).json()) as Record<string, Correction>;
			for (const [id, entry] of Object.entries(onFile)) {
				if (id !== removed && (!corrections[id] || entry.updated > corrections[id].updated)) corrections[id] = entry;
			}
		} catch {
			// The built game has no file to read. The browser's copy stands.
		}
		const body = JSON.stringify(corrections, null, '\t');
		try {
			localStorage.setItem(LOCAL, body);
			saved = 'browser';
		} catch {
			saved = 'unsaved';
		}
		try {
			const response = await fetch('/__review', { method: 'POST', body });
			if (response.ok) saved = 'file';
		} catch {
			// The built game has no file to write to. The browser copy and the Copy button remain.
		}
	}

	function record(item: ReviewItem, kind: 'corrected' | 'accepted'): void {
		const changed = draft.trim() !== item.text.trim();
		corrections[item.id] = {
			status: kind === 'accepted' && !changed && !madeChanged ? 'accepted' : 'corrected',
			title: item.title,
			where: item.where,
			original: item.text,
			text: changed ? draft : undefined,
			made: rowChanges.made,
			hands: rowChanges.hands,
			paper: paperChanged,
			note: note.trim() || undefined,
			keepUnreviewed: kind === 'corrected' && keepUnreviewed ? true : undefined,
			known: knownNow(item.id) ?? corrections[item.id]?.known,
			updated: new Date().toISOString()
		};
		void persist();
	}

	/** The new details have been looked at and change nothing: the review stands as it was. */
	function noteDetails(item: ReviewItem): void {
		corrections[item.id].known = knownNow(item.id);
		corrections[item.id].updated = new Date().toISOString();
		void persist();
	}

	function clear(item: ReviewItem): void {
		delete corrections[item.id];
		draft = item.text;
		chooseMaking(reviewed);
		note = '';
		keepUnreviewed = false;
		void persist(item.id);
	}

	async function copyAll(): Promise<void> {
		try {
			await navigator.clipboard.writeText(JSON.stringify(corrections, null, '\t'));
			copied = true;
			setTimeout(() => (copied = false), 2500);
		} catch {
			copied = false;
		}
	}
</script>

<svelte:head><title>The Department: writing review</title></svelte:head>

<div class="review">
	<header>
		<div>
			<h1>Writing review</h1>
			<p class="muted">
				Only what you have already met in your own game is shown. {counts.seen} pieces seen, {counts.unseen} not yet and kept shut. {counts.corrected} corrected, {counts.rebuilt} rebuilt, {counts.accepted} accepted.
			</p>
		</div>
		<div class="tools">
			<span class="saved {saved}">
				{#if saved === 'file'}Saved to docs/review/corrections.json{:else if saved === 'browser'}Saved in this browser only{:else}Not saved{/if}
			</span>
			<button onclick={copyAll}>{copied ? 'Copied' : 'Copy all corrections'}</button>
			<a href={resolve('/review/canon')}>Canon verifier</a>
			<a href={resolve('/')}>Back to the game</a>
		</div>
	</header>

	<nav aria-label="Pieces of writing">
		<label class="filter">
			Show
			<select bind:value={filter}>
				<option value="todo">not yet reviewed</option>
				<option value="all">everything seen</option>
				<option value="corrected">corrected</option>
				<option value="rebuilt">rebuilt</option>
				<option value="accepted">accepted</option>
			</select>
		</label>
		{#each GROUPS as group (group)}
			{@const inGroup = items.filter((item) => item.group === group)}
			{@const subgroups = [...new Set(inGroup.map((item) => item.subgroup))]}
			{#if inGroup.some((item) => item.seen && (filter === 'all' || status(item) === filter))}
			<details class="group" open>
				<summary>{group} <span class="muted">({inGroup.filter((item) => item.seen).length} seen, {inGroup.filter((item) => !item.seen).length} unseen)</span></summary>
				{#each subgroups as subgroup (subgroup)}
					{@const inSub = inGroup.filter((item) => item.subgroup === subgroup)}
					{@const seenHere = inSub.filter((item) => item.seen)}
					{@const shown = inOrder(seenHere.filter((item) => filter === 'all' || status(item) === filter))}
					{#if shown.length > 0}
						<details class="subgroup">
							<summary>
								{subgroup}
								<span class="muted">
									({shown.length}{filter === 'all' ? '' : ` ${filter === 'todo' ? 'to review' : filter}`}{#if inSub.length > seenHere.length}, {inSub.length - seenHere.length} unseen{/if})
								</span>
							</summary>
							<ul>
								{#each shown as item (item.id)}
									<li>
										<button class="item {status(item)}" class:open={open === item.id} onclick={() => choose(item)}>
											<span class="mark" aria-hidden="true">{status(item) === 'corrected' ? '✎' : status(item) === 'rebuilt' ? '⚒' : status(item) === 'accepted' ? '✓' : '·'}</span>
											<span>{item.title}</span>
											<span class="state">{lit[item.id] ? `${corrections[item.id].status}, new details` : status(item) === 'todo' ? 'not reviewed' : status(item)}{#if reopened(item)}, rebuilt from your note{/if}{#if stale(item)}, text since changed{/if}</span>
										</button>
									</li>
								{:else}
									<li class="muted none">Nothing here.</li>
								{/each}
							</ul>
						</details>
					{/if}
				{/each}
			</details>
			{/if}
		{/each}
		{#if !seen.some((item) => filter === 'all' || status(item) === filter)}
			<p class="muted none">{filter === 'todo' ? 'Nothing left to review.' : filter === 'all' ? 'Nothing seen yet.' : `Nothing ${filter} yet.`}</p>
		{/if}
	</nav>

	<main>
		{#if current}
			<div class="heading">
				<h2>{current.title}</h2>
				<p class="muted">{current.where}</p>
				{#if stale(current)}
					<p class="warn">The text in the game has changed since you last dealt with this piece. The left side shows it as it is now.</p>
				{/if}
				{#if lit[current.id]}
					<p class="warn">
						New since your review.
						{#each lit[current.id] as detail (detail.label)}{detail.label}: {detail.was} is now {detail.now}.{' '}{/each}
						<button onclick={() => noteDetails(current)}>Keep My Review</button>
					</p>
				{/if}
			</div>
			<section class="pane" aria-label="Existing text">
				<h3>As it is</h3>
				<pre>{current.text}</pre>
			</section>
			<section class="pane" aria-label="Your corrected text">
				<h3><label for="draft">As it should be</label></h3>
				<textarea id="draft" bind:value={draft} spellcheck="true"></textarea>
				{#if context}
					<!-- Only what the player has met, and never a machine's owner. Places in a list, so that nothing on the page holds an author or a machine by its real id. -->
					<h3>How it was made</h3>
					{#each rows as row (row.hand)}
						<fieldset class="making">
							<legend>{rowTitle(row)}</legend>
							<label>
								Who
								<select bind:value={row.who} onchange={() => whoChosen(row)}>
									{#if row.added}<option value={NO_ONE}>No one</option>{/if}
									{#each peopleFor(context, row) as candidate, at (at)}<option value={at}>{candidate.label}{at === 0 && !row.added ? ' (as now)' : ''}</option>{/each}
									<option value={SOMEONE_NEW}>Someone new</option>
								</select>
							</label>
							{#if row.who === SOMEONE_NEW}
								<label>
									Name
									<input type="text" bind:value={row.name} oninput={() => (row.kept = undefined)} />
								</label>
							{/if}
							{#if row.who !== NO_ONE && !row.whoOnly}
								<label>
									How
									<select bind:value={row.form} onchange={() => formChosen(row)}>
										{#each formsIn(context, row) as candidate (candidate)}<option value={candidate}>{FORM_LABELS[candidate]}</option>{/each}
									</select>
								</label>
								<label>
									{row.form === 'hand' ? 'Handwriting' : row.form === 'typed' ? 'Machine' : 'Press'}
									<select bind:value={row.wayAt} onchange={() => (row.kept = undefined)}>
										{#each waysIn(context, row) as candidate, at (at)}<option value={at}>{candidate.label}</option>{/each}
									</select>
								</label>
							{/if}
						</fieldset>
						{#if row.kept}<p class="muted small">Your saved choice: {row.kept}. It is kept unless you choose another.</p>{/if}
					{/each}
					{#if paper && paperLists}
						<fieldset class="making">
							<legend>Paper</legend>
							<label>
								Stock
								<select bind:value={paper.stock} onchange={() => (keptPaper = undefined)}>
									{#each paperLists.stocks as stock (stock)}<option value={stock}>{stock}</option>{/each}
								</select>
							</label>
							<label>
								Watermark
								<select bind:value={paper.watermark} onchange={() => (keptPaper = undefined)}>
									{#each paperLists.watermarks as watermark (watermark)}<option value={watermark}>{watermark}</option>{/each}
								</select>
							</label>
							<label>
								Anything else
								<input type="text" bind:value={paper.also} placeholder="e.g. a new stock, watermark or fold" oninput={() => (keptPaper = undefined)} />
							</label>
							{#if paperLists.wear.length > 0}
								<div class="wear" role="group" aria-label="What has been done to the paper">
									{#each paperLists.wear as mark (mark)}
										<label><input type="checkbox" value={mark} bind:group={paper.wear} onchange={() => (keptPaper = undefined)} /> {mark}</label>
									{/each}
								</div>
							{/if}
						</fieldset>
						{#if keptPaper}<p class="muted small">Your saved choice: {keptPaper}. It is kept unless you choose another.</p>{/if}
					{/if}
				{/if}
				<label for="note">Why (optional, but it is what general lessons are drawn from)</label>
				<textarea id="note" class="note" bind:value={note} rows="2" placeholder="e.g. too jokey for the Registrar; she would not explain herself"></textarea>
				{#if reopened(current) && corrections[current.id].note}
					<p class="muted small">Your note last time: {corrections[current.id].note}</p>
				{/if}
				<label class="keep">
					<input type="checkbox" bind:checked={keepUnreviewed} />
					Keep Unreviewed
					<span class="muted">(once this correction is applied, list the piece as not yet reviewed)</span>
				</label>
				<div class="row">
					<button class="primary" onclick={() => record(current, 'corrected')} disabled={(draft.trim() === current.text.trim() && !note.trim() && !madeChanged)}>Save correction</button>
					<button onclick={() => record(current, 'accepted')} disabled={draft.trim() !== current.text.trim() || madeChanged}>Accept as it is</button>
					<button onclick={() => (draft = current.text)} disabled={draft === current.text}>Start again from the original</button>
					{#if corrections[current.id]}<button onclick={() => clear(current)}>Remove my review</button>{/if}
				</div>
			</section>
			{#if credits.length > 0}
				<!-- From the private register of authors: the stationery is kept with the author, not in anyone's head. -->
				<section class="syntax" aria-label="Hands on this document">
					<h3>Hands on this document</h3>
					<dl>
						{#each credits as credit (credit.hand)}
							<dt>{handLabel(credit.hand)}</dt>
							<dd>{credit.name}{credit.material ? `: ${credit.material}` : ''}.</dd>
						{/each}
					</dl>
				</section>
			{/if}
			<!-- Kept in one table (`#lib/review/syntax.ts`) that a test holds to the parser, so that it cannot fall behind the marks the game understands. -->
			<section class="syntax" aria-label="Marks">
				<h3>Marks</h3>
				{#each [{ group: 'line', title: 'At the start of a line' }, { group: 'within', title: 'Within a line' }] as part (part.group)}
					<h4>{part.title}</h4>
					<dl>
						{#each SYNTAX_MARKS.filter((entry) => entry.group === part.group) as entry (entry.review)}
							<dt><code>{entry.review}</code></dt>
							<dd>
								{entry.meaning}
							</dd>
						{/each}
					</dl>
				{/each}
				<p class="muted small">A mark says only that something was added. Its pencil or ink comes from who added it, so there is no colour to declare. The annotators are numbered under "Hands on this document".</p>
				<p class="muted small">Words that can be marked are shown without their marks, and you need not keep which: they are put back when a correction is applied.</p>
			</section>
		{:else}
			<p class="muted empty">Choose a piece of writing on the left. Papers appear here once you have read them in the game; the Registrar's notes once she has written them; hints once you have asked for them.</p>
		{/if}
	</main>
</div>

<style>
	.review {
		display: grid;
		height: 100vh;
		grid-template-columns: 20rem minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr);
		grid-template-areas: 'header header' 'nav main';
	}

	header {
		grid-area: header;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: calc(var(--space) * 2);
		padding: var(--space) calc(var(--space) * 2);
		border-bottom: 3px double var(--line);
		background: var(--surface-raised);
	}

	h1 {
		font-size: 1.4rem;
		margin: 0;
	}

	header p {
		margin: 0;
		font-size: 0.85rem;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
		align-items: center;
		font-size: 0.82rem;
	}

	.saved.file {
		color: var(--ok);
	}

	.saved.browser {
		color: var(--warn);
	}

	.saved.unsaved {
		color: var(--danger);
	}

	nav {
		grid-area: nav;
		overflow-y: auto;
		padding: var(--space) calc(var(--space) * 1.5) calc(var(--space) * 6);
		border-right: 1px solid var(--line);
		font-size: 0.86rem;
	}

	.filter {
		display: flex;
		gap: var(--space);
		align-items: center;
		margin-bottom: var(--space);
	}

	.filter select {
		flex: 1;
		background: var(--surface-raised);
		border: 1px solid var(--line);
	}

	.group > summary {
		font-family: var(--font-display);
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: calc(var(--space) * 1.5) 0 calc(var(--space) * 0.5);
		cursor: pointer;
	}

	.subgroup {
		margin-left: var(--space);
	}

	.subgroup > summary {
		cursor: pointer;
		padding: calc(var(--space) * 0.35) 0;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.item {
		width: 100%;
		display: grid;
		grid-template-columns: 1.2em 1fr;
		gap: 0 4px;
		text-align: left;
		border: 0;
		border-left: 3px solid transparent;
		border-radius: 0;
		background: none;
		padding: calc(var(--space) * 0.4) calc(var(--space) * 0.75);
	}

	.item.open {
		border-left-color: var(--accent);
		background: var(--surface-raised);
	}

	.state {
		grid-column: 2;
		font-size: 0.72rem;
		color: var(--ink-muted);
	}

	.item.corrected .mark,
	.item.corrected .state {
		color: var(--accent-2);
	}

	.item.rebuilt .mark,
	.item.rebuilt .state,
	.item.accepted .mark,
	.item.accepted .state {
		color: var(--ok);
	}

	.none {
		padding: 0 var(--space);
	}

	main {
		grid-area: main;
		overflow-y: auto;
		padding: calc(var(--space) * 2);
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		grid-template-rows: auto auto auto;
		gap: calc(var(--space) * 2);
		align-content: start;
	}

	.heading {
		grid-column: 1 / -1;
	}

	.heading h2 {
		margin: 0;
	}

	.heading p {
		margin: 0;
	}

	.warn {
		color: var(--warn);
	}

	.pane {
		display: flex;
		flex-direction: column;
		gap: var(--space);
		min-width: 0;
	}

	h3 {
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
		margin: 0;
	}

	pre,
	textarea {
		font-family: var(--font-body);
		font-size: 1rem;
		line-height: 1.55;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		margin: 0;
		padding: calc(var(--space) * 2);
		border: 1px solid var(--line);
		background: var(--surface-raised);
	}

	pre {
		background: color-mix(in oklab, var(--ink) 4%, var(--surface-raised));
	}

	#draft {
		min-height: 55vh;
		resize: vertical;
		border-color: var(--accent);
	}

	.making {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--space);
		margin: 0;
		padding: 0;
		border: 0;
	}

	.making label {
		font-size: 0.85rem;
		color: var(--ink-muted);
	}

	.making legend {
		padding: 0;
		font-size: 0.92rem;
	}

	.wear {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space) * 0.5) calc(var(--space) * 2);
	}

	.making select,
	.making input[type='text'] {
		display: block;
		width: 100%;
		font-family: var(--font-body);
		font-size: 0.92rem;
		padding: var(--space);
		border: 1px solid var(--line);
		background: var(--surface-raised);
		color: var(--ink);
	}

	.note {
		min-height: 0;
		font-size: 0.92rem;
	}

	.keep {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--space) * 0.75);
		font-size: 0.92rem;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
	}

	.row button {
		font-size: 0.85rem;
	}

	.small {
		font-size: 0.8rem;
	}

	/* The marks Jason can use, beneath the two panes and across both. */
	.syntax {
		grid-column: 1 / -1;
		padding-top: var(--space);
		border-top: 1px solid var(--line);
		font-size: 0.86rem;
	}

	.syntax h3 {
		margin: 0 0 var(--space);
	}

	.syntax h4 {
		margin: var(--space) 0 calc(var(--space) * 0.5);
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
	}

	.syntax dl {
		display: grid;
		grid-template-columns: 12rem minmax(0, 1fr);
		gap: calc(var(--space) * 0.4) calc(var(--space) * 2);
		margin: 0;
	}

	.syntax dt {
		white-space: pre;
	}

	.syntax dd {
		margin: 0;
	}


	.empty {
		grid-column: 1 / -1;
		max-width: 40rem;
	}
</style>
