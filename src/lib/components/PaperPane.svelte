<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENT_BY_ID, SECTIONS, shelfLabel } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { marksOf } from '#lib/game/logic.ts';
	import DocumentSheet from './DocumentSheet.svelte';

	const document = $derived(game.paper ? DOCUMENT_BY_ID[game.paper] : undefined);
	const marks = $derived(game.paper ? marksOf(game.save, game.paper) : { marked: 0, total: 0 });
	const faces = $derived((document?.likenesses ?? []).length > 0);
	const bearsOn = $derived(
		document ? SECTIONS.filter((section) => document.heads.includes(section.id) && game.issued.includes(section.id)).map((section) => section.numeral) : []
	);
	let selection = $state('');
	let pane = $state<HTMLElement>();

	$effect(() => {
		void game.paper;
		pane?.scrollTo({ top: 0 });
	});

	function readSelection(): void {
		const chosen = window.getSelection();
		const inside = chosen && chosen.rangeCount > 0 && pane?.contains(chosen.getRangeAt(0).commonAncestorContainer);
		selection = inside ? chosen.toString().trim() : '';
	}

	function noteSelection(): void {
		if (!selection || !game.paper) return;
		game.note(selection, game.paper);
		game.say(UI_TEXT.templates.deskNoted, false);
		window.getSelection()?.removeAllRanges();
		selection = '';
	}
</script>

<svelte:document onselectionchange={readSelection} />

<section class="pane" bind:this={pane} aria-label="Desk">
	{#if document && game.paper}
		<!-- The document keeps the width of a sheet of paper however wide the Desk is. -->
		<div class="leaf">
		<header>
			<h2>{document.title}</h2>
			<p class="meta">
				{shelfLabel(document.shelf)}.
				{#if bearsOn.length > 0}{fill(UI_TEXT.templates.deskBearsOn, { sections: bearsOn.join(', ') })}{/if}
				{#if marks.total > 0}
					<span class:done={marks.marked === marks.total}>{fill(faces ? UI_TEXT.templates.deskMarkedWithFaces : UI_TEXT.templates.deskMarked, { n: marks.marked, total: marks.total })}</span>
				{/if}
			</p>
			<div class="tools">
				{#if marks.marked < marks.total}
					<button onclick={() => game.markAll(game.paper as string)} title={UI_TEXT.labels.PaperPane.markEveryUnderlinedTermAndEvery}>{UI_TEXT.labels.PaperPane.markTheRest}</button>
				{/if}
				<button onclick={noteSelection} disabled={!selection} title={UI_TEXT.labels.PaperPane.selectSomeWordsInTheDocument}>{UI_TEXT.labels.PaperPane.noteSelectedWords}</button>
				<button onclick={() => game.compare(game.paper as string)} title={UI_TEXT.labels.PaperPane.keepThisDocumentInTheToolkit}>{UI_TEXT.labels.PaperPane.compareWithAnother}</button>
				<label><input type="checkbox" checked={game.save.settings.plain} onchange={() => game.toggle('plain')} /> {UI_TEXT.labels.PaperPane.plainLettering}</label>
			</div>
		</header>
		<DocumentSheet documentId={game.paper} highlight />
		</div>
	{:else}
		<p class="muted">{UI_TEXT.labels.PaperPane.chooseADocumentFromYourFiling}</p>
	{/if}
</section>

<style>
	.pane {
		overflow-y: auto;
		padding: calc(var(--space) * 1.5) calc(var(--space) * 2) calc(var(--space) * 6);
		min-width: 0;
	}

	.leaf {
		max-width: 38rem;
		margin: 0 auto;
	}

	h2 {
		font-size: 1.2rem;
		margin: 0;
	}

	.meta {
		font-size: 0.8rem;
		color: var(--ink-muted);
		margin: 0 0 calc(var(--space) * 0.75);
	}

	.meta .done {
		color: var(--ok);
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space) * 0.75);
		align-items: center;
		margin-bottom: calc(var(--space) * 1.5);
		font-size: 0.8rem;
	}

	.tools button {
		font-size: 0.8rem;
		padding: 2px var(--space);
	}
</style>
