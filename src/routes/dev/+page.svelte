<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { DOCUMENT_BY_ID, RECORD_CLASSES, SECTIONS } from '#lib/case/content/index.ts';
	import { formatDate } from '#lib/case/calendar.ts';
	import { devToolsOpen } from '#lib/dev/flag.ts';
	import { canChooseFolder, chooseFolder, folderOf, reconnect, rememberedFolder, serverFolder, browserSlot } from '#lib/dev/folder.ts';
	import { bring, chainOf, describe, needsOf, reach, rollBack, type Brought, type Milestone, type Origin, type Reach } from '#lib/dev/reach.ts';
	import { connect, keep, listSaves, load, needsKeeping, parseSave, readManifest, setDefault, summarise, unload, writeBack, type Folder, type KeptSave, type Outcome } from '#lib/dev/saves.ts';
	import { SAVE_KEY, newSave, type Save } from '#lib/game/logic.ts';
	import { playerTokens, slipLabel } from '#lib/game/markup.ts';

	// Not part of the game: this page's wording is not in UI_TEXT and is not listed in the writing review.
	/** The save as it stood before the last change made here, so that the change can be undone. */
	const BACKUP_KEY = 'the-department.save.before-dev';

	type Pane = 'saves' | 'documents' | 'searches' | 'requisitions';
	const PANES: Pane[] = ['saves', 'documents', 'searches', 'requisitions'];

	let save = $state<Save>(newSave());
	let loaded = $state(false);
	let pane = $state<Pane>('saves');
	/** The milestone as the select holds it: the Finding's index, then `b` (before sending up) or `a` (after countersigning). */
	let chosen = $state('0b');
	const milestone = $derived<Milestone>({ finding: Number(chosen.slice(0, -1)), after: chosen.endsWith('a') });
	let bearingOnly = $state(false);
	let said = $state('');
	let backedUp = $state<string>();

	// The saves folder.
	let handle = $state<FileSystemDirectoryHandle>();
	let granted = $state(false);
	let kept = $state<KeptSave[]>([]);
	let fallback = $state<string>();
	let inPlay = $state<string | null>(null);
	let keepAs = $state('');
	/** The folder the dev server keeps saves in, when this page came from it. Preferred to a chosen folder, and needs no leave. */
	let onDisk = $state<{ folder: Folder; path: string }>();
	let probed = $state(false);
	const folder = $derived<Folder | undefined>(onDisk?.folder ?? (handle && granted ? folderOf(handle) : undefined));

	// Filters for the long lists.
	let documentFilter = $state('');
	let onlyMissing = $state(false);
	let searchFilter = $state('');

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
	const needs = $derived(found && whole ? needsOf(whole, found.documents, !bearingOnly) : undefined);

	const HOW: Record<Origin['how'], string> = {
		box: 'Sent down in a box',
		index: 'From the card index',
		record: 'By requisition',
		personal: 'Personal files',
		cross: 'Cross-index sheets',
		notice: "Registrar's notices",
		attachment: 'Attached to another paper'
	};
	const stateOf = (id: string): string => (save.read.includes(id) ? 'read' : save.pulled.includes(id) ? 'in the Cabinet' : 'not yet had');
	const documentGroups = $derived.by(() => {
		if (!found) return [];
		const words = documentFilter.trim().toLowerCase();
		const shown = found.documents.filter((id) => (!words || DOCUMENT_BY_ID[id].title.toLowerCase().includes(words)) && (!onlyMissing || !save.pulled.includes(id)));
		return (Object.keys(HOW) as Origin['how'][])
			.map((how) => ({ how, ids: shown.filter((id) => found.origins[id]?.how === how) }))
			.filter((group) => group.ids.length > 0);
	});
	const searches = $derived((found?.searches ?? []).filter((search) => !searchFilter.trim() || search.term.includes(searchFilter.trim().toLowerCase())));
	const requisitionGroups = $derived.by(() => {
		const groups = new Map<string, string[]>();
		for (const id of requisitions) {
			const origin = found?.origins[id];
			if (origin?.how === 'record') groups.set(origin.recordClass, [...(groups.get(origin.recordClass) ?? []), id]);
		}
		return [...groups.entries()];
	});

	onMount(() => {
		readSlot();
		chosen = save.countersigned.length >= SECTIONS.length ? `${SECTIONS.length - 1}a` : `${save.countersigned.length}b`;
		backedUp = backupTime();
		const fromHash = (): void => {
			const named = location.hash.slice(1) as Pane;
			pane = PANES.includes(named) ? named : save.started ? 'documents' : 'saves';
		};
		fromHash();
		window.addEventListener('hashchange', fromHash);
		window.addEventListener('storage', played);
		loaded = true;
		void (async () => {
			onDisk = await serverFolder();
			probed = true;
			if (onDisk) {
				const found = onDisk.folder;
				if (await needsKeeping(found, browserSlot)) await run(() => connect(found, browserSlot));
				else await refresh();
				return;
			}
			const remembered = canChooseFolder() ? await rememberedFolder() : undefined;
			if (!remembered) return;
			handle = remembered.handle;
			granted = remembered.granted;
			await refresh();
		})();
		return () => {
			window.removeEventListener('hashchange', fromHash);
			window.removeEventListener('storage', played);
			clearTimeout(writing);
		};
	});

	/** When the game, in another tab, saves its play, this page takes it up and writes it to the save's file a moment later. */
	let writing: ReturnType<typeof setTimeout> | undefined;
	let written = $state<string>();
	function played(event: StorageEvent): void {
		if (event.key !== SAVE_KEY) return;
		readSlot();
		clearTimeout(writing);
		writing = setTimeout(async () => {
			const into = browserSlot.loaded;
			if (folder && into && (await writeBack(folder, browserSlot))) {
				written = `${into} written at ${new Date().toLocaleTimeString('en-GB')}`;
				await refresh();
			}
		}, 2000);
	}

	function show(next: Pane): void {
		pane = next;
		goto(`#${next}`, { shallow: true, replace: true, state: {} });
	}

	/** Takes up the save in play as the browser holds it now. */
	function readSlot(): void {
		const text = browserSlot.text;
		const parsed = parseSave(text);
		save = parsed ? { ...newSave(), ...parsed } : newSave();
		inPlay = browserSlot.loaded;
		backedUp = backupTime();
	}

	async function refresh(): Promise<void> {
		if (!folder) return;
		kept = await listSaves(folder);
		fallback = (await readManifest(folder)).default;
		inPlay = browserSlot.loaded;
	}

	async function run(step: () => Promise<Outcome>): Promise<void> {
		try {
			said = (await step()).said;
		} catch (error) {
			said = `That failed: ${(error as Error).message}`;
		}
		readSlot();
		await refresh();
	}

	async function pickFolder(): Promise<void> {
		try {
			handle = await chooseFolder();
		} catch {
			return;
		}
		granted = true;
		await run(() => connect(folderOf(handle!), browserSlot));
	}

	async function regain(): Promise<void> {
		if (!handle) return;
		granted = await reconnect(handle);
		if (granted) await run(() => connect(folderOf(handle!), browserSlot));
	}

	function backupTime(): string | undefined {
		try {
			const kept = JSON.parse(localStorage.getItem(BACKUP_KEY) ?? 'null') as { at: string; loaded?: string | null } | null;
			// A copy taken while another save was in play would be put back into the wrong file, so it is not offered.
			return kept && (kept.loaded ?? null) === browserSlot.loaded ? kept.at : undefined;
		} catch {
			return undefined;
		}
	}

	/** Keeps the save as it is now, before it is changed. One copy is kept: the state before the most recent change. */
	function backUp(): void {
		localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: new Date().toISOString(), save: browserSlot.text, loaded: browserSlot.loaded }));
		backedUp = backupTime();
	}

	function restore(): void {
		const kept = JSON.parse(localStorage.getItem(BACKUP_KEY) ?? 'null') as { at: string; save: string | null } | null;
		if (!kept?.save || !backedUp) return;
		browserSlot.text = kept.save;
		readSlot();
		said = `Save put back as it stood at ${new Date(kept.at).toLocaleString('en-GB')}.`;
	}

	function download(): void {
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([browserSlot.text ?? '{}'], { type: 'application/json' }));
		link.download = `the-department-save-${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.json`;
		link.click();
		URL.revokeObjectURL(link.href);
	}

	function persist(): void {
		browserSlot.text = JSON.stringify(save);
	}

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

	/** Puts the save back to the milestone chosen, whatever lies beyond it. */
	function roll(): void {
		if (!whole) return;
		backUp();
		const back = rollBack(save, whole);
		save = back.save;
		said = `Save set to the milestone: ${back.removed} document${back.removed === 1 ? '' : 's'} taken out of the Filing Cabinet and ${back.added} added, ${save.pulled.length} in it now (${save.read.length} read), ${save.countersigned.length} Finding${save.countersigned.length === 1 ? '' : 's'} countersigned. Slips, notes and the Board were begun again.`;
		persist();
	}

	const playing = $derived(save.started ? summarise(save) : undefined);
