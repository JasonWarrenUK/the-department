<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENT_BY_ID, HEAD_LABELS, shelfLabel } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { cabinet, marksOf, tracker } from '#lib/game/logic.ts';

	const labels = UI_TEXT.labels.PaperList;

	let filter = $state('');
	const wanted = $derived(filter.trim().toLowerCase());
	const matches = (id: string): boolean => {
		if (!wanted) return true;
		const document = DOCUMENT_BY_ID[id];
		return `${document.title} ${document.body} ${document.particulars}`.toLowerCase().includes(wanted);
	};
	const filed = $derived(game.save.pulled.filter((id) => game.save.read.includes(id)));
	const visible = $derived(filed.filter(matches));
	const laid = $derived(cabinet(game.save, visible));
	/** While a search is under way every group that holds a match is open, so that no match is hidden. */
	const opened = (byDefault: boolean): boolean => !!wanted || byDefault;
	const count = (ids: string[][]): number => ids.reduce((sum, list) => sum + list.length, 0);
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

	{#if laid.lampFile.length > 0}
		<details class="part" open={opened(true)}>
			<summary>{labels.lampFile} <span class="muted">({count(laid.lampFile.map((finding) => finding.ids))})</span></summary>
			{#each laid.lampFile as finding (finding.section)}
				<details class="drawer" open={opened(finding.current)}>
					<summary>{HEAD_LABELS[finding.section]} <span class="muted">({finding.ids.length})</span></summary>
					<ul>
						{#each finding.ids as id (id)}
							{@render item(id)}
						{/each}
					</ul>
				</details>
			{/each}
		</details>
	{/if}

	{#if laid.referenceMaterials.length > 0}
		<details class="part" open={opened(true)}>
			<summary>{labels.referenceMaterials}</summary>
			{#each laid.referenceMaterials as group (group.group)}
				<details class="group" open={opened(true)}>
					<summary>{labels[group.group]} <span class="muted">({count(group.drawers.map((drawer) => drawer.ids))})</span></summary>
					{#each group.drawers as drawer (drawer.shelf)}
						<details class="drawer" open={opened(false)}>
							<summary>{shelfLabel(drawer.shelf)} <span class="muted">({drawer.ids.length})</span></summary>
							<ul>
								{#each drawer.ids as id (id)}
									{@render item(id)}
								{/each}
							</ul>
						</details>
					{/each}
				</details>
			{/each}
		</details>
	{/if}

	<details class="part tracker" open>
		<summary>{labels.whatYouAreMissing}</summary>
		{#each rows as row (row.head)}
			<details class="drawer" open={!game.save.countersigned.includes(row.head)}>
				<summary>{HEAD_LABELS[row.head]}</summary>
				<p>
					{fill(UI_TEXT.templates.trackerHave, { n: row.onDesk, total: row.total })}{#if row.unread > 0}{fill(UI_TEXT.templates.trackerUnread, { n: row.unread })}{/if}.
					{#if row.inIndex > 0}<br />{fill(UI_TEXT.templates.trackerIndex, { n: row.inIndex })}{/if}
					{#if row.inRecords > 0}<br />{fill(UI_TEXT.templates.trackerRecords, { n: row.inRecords })}{/if}
					{#if row.toCome > 0}<br />{fill(UI_TEXT.templates.trackerToCome, { n: row.toCome })}{/if}
				</p>
			</details>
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
		cursor: pointer;
	}

	/* The three parts of the cabinet, each under a rule. */
	.part {
		border-top: 1px solid var(--line);
		margin-top: calc(var(--space) * 1.5);
	}

	.part > summary {
		font-size: 0.85rem;
		color: var(--ink-muted);
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: calc(var(--space) * 1.5) 0 calc(var(--space) * 0.5);
	}

	.group > summary {
		font-size: 0.8rem;
		color: var(--ink-muted);
		letter-spacing: 0.04em;
		margin: var(--space) 0 calc(var(--space) * 0.25);
	}

	.group > .drawer {
		padding-left: var(--space);
	}

	.drawer > summary {
		font-size: 0.82rem;
		margin: calc(var(--space) * 0.5) 0 calc(var(--space) * 0.25);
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
		font-size: 0.8rem;
	}

	.tracker p {
		margin: 0 0 var(--space);
		padding-left: var(--space);
	}
</style>
