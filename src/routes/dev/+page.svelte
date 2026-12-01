<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import { DOCUMENT_BY_ID, SECTIONS } from '$lib/case/content';
	import { formatDate } from '$lib/case/calendar';
	import { devToolsOpen } from '$lib/dev/flag';
	import { bring, chainOf, describe, needsOf, reach, type Brought, type Milestone, type Reach } from '$lib/dev/reach';
	import { newSave, type Save } from '$lib/game/logic';
	import { playerTokens, slipLabel } from '$lib/game/markup';

	// Not part of the game: this page's wording is not in UI_TEXT and is not listed in the writing review.
	const STORAGE_KEY = 'the-department.save.v2';
	/** The save as it stood before the last change made here, so that the change can be undone. */
	const BACKUP_KEY = 'the-department.save.before-dev';

	let save = $state<Save>(newSave());
	let loaded = $state(false);
	/** The milestone as the select holds it: the Finding's index, then `b` (before sending up) or `a` (after countersigning). */
	let chosen = $state('0b');
	const milestone = $derived<Milestone>({ finding: Number(chosen.slice(0, -1)), after: chosen.endsWith('a') });
	let bearingOnly = $state(false);
	let said = $state('');
	let openChain = $state<string>();
	let backedUp = $state<string>();

	const tokens = $derived(playerTokens(save.clerk.given, save.clerk.gender));
	const label = (slip: string): string => slipLabel(slip, tokens);
	const whole = $derived<Reach | undefined>(loaded && save.started ? reach(milestone, save.clerk.given, save.clerk.gender) : undefined);
	const wanted = $derived(SECTIONS.slice(0, milestone.finding + (milestone.after ? 2 : 1)).map((section) => section.id));
	const bears = (id: string): boolean => DOCUMENT_BY_ID[id].heads.some((head) => wanted.includes(head));
	/** The same walk, cut down to the documents that bear on the Findings so far when that box is ticked. */
	const found = $derived<Reach | undefined>(
		whole && bearingOnly ? { ...whole, documents: whole.documents.filter(bears), searches: whole.searches.filter((search) => [...search.finds, ...search.withdrawn].some(bears)) } : whole
	);
	const requisitions = $derived((found?.documents ?? []).filter((id) => found?.origins[id]?.how === 'record'));
	const numeralOf = (head: string): string => SECTIONS.find((section) => section.id === head)?.numeral ?? head;

	onMount(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) save = { ...newSave(), ...(JSON.parse(raw) as Save) };
		} catch {
			// No save that can be read: the page says so.
		}
		chosen = save.countersigned.length >= SECTIONS.length ? `${SECTIONS.length - 1}a` : `${save.countersigned.length}b`;
		backedUp = backupTime();
		loaded = true;
	});

	function backupTime(): string | undefined {
		try {
			return (JSON.parse(localStorage.getItem(BACKUP_KEY) ?? 'null') as { at: string } | null)?.at;
		} catch {
			return undefined;
		}
	}

	/** Keeps the save as it is now, before it is changed. One copy is kept: the state before the most recent change. */
	function backUp(): void {
		localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: new Date().toISOString(), save: localStorage.getItem(STORAGE_KEY) }));
		backedUp = backupTime();
	}

	function restore(): void {
		const kept = JSON.parse(localStorage.getItem(BACKUP_KEY) ?? 'null') as { at: string; save: string | null } | null;
		if (!kept?.save) return;
		localStorage.setItem(STORAGE_KEY, kept.save);
		save = { ...newSave(), ...(JSON.parse(kept.save) as Save) };
		said = `Save put back as it stood at ${new Date(kept.at).toLocaleString('en-GB')}.`;
	}

	function download(): void {
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([localStorage.getItem(STORAGE_KEY) ?? '{}'], { type: 'application/json' }));
		link.download = `the-department-save-${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.json`;
		link.click();
		URL.revokeObjectURL(link.href);
	}

	function persist(): void {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
	}

	const needs = $derived(found && whole ? needsOf(whole, found.documents, !bearingOnly) : undefined);

	function report(brought: Brought): string {
		const parts = [
			`${brought.documents} document${brought.documents === 1 ? '' : 's'} added to the Filing Cabinet`,
			`${brought.slips} slip${brought.slips === 1 ? '' : 's'} filed`,
			...(brought.findings > 0 ? [`${brought.findings} Finding${brought.findings === 1 ? '' : 's'} countersigned`] : []),
			...(brought.persons > 0 ? [`${brought.persons} card${brought.persons === 1 ? '' : 's'} established on the Board`] : []),
			...(brought.connections > 0 ? [`${brought.connections} connection${brought.connections === 1 ? '' : 's'} confirmed`] : []),
			...(brought.forced.length > 0 ? [`${brought.forced.length} put in outright, the replay having failed to come by them: ${brought.forced.join(', ')}`] : [])
		];
		return `${parts.join('; ')}.`;
	}

	function act(allSlips: boolean): void {
		if (!found || !whole) return;
		backUp();
		said = report(bring(save, whole, found.documents, allSlips, !bearingOnly));
		persist();
	}
