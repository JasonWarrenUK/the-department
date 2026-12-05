<script lang="ts">
	import { untrack } from 'svelte';
	import { game } from '#lib/game/game.svelte.ts';
	import Rich from './Rich.svelte';

	interface Props {
		/** Remembered so the explanation is open the first time only. */
		id: string;
		text: { title: string; paragraphs: string[] };
	}

	let { id, text }: Props = $props();
	// Open the first time this surface is shown, closed ever after.
	const first = untrack(() => !game.seen(id));
	$effect(() => game.markSeen(id));
</script>

<details class="explain" open={first}>
	<summary>{text.title}</summary>
	{#each text.paragraphs as paragraph (paragraph)}
		<!-- A paragraph may open with a "### " line, which is set as its heading. -->
		{@const headed = paragraph.startsWith('### ')}
		{#if headed}<h4>{paragraph.slice(4).split('\n')[0]}</h4>{/if}
		<p><Rich text={headed ? paragraph.split('\n').slice(1).join(' ') : paragraph} /></p>
	{/each}
</details>

<style>
	h4 {
		font-family: var(--font-display);
		font-size: 1rem;
		margin: var(--space) 0 0;
	}

	.explain {
		border: 1px dashed var(--line);
		padding: calc(var(--space) * 0.75) calc(var(--space) * 1.5);
		margin-bottom: calc(var(--space) * 2);
		font-size: 0.88rem;
		font-family: var(--font-body);
	}

	summary {
		cursor: pointer;
		color: var(--accent);
		font-weight: 600;
	}

	p {
		margin: var(--space) 0 0;
	}
</style>
