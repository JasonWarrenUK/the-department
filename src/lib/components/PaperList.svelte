<script lang="ts">
	import { fill } from '$lib/game/markup';
	import { UI_TEXT } from '$lib/case/content';
	import { DOCUMENT_BY_ID, HEAD_LABELS } from '$lib/case/content';
	import { game } from '$lib/game/game.svelte';
	import { byTitle, marksOf, tracker } from '$lib/game/logic';

	let filter = $state('');
	const wanted = $derived(filter.trim().toLowerCase());
	const matches = (id: string): boolean => {
		if (!wanted) return true;
		const document = DOCUMENT_BY_ID[id];
		return `${document.title} ${document.body} ${document.particulars}`.toLowerCase().includes(wanted);
	};
	const filed = $derived(game.save.pulled.filter((id) => game.save.read.includes(id)));
	const visible = $derived(filed.filter(matches));
	const shelves = $derived.by(() => {
		const grouped = new Map<string, string[]>();
		for (const id of visible) {
			const shelf = DOCUMENT_BY_ID[id].shelf;
			grouped.set(shelf, [...(grouped.get(shelf) ?? []), id]);
		}
		return [...grouped.entries()].map(([shelf, ids]): [string, string[]] => [shelf, ids.sort((a, b) => byTitle(DOCUMENT_BY_ID[a].title, DOCUMENT_BY_ID[b].title))]);
	});
	const unmarked = (id: string): number => {
		const marks = marksOf(game.save, id);
		return marks.total - marks.marked;
	};
	const rows = $derived(tracker(game.save));
</script>

{#snippet item(id: string)}
	<li>
		<button class="paper" class:open={game.paper === id} class:unread={!game.save.read.includes(id)} onclick={() => game.read(id)}>
			<span>{DOCUMENT_BY_ID[id].title}</span>
			{#if game.save.read.includes(id) && unmarked(id) > 0}
				<span class="left" title={fill(UI_TEXT.templates.listUnmarkedTip, { n: unmarked(id) })}>{fill(UI_TEXT.templates.listUnmarked, { n: unmarked(id) })}</span>
			{/if}
		</button>
	</li>
{/snippet}

<nav class="papers" aria-label="Your documents">
	<label class="filter">
		<span>{UI_TEXT.labels.PaperList.findInYourDocuments}</span>
		<input type="search" bind:value={filter} placeholder={UI_TEXT.labels.PaperList.anyWord} autocomplete="off" spellcheck="false" />
	</label>
	{#if wanted}
		<p class="muted small">{fill(UI_TEXT.templates.listContain, { n: visible.length, total: filed.length, word: filter.trim() })}</p>
	{/if}

	{#each shelves as [shelf, ids] (shelf)}
		<details open>
			<summary>{shelf} <span class="muted">({ids.length})</span></summary>
			<ul>
				{#each ids as id (id)}
					{@render item(id)}
				{/each}
			</ul>
		</details>
	{/each}

	<details class="tracker" open>
		<summary>{UI_TEXT.labels.PaperList.whatYouAreMissing}</summary>
		{#each rows as row (row.head)}
			<p>
				<strong>{HEAD_LABELS[row.head]}</strong><br />
				{fill(UI_TEXT.templates.trackerHave, { n: row.onDesk, total: row.total })}{#if row.unread > 0}{fill(UI_TEXT.templates.trackerUnread, { n: row.unread })}{/if}.
				{#if row.inIndex > 0}<br />{fill(UI_TEXT.templates.trackerIndex, { n: row.inIndex })}{/if}
				{#if row.inRecords > 0}<br />{fill(UI_TEXT.templates.trackerRecords, { n: row.inRecords })}{/if}
				{#if row.toCome > 0}<br />{fill(UI_TEXT.templates.trackerToCome, { n: row.toCome })}{/if}
			</p>
		{/each}
	</details>
</nav>

<style>
	.papers {
		font-size: 0.86rem;
	}

	.filter {
		display: block;
		margin-bottom: var(--space);
	}

	.filter span {
		display: block;
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
	}

	.filter input {
		width: 100%;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		padding: calc(var(--space) * 0.5);
	}

	summary {
		font-family: var(--font-display);
		font-size: 0.85rem;
		color: var(--ink-muted);
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: calc(var(--space) * 1.5) 0 calc(var(--space) * 0.5);
		cursor: pointer;
	}


	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.paper {
		width: 100%;
		text-align: left;
		border: 0;
		border-left: 3px solid transparent;
		border-radius: 0;
		background: none;
		padding: calc(var(--space) * 0.35) calc(var(--space) * 0.75);
		display: flex;
		flex-direction: column;
	}

	.paper.open {
		border-left-color: var(--accent);
		background: var(--surface-raised);
	}

	.paper.unread {
		font-weight: 600;
	}

	.left {
		font-size: 0.72rem;
		color: var(--warn);
	}

	.small {
		font-size: 0.78rem;
		margin: 0;
	}

	.tracker {
		border-top: 1px solid var(--line);
		margin-top: calc(var(--space) * 2);
		font-size: 0.8rem;
	}

	.tracker p {
		margin: 0 0 var(--space);
	}
</style>