</script>

<svelte:head><title>The Department: dev tools</title></svelte:head>

<div class="dev">
	<header>
		<h1>Dev tools</h1>
		<a href="{base}/" data-sveltekit-reload>Back to the game</a>
	</header>

	{#if !devToolsOpen()}
		<p>The dev tools are locked.</p>
	{:else if !loaded}
		<p>Reading the save.</p>
	{:else if !save.started}
		<p>No file has been opened in this browser. Begin a game first.</p>
	{:else if found && whole}
		<section class="controls">
			<label>
				Milestone
				<select bind:value={chosen}>
					{#each SECTIONS as section, index (section.id)}
						<option value="{index}b">About to send up Finding {section.numeral}{index === save.countersigned.length ? ' (where your save stands)' : ''}</option>
						<option value="{index}a">Finding {section.numeral} countersigned: what is sent down with it, and no more</option>
					{/each}
				</select>
			</label>
			<label class="tick"><input type="checkbox" bind:checked={bearingOnly} /> Only documents that bear on the Findings up to this one</label>
			<div class="row">
				<button onclick={() => act(false)}>Add {found.documents.length} Documents to the Filing Cabinet</button>
				<button onclick={() => act(true)}>Add Them & All Their Slips</button>
				<button onclick={download}>Download the Save</button>
				{#if backedUp}<button onclick={restore}>Undo the Last Change ({new Date(backedUp).toLocaleString('en-GB')})</button>{/if}
			</div>
			{#if said}<p class="said" role="status">{said}</p>{/if}
			<p class="muted">
				Both buttons write to your real save: they countersign Findings with the right answers and name cards on the Board, so they spoil whatever they do. The save is copied first, and the last change can be undone here.
				A milestone past your own shows documents you have not reached. Either button also does to your save whatever normal play would have needed first:
				{#if needs}
					{needs.documents.length - found.documents.length} further documents in the chains, the searches and requisitions themselves, the slips they were asked with,
					{needs.findings} Finding{needs.findings === 1 ? '' : 's'} countersigned{needs.ledger ? ' with the Schedule' : ''}, {needs.persons.length} card{needs.persons.length === 1 ? '' : 's'} established and {needs.relations.length} connection{needs.relations.length === 1 ? '' : 's'} confirmed.
				{/if}
				Nothing is marked as read. The walk looks up a head of the card index only once it is written in something already on the Desk, and requisitions only with slips already marked.
			</p>
			{#if whole.guessed.length > 0}<p class="warn">Had only by guessing a date no document gives: {whole.guessed.map((id) => DOCUMENT_BY_ID[id].title).join('; ')}.</p>{/if}
			{#if whole.stuck.length > 0}<p class="warn">The walk could not get these Findings countersigned: {whole.stuck.map(numeralOf).join(', ')}.</p>{/if}
		</section>

		<section>
			<h2>Documents ({found.documents.length} of {whole.documents.length} reachable)</h2>
			<ol>
				{#each found.documents as id (id)}
					{@const document = DOCUMENT_BY_ID[id]}
					<li class:have={save.pulled.includes(id)}>
						<button class="link" onclick={() => (openChain = openChain === id ? undefined : id)}>{document.title}</button>
						<span class="muted">
							{save.read.includes(id) ? 'read' : save.pulled.includes(id) ? 'in the Cabinet' : 'not yet had'}{#if document.heads.length > 0}; bears on {document.heads.map(numeralOf).join(', ')}{/if}
						</span>
						<div class="how">{describe(found.origins[id], label)}</div>
						{#if openChain === id}
							<ol class="chain">
								{#each chainOf(whole, id, label) as step, index (index)}<li>{step}</li>{/each}
							</ol>
						{/if}
					</li>
				{/each}
			</ol>
		</section>

		<section>
			<h2>Card index searches ({found.searches.length})</h2>
			<table>
				<thead><tr><th>Head</th><th>First written in</th><th>Turns up</th></tr></thead>
				<tbody>
					{#each found.searches as search (search.term)}
						<tr class:have={save.searches.some((past) => past.term.toLowerCase() === search.term)}>
							<td>{search.term}</td>
							<td>
								{#if search.seenIn.startsWith('finding:')}
									Finding {numeralOf(search.seenIn.slice(8))}
								{:else}
									<button class="link" onclick={() => (openChain = openChain === `s:${search.term}` ? undefined : `s:${search.term}`)}>{DOCUMENT_BY_ID[search.seenIn].title}</button>
									{#if openChain === `s:${search.term}`}
										<ol class="chain">
											{#each chainOf(whole, search.seenIn, label) as step, index (index)}<li>{step}</li>{/each}
										</ol>
									{/if}
								{/if}
							</td>
							<td>
								{search.finds.map((id) => DOCUMENT_BY_ID[id].title).join('; ')}{#if search.withdrawn.length > 0}
									<span class="muted">{search.finds.length > 0 ? '; ' : ''}held back: {search.withdrawn.map((id) => DOCUMENT_BY_ID[id].title).join('; ')}</span>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>

		<section>
			<h2>Requisition slips ({requisitions.length})</h2>
			<ol>
				{#each requisitions as id (id)}
					{@const origin = found.origins[id]}
					{#if origin.how === 'record'}
						<li class:have={save.pulled.includes(id)}>
							<strong>{origin.recordClass}</strong>: {origin.keys.map((key) => label(key.slip)).join(' + ')}{origin.date ? ` + ${formatDate(origin.date)}` : ''}
							<span class="muted">brings {DOCUMENT_BY_ID[id].title}</span>
							{#if origin.date && !origin.dateSeenIn}<span class="warn">the date is given in no document reached</span>{/if}
							<ol class="chain">
								{#each chainOf(whole, id, label) as step, index (index)}<li>{step}</li>{/each}
							</ol>
						</li>
					{/if}
				{/each}
			</ol>
		</section>
	{/if}
</div>

<style>
	.dev {
		max-width: 70rem;
		margin: 0 auto;
		padding: calc(var(--space) * 2);
		font-size: 0.92rem;
	}

	header {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		border-bottom: 3px double var(--line);
		margin-bottom: calc(var(--space) * 2);
	}

	h1 {
		font-size: 1.4rem;
		margin: 0;
	}

	h2 {
		font-size: 1rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: calc(var(--space) * 3) 0 var(--space);
	}

	.controls {
		display: grid;
		gap: var(--space);
		padding: calc(var(--space) * 2);
		border: 1px solid var(--line);
		background: var(--surface-raised);
	}

	.controls label {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
		align-items: center;
	}

	select {
		background: var(--surface-raised);
		border: 1px solid var(--line);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
	}

	.said {
		color: var(--ok);
		margin: 0;
	}

	.warn {
		color: var(--warn);
	}

	.muted {
		color: var(--ink-muted);
		margin: 0;
	}

	ol {
		margin: 0;
		padding-left: calc(var(--space) * 3);
	}

	li {
		margin-bottom: calc(var(--space) * 0.75);
	}

	li.have > .link,
	tr.have td:first-child {
		color: var(--ok);
	}

	.link {
		border: 0;
		background: none;
		padding: 0;
		text-align: left;
		text-decoration: underline dotted;
		font: inherit;
	}

	.how {
		color: var(--ink-muted);
		font-size: 0.86rem;
	}

	.chain {
		margin: calc(var(--space) * 0.5) 0;
		padding: var(--space) var(--space) var(--space) calc(var(--space) * 4);
		border-left: 3px solid var(--accent);
		background: var(--surface-raised);
		font-size: 0.86rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		text-align: left;
		vertical-align: top;
		padding: calc(var(--space) * 0.5) var(--space);
		border-bottom: 1px solid var(--line);
	}

	th {
		font-size: 0.78rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
	}
</style>
