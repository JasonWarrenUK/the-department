<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENT_BY_ID } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import DocumentSheet from './DocumentSheet.svelte';
	import Explain from './Explain.svelte';

	let remark = $state('');
	const both = $derived(game.paper && game.compareWith && game.paper !== game.compareWith);

	function keep(event: SubmitEvent): void {
		event.preventDefault();
		if (!both || !remark.trim()) return;
		game.note(fill(UI_TEXT.templates.compareNote, { title: DOCUMENT_BY_ID[game.paper as string].title, remark: remark.trim() }), game.compareWith);
		game.say(UI_TEXT.templates.compareKept, false);
		remark = '';
	}
</script>

<Explain id="explain-compare" text={UI_TEXT.explain.compare} />

<label class="picker">
	<span>{UI_TEXT.labels.Compare.keptOnThisSide}</span>
	<select value={game.compareWith ?? ''} onchange={(event) => (game.compareWith = event.currentTarget.value || undefined)}>
		<option value="">{UI_TEXT.labels.Compare.chooseADocument}</option>
		{#each [...game.save.pulled].sort((a, b) => DOCUMENT_BY_ID[a].title.localeCompare(DOCUMENT_BY_ID[b].title)) as id (id)}
			<option value={id}>{DOCUMENT_BY_ID[id].title}</option>
		{/each}
	</select>
</label>
{#if game.compareWith}
	<label class="plain"><input type="checkbox" checked={!!game.save.settings.plainPinned} onchange={() => game.toggle('plainPinned')} /> {UI_TEXT.labels.Compare.plainLettering}</label>
{/if}

{#if game.compareWith}
	{#if game.paper === game.compareWith}
		<p class="hint">{UI_TEXT.labels.Compare.thisIsTheSameDocumentAs}</p>
	{/if}
	<DocumentSheet documentId={game.compareWith} pinned />
	{#if both}
		<form onsubmit={keep}>
			<label for="remark">{UI_TEXT.labels.Compare.whatDoTheseTwoHaveIn}</label>
			<textarea id="remark" rows="2" bind:value={remark} placeholder={UI_TEXT.labels.Compare.yourOwnConclusionKeptInThe}></textarea>
			<button type="submit" disabled={!remark.trim()}>{UI_TEXT.labels.Compare.keepInNotebook}</button>
		</form>
	{/if}
{:else}
	<p class="muted">{UI_TEXT.labels.Compare.useCompareWithAnotherAboveAny}</p>
{/if}

<style>
	.picker {
		display: flex;
		gap: var(--space);
		align-items: center;
		margin-bottom: calc(var(--space) * 1.5);
		font-size: 0.88rem;
	}

	select {
		flex: 1;
		min-width: 0;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		padding: calc(var(--space) * 0.5);
	}

	.plain {
		display: block;
		margin-bottom: calc(var(--space) * 1.5);
		font-size: 0.88rem;
	}

	.hint {
		color: var(--warn);
		font-size: 0.88rem;
	}

	form {
		display: flex;
		flex-direction: column;
		gap: var(--space);
		margin-top: calc(var(--space) * 2);
		font-size: 0.9rem;
	}
</style>
