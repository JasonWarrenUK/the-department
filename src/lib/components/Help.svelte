<script lang="ts">
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { HEAD_LABELS, HINTS, HINTS_PER_MANNER, TIBBS_MANNER, hintRegister } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';

	const asked = $derived(Object.values(game.save.hints).reduce((sum, tier) => sum + tier, 0));
	const manner = $derived(TIBBS_MANNER[Math.min(TIBBS_MANNER.length - 1, Math.floor(asked / HINTS_PER_MANNER))]);
	/** A hint keeps the wording it was given in: courteous early on, curt once he has been asked a great deal. */
	const worded = (topicId: string, step: number, line: [string, string, string]): string => {
		const place = game.save.hintOrder.indexOf(`${topicId}#${step}`);
		return line[hintRegister(place < 0 ? asked : place)];
	};
	const open = (unit: string): boolean => {
		if (unit === 'general') return true;
		if (unit === 'board') return game.save.cards.length > 0;
		if (unit === 'ledger') return game.ledgerIssued && !game.save.ledgerSigned;
		return game.issued.includes(unit) && !game.save.countersigned.includes(unit);
	};
	const groups = $derived.by(() => {
		const byUnit = new Map<string, typeof HINTS>();
		for (const topic of HINTS.filter((candidate) => open(candidate.unit))) byUnit.set(topic.unit, [...(byUnit.get(topic.unit) ?? []), topic]);
		// How the tools work comes first, then the sections of the Finding.
		const order = (unit: string): number => (unit === 'general' ? 0 : unit === 'board' ? 1 : unit === 'ledger' ? 2 : 3);
		return [...byUnit.entries()].sort((a, b) => order(a[0]) - order(b[0]));
	});
	const unitLabel = (unit: string): string => HEAD_LABELS[unit] ?? (UI_TEXT.terms.hintUnits as Record<string, string>)[unit] ?? unit;
	const STEPS = UI_TEXT.terms.hintSteps;
</script>

<div class="help">
	<h2>{UI_TEXT.labels.Help.help}</h2>
	<p><button class="primary" onclick={() => (game.dialog = 'intro')}>{UI_TEXT.labels.Help.howToPlay}</button></p>

	<h3>{UI_TEXT.labels.Help.hintsFromTheNextDesk}</h3>
	<p><em>{manner}</em></p>
	<p class="muted">{UI_TEXT.labels.Help.eachSubjectHasThreeStepsA}</p>

	{#each groups as [unit, topics] (unit)}
		<h4>{unitLabel(unit)}</h4>
		{#each topics as topic (topic.id)}
			{@const tier = game.save.hints[topic.id] ?? 0}
			<!-- A subject on which everything has been said is folded away. -->
			<details class="topic" open={tier < 3}>
				<summary class="about">{topic.question}</summary>
				<div aria-live="polite">
					{#each topic.tiers.slice(0, tier) as line, index (index)}
						<p class="said">{worded(topic.id, index, line)}</p>
					{/each}
				</div>
				{#if tier < 3}
					<button onclick={() => game.hint(topic.id)}>{STEPS[tier]}</button>
				{/if}
			</details>
		{/each}
	{/each}
</div>

<style>
	h3 {
		margin-top: calc(var(--space) * 3);
	}

	h4 {
		font-family: var(--font-display);
		font-weight: 400;
		font-size: 0.9rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
		margin: calc(var(--space) * 2) 0 var(--space);
	}

	.topic {
		background: var(--surface-raised);
		border: 1px solid var(--line);
		padding: calc(var(--space) * 1.5);
		margin-bottom: var(--space);
	}

	.about {
		font-weight: 600;
		cursor: pointer;
	}

	.topic[open] .about {
		margin-bottom: var(--space);
	}

	.said {
		font-family: var(--font-hand-neat);
		font-size: 1.25em;
		line-height: 1.3;
		border-left: 3px solid var(--accent-2);
		padding-left: calc(var(--space) * 1.5);
	}

	.topic button {
		font-size: 0.85rem;
	}
</style>