</script>

<svelte:head><title>The Department: dev tools</title></svelte:head>

{#snippet chain(id: string)}
	{#if whole}
		<ol class="chain">
			{#each chainOf(whole, id, label) as step, index (index)}<li>{step}</li>{/each}
		</ol>
	{/if}
{/snippet}

<div class="dev">
	<header>
		<h1>Dev tools</h1>
		<p class="playing">
			{#if playing}
				In play: <strong>{inPlay ?? 'not kept in a file'}</strong>
				<span class="muted">({playing.clerk}; {playing.findings} of {playing.of} Findings countersigned; {playing.documents} documents)</span>
			{:else}
				No save in play.
			{/if}
		</p>
		<a href={resolve('/')} data-sveltekit-reload>Back to the game</a>
	</header>

	{#if !devToolsOpen()}
		<p>The dev tools are locked.</p>
	{:else if !loaded}
		<p>Reading the save.</p>
	{:else}
		<div class="frame">
			<aside class="side">
				<nav class="panes" aria-label="Dev tools">
					<button class:on={pane === 'saves'} onclick={() => show('saves')}>Saves <span class="muted">({kept.length})</span></button>
					{#if found}
						<button class:on={pane === 'documents'} onclick={() => show('documents')}>Documents <span class="muted">({found.documents.length})</span></button>
						<button class:on={pane === 'searches'} onclick={() => show('searches')}>Searches <span class="muted">({found.searches.length})</span></button>
						<button class:on={pane === 'requisitions'} onclick={() => show('requisitions')}>Requisitions <span class="muted">({requisitions.length})</span></button>
					{/if}
				</nav>

				{#if found && whole}
					<section class="controls">
						<label>
							<span class="caption">Milestone</span>
							<select bind:value={chosen}>
								{#each SECTIONS as section, index (section.id)}
									<option value="{index}b">Before sending up {section.numeral}{index === save.countersigned.length ? ' (your save)' : ''}</option>
									<option value="{index}a">{section.numeral} countersigned</option>
								{/each}
							</select>
						</label>
						<label class="tick"><input type="checkbox" bind:checked={bearingOnly} /> Only documents bearing on the Findings so far</label>
						<button onclick={() => act(false)}>Add {found.documents.length} Documents</button>
						<button onclick={() => act(true)}>Add Them & All Their Slips</button>
						<button onclick={roll}>Roll Back to This Milestone</button>
						{#if backedUp}<button onclick={restore}>Undo the Last Change <span class="muted">({new Date(backedUp).toLocaleString('en-GB')})</span></button>{/if}
						<button onclick={download}>Download the Save</button>
						{#if whole.guessed.length > 0}<p class="warn">Had only by guessing a date no document gives: {whole.guessed.map((id) => DOCUMENT_BY_ID[id].title).join('; ')}.</p>{/if}
						{#if whole.stuck.length > 0}<p class="warn">The walk could not get these Findings countersigned: {whole.stuck.map(numeralOf).join(', ')}.</p>{/if}
						<details class="about">
							<summary>What these buttons do</summary>
							<p>
								All three write to the save in play: they countersign Findings with the right answers and name cards on the Board, so they spoil whatever they do. The save is copied first, and the last change can be undone here.
								A milestone past your own shows documents you have not reached. Adding also does whatever normal play would have needed first:
								{#if needs}
									{needs.documents.length - found.documents.length} further documents in the chains, the searches and requisitions themselves, the slips they were asked with,
									{needs.findings} Finding{needs.findings === 1 ? '' : 's'} countersigned{needs.ledger ? ' with the Schedule' : ''}, {needs.persons.length} card{needs.persons.length === 1 ? '' : 's'} established and {needs.relations.length} connection{needs.relations.length === 1 ? '' : 's'} confirmed.
								{/if}
								Nothing is marked as read. The walk looks up a head of the card index only once it is written in something already on the Desk, and requisitions only with slips already marked.
							</p>
							<p>Rolling back begins the file again and replays it to the milestone: whatever lies beyond it goes, documents you had read stay read, and your own slips, notes and Board are begun again. The review tool then lists only what the rolled-back save has read.</p>
							<p>A change here is made to the save in play. If it is kept in a file, the file is brought up to date when you write it back or unload it.</p>
						</details>
					</section>
				{/if}
				{#if said}<p class="said" role="status">{said}</p>{/if}
			</aside>

			<main>
				{#if pane === 'saves'}
					<h2>Saves</h2>
					{#if !probed}
						<p class="muted">Looking for the saves folder…</p>
					{:else if onDisk}
						<div class="row">
							<span>Folder: <strong>{onDisk.path}</strong></span>
							<span class="muted">Kept by the dev server. Set <code>SAVES_DIR</code> before starting it to use another folder.</span>
						</div>
					{:else if !canChooseFolder()}
						<p class="warn">Saves are kept by the dev server, and this page did not come from it. Run <code>bun run dev</code> and open /dev there.</p>
					{:else if !handle}
						<p>Choose a folder to keep saves in. The save in play is kept there at once, and becomes the default.</p>
						<button onclick={pickFolder}>Choose a Folder for Saves</button>
					{:else if !granted}
						<p>The browser needs leave to use the folder <strong>{handle.name}</strong> again.</p>
						<div class="row">
							<button onclick={regain}>Reconnect to {handle.name}</button>
							<button onclick={pickFolder}>Choose Another Folder</button>
						</div>
					{:else}
						<div class="row">
							<span>Folder: <strong>{handle.name}</strong></span>
							<button onclick={pickFolder}>Choose Another Folder</button>
						</div>
					{/if}
					{#if folder}
						<section class="card">
							<h3>The Save in Play</h3>
							{#if playing}
								<p>
									{inPlay ?? 'Not kept in a file.'}
									{#if inPlay}<span class="muted">Written back on its own while this page is open beside the game{written ? `; ${written}` : ''}.</span>{/if}
								</p>
								<div class="row">
									{#if inPlay}
										<button onclick={() => run(async () => ((await writeBack(folder, browserSlot)) ? { done: true, said: `${inPlay} is up to date.` } : { done: false, said: 'Nothing to write back.' }))}>Write Back Now</button>
										<button onclick={() => run(() => unload(folder, browserSlot))}>Unload</button>
									{/if}
								</div>
								<form class="row" onsubmit={(event) => { event.preventDefault(); void run(() => keep(folder, browserSlot, keepAs)).then(() => (keepAs = '')); }}>
									<input bind:value={keepAs} placeholder="Name, e.g. Before Finding III" required />
									<button type="submit">Keep as a New Save</button>
								</form>
							{:else}
								<p class="muted">No save in play. Load one below, or begin a game.</p>
							{/if}
						</section>

						<table>
							<thead><tr><th>Save</th><th>Clerk</th><th>Findings</th><th>Documents</th><th></th></tr></thead>
							<tbody>
								{#each kept as entry (entry.name)}
									<tr class:have={entry.name === inPlay}>
										<td>{entry.name}{#if entry.name === fallback} <span class="badge">default</span>{/if}{#if entry.name === inPlay} <span class="badge">in play</span>{/if}</td>
										<td>{entry.summary.clerk}</td>
										<td>{entry.summary.findings} of {entry.summary.of}{entry.summary.ended ? ', ended' : ''}</td>
										<td>{entry.summary.documents} <span class="muted">({entry.summary.read} read)</span></td>
										<td class="actions">
											<button disabled={entry.name === inPlay} onclick={() => run(() => load(folder, browserSlot, entry.name))}>Load</button>
											<button disabled={entry.name === fallback} onclick={() => run(async () => (await setDefault(folder, entry.name), { done: true, said: `${entry.name} is the default.` }))}>Make Default</button>
										</td>
									</tr>
								{:else}
									<tr><td colspan="5" class="muted">No saves in this folder yet.</td></tr>
								{/each}
							</tbody>
						</table>
						<details class="about">
							<summary>How saves work</summary>
							<p>The game plays whichever save is in play in this browser. Loading a save writes the one in play back to its file first, then puts the chosen one in play. Unloading writes it back and puts the default in play, or leaves none if the default itself was unloaded.</p>
							<p>Under the dev server the folder is on disk at the path above, and any browser can use it. Without the dev server, Chrome and Edge can use a folder chosen here instead, and ask for leave on a click. While this page is open in another tab, each save the game makes is written to the file in play two seconds later. With this page closed, the file is brought up to date only by Write Back Now, loading another save or unloading. A game tab left open takes up a save loaded here without being reloaded.</p>
						</details>
					{/if}
				{:else if !found || !whole}
					<p>No file has been opened in this browser. Begin a game, or load a save.</p>
				{:else if pane === 'documents'}
					<h2>Documents <span class="muted">({found.documents.length} of {whole.documents.length} reachable)</span></h2>
					<div class="row">
						<input type="search" bind:value={documentFilter} placeholder="Filter by title" />
						<label class="tick"><input type="checkbox" bind:checked={onlyMissing} /> Only those not yet had</label>
					</div>
					{#each documentGroups as group (group.how)}
						<details class="group" open={!!documentFilter.trim()}>
							<summary>{HOW[group.how]} <span class="muted">({group.ids.length})</span></summary>
							<ul>
								{#each group.ids as id (id)}
									{@const document = DOCUMENT_BY_ID[id]}
									<li>
										<details>
											<summary class:have={save.pulled.includes(id)}>
												{document.title}
												<span class="muted">{stateOf(id)}{#if document.heads.length > 0}; bears on {document.heads.map(numeralOf).join(', ')}{/if}</span>
											</summary>
											<div class="how">{describe(found.origins[id], label)}</div>
											{@render chain(id)}
										</details>
									</li>
								{/each}
							</ul>
						</details>
					{:else}
						<p class="muted">Nothing matches.</p>
					{/each}
				{:else if pane === 'searches'}
					<h2>Card Index Searches <span class="muted">({found.searches.length})</span></h2>
					<input type="search" bind:value={searchFilter} placeholder="Filter by head" />
					<table>
						<thead><tr><th>Head</th><th>First written in</th><th>Turns up</th></tr></thead>
						<tbody>
							{#each searches as search (search.term)}
								<tr class:have={save.searches.some((past) => past.term.toLowerCase() === search.term)}>
									<td>{search.term}</td>
									<td>
										{#if search.seenIn.startsWith('finding:')}
											Finding {numeralOf(search.seenIn.slice(8))}
										{:else}
											<details>
												<summary>{DOCUMENT_BY_ID[search.seenIn].title}</summary>
												{@render chain(search.seenIn)}
											</details>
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
				{:else if pane === 'requisitions'}
					<h2>Requisition Slips <span class="muted">({requisitions.length})</span></h2>
					{#each requisitionGroups as [recordClass, ids] (recordClass)}
						<details class="group">
							<summary>{RECORD_CLASSES[recordClass as keyof typeof RECORD_CLASSES] ?? recordClass} <span class="muted">({ids.length})</span></summary>
							<ul>
								{#each ids as id (id)}
									{@const origin = found.origins[id]}
									{#if origin.how === 'record'}
										<li>
											<details>
												<summary class:have={save.pulled.includes(id)}>
													{origin.keys.map((key) => label(key.slip)).join(' + ')}{origin.date ? ` + ${formatDate(origin.date)}` : ''}
													<span class="muted">brings {DOCUMENT_BY_ID[id].title}</span>
													{#if origin.date && !origin.dateSeenIn}<span class="warn">the date is given in no document reached</span>{/if}
												</summary>
												{@render chain(id)}
											</details>
										</li>
									{/if}
								{/each}
							</ul>
						</details>
					{/each}
				{/if}
			</main>
		</div>
	{/if}
</div>

<style>
	.dev {
		padding: var(--space) calc(var(--space) * 2);
		font-size: 0.92rem;
	}

	header {
		display: flex;
		gap: calc(var(--space) * 2);
		justify-content: space-between;
		align-items: baseline;
		border-bottom: 3px double var(--line);
		margin-bottom: calc(var(--space) * 1.5);
	}

	h1 {
		font-size: 1.4rem;
		margin: 0;
	}

	.playing {
		flex: 1;
		margin: 0;
	}

	.frame {
		display: grid;
		grid-template-columns: 17rem minmax(0, 1fr);
		gap: calc(var(--space) * 2);
		align-items: start;
	}

	.side {
		position: sticky;
		top: var(--space);
		max-height: calc(100vh - var(--space) * 2);
		overflow-y: auto;
		display: grid;
		gap: var(--space);
	}

	.panes {
		display: grid;
		border: 1px solid var(--line);
	}

	.panes button {
		text-align: left;
		border: 0;
		border-left: 3px solid transparent;
		border-radius: 0;
		background: none;
		padding: calc(var(--space) * 0.6) var(--space);
	}

	.panes button.on {
		border-left-color: var(--accent);
		background: var(--surface-raised);
		font-weight: 600;
	}

	.controls {
		display: grid;
		gap: calc(var(--space) * 0.6);
		padding: var(--space);
		border: 1px solid var(--line);
		background: var(--surface-raised);
	}

	.controls > button {
		text-align: left;
	}

	.controls label {
		display: grid;
		gap: calc(var(--space) * 0.25);
	}

	.controls label.tick {
		display: flex;
		align-items: center;
	}

	.caption {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
	}

	main {
		min-width: 0;
	}

	h2 {
		font-size: 1rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0 0 var(--space);
	}

	h3 {
		font-size: 0.9rem;
		margin: 0 0 calc(var(--space) * 0.5);
	}

	select,
	input:not([type='checkbox']) {
		background: var(--surface-raised);
		border: 1px solid var(--line);
		padding: calc(var(--space) * 0.35);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
		align-items: center;
		margin-bottom: var(--space);
	}

	.card {
		border: 1px solid var(--line);
		padding: var(--space);
		margin-bottom: calc(var(--space) * 1.5);
	}

	.badge {
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		border: 1px solid var(--accent);
		color: var(--accent);
		padding: 0 calc(var(--space) * 0.3);
		margin-left: calc(var(--space) * 0.5);
	}

	.actions {
		white-space: nowrap;
	}

	.said {
		color: var(--ok);
		margin: 0;
	}

	.warn {
		color: var(--warn);
		margin: 0;
	}

	.muted {
		color: var(--ink-muted);
	}

	.about {
		font-size: 0.84rem;
		color: var(--ink-muted);
	}

	.about p {
		margin: calc(var(--space) * 0.5) 0 0;
	}

	summary {
		cursor: pointer;
	}

	.group {
		border-top: 1px solid var(--line);
		padding: calc(var(--space) * 0.5) 0;
	}

	.group > summary {
		font-weight: 600;
	}

	ul {
		list-style: none;
		margin: calc(var(--space) * 0.5) 0 0;
		padding-left: var(--space);
	}

	li {
		margin-bottom: calc(var(--space) * 0.4);
	}

	summary.have,
	tr.have td:first-child {
		color: var(--ok);
	}

	.how {
		color: var(--ink-muted);
		font-size: 0.86rem;
		margin: calc(var(--space) * 0.25) 0 0 var(--space);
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
		margin-top: var(--space);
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
