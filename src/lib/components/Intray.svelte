<script lang="ts">
	import { DOCUMENT_BY_ID, UI_TEXT } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { fill } from '#lib/game/markup.ts';
	import DocumentSheet from './DocumentSheet.svelte';
	import Explain from './Explain.svelte';

	/** How many sheets of the pile are drawn. The rest lie beneath, out of sight. */
	const DRAWN = 6;

	const waiting = $derived(game.save.pulled.filter((id) => !game.save.read.includes(id)));
	const pile = $derived(waiting.slice(0, DRAWN));

	/** Where a sheet has come to rest in the pile: the same every time for the same document. */
	function rest(id: string): { turn: number; x: number; y: number } {
		let seed = 0;
		for (const character of id) seed = (seed * 31 + character.charCodeAt(0)) % 9973;
		return { turn: (seed % 15) - 7, x: ((seed >> 3) % 69) - 34, y: ((seed >> 5) % 31) - 15 };
	}
</script>

<Explain id="explain-intray" text={UI_TEXT.explain.intray} />

<section class="intray" aria-label={UI_TEXT.labels.Intray.heading}>
	{#if waiting.length === 0}
		<p class="muted">{UI_TEXT.labels.Intray.empty}</p>
	{:else}
		<div class="pile">
			{#each pile as id, index (id)}
				{@const at = rest(id)}
				<button
					class="leaf"
					style="z-index: {DRAWN - index}; transform: translate({at.x}px, {at.y + index * 10}px) rotate({at.turn}deg)"
					aria-label={fill(UI_TEXT.templates.intrayFile, { title: DOCUMENT_BY_ID[id].title })}
					onclick={() => game.read(id)}
				>
					<DocumentSheet documentId={id} inert />
				</button>
			{/each}
		</div>
		{#if waiting.length > DRAWN}
			<p class="muted beneath">{fill(UI_TEXT.templates.intrayBeneath, { n: waiting.length - DRAWN })}</p>
		{/if}
	{/if}
</section>

<style>
	/* The pile keeps the proportions of a sheet of paper however wide the Toolkit is. */
	.pile {
		position: relative;
		width: min(100% - var(--space) * 12, 33rem);
		aspect-ratio: 33 / 34;
		margin: calc(var(--space) * 4) auto 0;
	}

	.leaf {
		position: absolute;
		inset: 0;
		display: block;
		overflow: hidden;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		text-align: left;
		font: inherit;
		color: inherit;
		cursor: pointer;
		transform-origin: 50% 40%;
	}

	/* The sheet keeps its own look, shown small. What runs past the foot of the pile is cut off. */
	.leaf :global(.leaf) {
		zoom: 0.72;
	}

	.leaf :global(.sheet) {
		min-height: 48rem;
	}

	@media (prefers-reduced-motion: no-preference) {
		.leaf {
			transition: transform 0.15s ease-out;
			animation: settle 0.45s ease-out backwards;
		}
	}

	/* A sheet dropped onto the pile comes down from above and a little askew. */
	@keyframes settle {
		from {
			translate: 0 -60px;
			rotate: -5deg;
			opacity: 0;
		}
	}

	.leaf:hover,
	.leaf:focus-visible {
		filter: brightness(1.04);
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.beneath {
		text-align: center;
		margin-top: calc(var(--space) * 2);
	}
</style>
