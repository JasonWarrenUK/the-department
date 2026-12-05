<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { newSave, type Save } from '#lib/game/logic.ts';
	import { playerTokens } from '#lib/game/markup.ts';
	import { NAME_PATTERN, canonItems, entryFor, type CanonEntry, type CanonItem } from '#lib/review/canon.ts';

	let save = $state<Save>(newSave());
	let entries = $state<CanonEntry[]>([]);
	let ready = $state(false);
	let open = $state<string>();
	/** Which of the names of the thing is being changed: its own, or another form of it. */
	let which = $state('');
	let wanted = $state('');
	let note = $state('');
	let filter = $state<'all' | 'todo'>('todo');
	let busy = $state(false);
	let message = $state('');

	const tokens = $derived(playerTokens(save.clerk.given, save.clerk.gender));
	const items = $derived(canonItems(save, tokens));
	const groups = $derived([...new Set(items.map((item) => item.group))]);
	const current = $derived(items.find((item) => item.slip === open));
	const entry = $derived(current ? entryFor(entries, current) : undefined);
	const valid = $derived(NAME_PATTERN.test(wanted.trim()) && wanted.trim() !== which);
	const shown = (item: CanonItem): boolean => filter === 'all' || !entryFor(entries, item);

	onMount(async () => {
		try {
			const raw = localStorage.getItem('the-department.save.v2');
			if (raw) save = { ...newSave(), ...(JSON.parse(raw) as Save) };
		} catch {
			// Start empty if the browser's storage cannot be read.
		}
		try {
			const response = await fetch('/__canon');
			if (!response.ok) return;
			entries = (await response.json()) as CanonEntry[];
			ready = true;
		} catch {
			// The built game has no files to change. Nothing can be saved from here.
		}
	});

	function choose(item: CanonItem): void {
		open = item.slip;
		which = item.name;
		wanted = item.name;
		note = entryFor(entries, item)?.note ?? '';
		message = '';
	}

	const send = async (body: unknown): Promise<Response> => fetch('/__canon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

	/** The record with this name's entry replaced, or taken out. */
	const withEntry = (item: CanonItem, next?: Omit<CanonEntry, 'group' | 'updated' | 'note'>): CanonEntry[] => [
		...entries.filter((candidate) => candidate !== entryFor(entries, item)),
		...(next ? [{ ...next, group: item.group, note: note.trim() || undefined, updated: new Date().toISOString() }] : [])
	];

	async function keep(next: CanonEntry[], said: string): Promise<void> {
		try {
			if (!(await send({ entries: next })).ok) throw new Error();
			entries = next;
			message = said;
		} catch {
			message = 'Not saved. Is the dev server running?';
		}
	}

	const verify = (item: CanonItem): Promise<void> => keep(withEntry(item, { status: 'verified', name: item.name }), 'Verified.');
	const request = (item: CanonItem, why = ''): Promise<void> =>
		keep(withEntry(item, { status: 'requested', name: item.name, now: wanted.trim(), ...(which === item.name ? {} : { was: which }) }), `${why}Saved as a request. Tell Claude "canon submitted".`);

	async function rename(item: CanonItem): Promise<void> {
		busy = true;
		message = 'Changing it everywhere, and testing the game first. This takes a few seconds.';
		const to = wanted.trim();
		const form = which !== item.name;
		try {
			const renamed = withEntry(item, { status: 'renamed', name: form ? item.name : to, was: which, ...(form ? { now: to } : {}) });
			const response = await send({ rename: { slip: item.slip, from: which, to, form }, renamed });
			if (!response.ok) throw new Error();
			if (((await response.json()) as { renamed: boolean }).renamed) {
				location.reload();
				return;
			}
			await request(item, 'That name could not be put in automatically, so nothing was changed. ');
		} catch {
			message = 'Not changed. Is the dev server running, or another change under way?';
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>The Department: canon verifier</title></svelte:head>

<div class="canon">
	<header>
		<div>
			<h1>Canon verifier</h1>
			<p class="muted">Only names in documents you have read. {items.length} met, {items.filter((item) => entryFor(entries, item)).length} dealt with.</p>
		</div>
		<div class="tools">
			<a href={resolve('/review')}>Writing review</a>
			<a href={resolve('/')}>Back to the game</a>
		</div>
	</header>

	<nav aria-label="Names">
		<label>
			Show
			<select bind:value={filter}>
				<option value="todo">not yet verified</option>
				<option value="all">every name met</option>
			</select>
		</label>
		{#each groups as group (group)}
			{@const listed = items.filter((item) => item.group === group && shown(item)).sort((a, b) => a.name.localeCompare(b.name))}
			{#if listed.length > 0}
				<details open>
					<summary>{group} <span class="muted">({listed.length})</span></summary>
					<ul>
						{#each listed as item (item.slip)}
							<li>
								<button class="item" class:open={open === item.slip} onclick={() => choose(item)}>
									{item.name}
									{#if entryFor(entries, item)}<span class="muted">{entryFor(entries, item)?.status}</span>{/if}
								</button>
							</li>
						{/each}
					</ul>
				</details>
			{/if}
		{:else}
			<p class="muted">No names met yet.</p>
		{/each}
	</nav>

	<main>
		{#if current}
			<h2>{current.name}</h2>
			<p class="muted">{current.group}{#if entry}, {entry.status}{/if}{#if entry?.status === 'renamed'}, was {entry.was}{/if}{#if entry?.status === 'requested'}: {entry.was ?? entry.name} to become {entry.now}{/if}</p>
			<section class="change">
				{#if current.forms.length > 0}
					<label>
						Change
						<select bind:value={which} onchange={() => (wanted = which)}>
							<option value={current.name}>{current.name}</option>
							{#each current.forms as form (form)}<option value={form}>{form} (also written)</option>{/each}
						</select>
					</label>
				{/if}
				<label>
					Name
					<input bind:value={wanted} maxlength="80" disabled={busy} />
				</label>
				<label>
					Note (optional)
					<textarea bind:value={note} rows="2" disabled={busy}></textarea>
				</label>
				<p class="muted">
					{#if current.direct}Renaming changes this everywhere in the game, including documents you have not read.{:else}This kind of name is tied up with other things, so a new one is saved as a request.{/if}
				</p>
				<div class="row">
					{#if current.direct}
						<button class="primary" disabled={!ready || busy || !valid} onclick={() => rename(current)}>Rename Everywhere</button>
					{:else}
						<button class="primary" disabled={!ready || busy || !valid} onclick={() => request(current)}>Request This Name</button>
					{/if}
					<button disabled={!ready || busy || wanted !== which} onclick={() => verify(current)}>Verify as It Is</button>
					{#if entry}<button disabled={!ready || busy} onclick={() => keep(withEntry(current), 'Removed.')}>Remove My Mark</button>{/if}
				</div>
				<p role="status">{message}</p>
			</section>
			<h3>Where you have seen it</h3>
			<ul class="places">
				{#each current.places as place, index (index)}
					<li><strong>{place.title}</strong><span>{place.line}</span></li>
				{/each}
			</ul>
		{:else}
			<p class="muted">Choose a name on the left.</p>
		{/if}
		{#if !current && message}<p role="status">{message}</p>{/if}
	</main>
</div>

<style>
	.canon {
		display: grid;
		height: 100vh;
		grid-template-columns: 20rem minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr);
	}

	header {
		grid-column: 1 / -1;
		display: flex;
		justify-content: space-between;
		align-items: center;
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

	.tools,
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
	}

	nav {
		overflow-y: auto;
		padding: var(--space) calc(var(--space) * 1.5) calc(var(--space) * 6);
		border-right: 1px solid var(--line);
		font-size: 0.86rem;
	}

	summary {
		font-family: var(--font-display);
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin-top: calc(var(--space) * 1.5);
		cursor: pointer;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.item {
		width: 100%;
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

	main {
		overflow-y: auto;
		padding: calc(var(--space) * 2);
	}

	main h2 {
		margin: 0;
	}

	.change {
		max-width: 40rem;
		display: grid;
		gap: var(--space);
	}

	.change label {
		font-size: 0.85rem;
		color: var(--ink-muted);
	}

	.change :is(input, select, textarea) {
		display: block;
		width: 100%;
		font-family: var(--font-body);
		font-size: 1rem;
		padding: var(--space);
		border: 1px solid var(--line);
		background: var(--surface-raised);
		color: var(--ink);
	}

	.places {
		max-width: 60rem;
	}

	.places li {
		padding: var(--space) 0;
		border-top: 1px solid var(--line);
	}

	.places span {
		display: block;
	}
</style>
