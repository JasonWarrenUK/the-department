<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { FACE_FLAWS, KIND_LABELS, LEDGER_SECTION, SECTIONS } from '#lib/case/content/index.ts';
	import { formatDate } from '#lib/case/calendar.ts';
	import type { Blank, RepublicanDate } from '#lib/case/types.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { sentencesOf, type Sentence } from '#lib/game/logic.ts';
	import { applyFlaws } from '#lib/game/markup.ts';
	import DateBlank from './DateBlank.svelte';
	import Explain from './Explain.svelte';
	import SlipBlank from './SlipBlank.svelte';

	const flaws = FACE_FLAWS['machine-14'];
	const sections = $derived(SECTIONS.filter((section) => game.issued.includes(section.id)));
	const current = $derived(sections.find((section) => !game.save.countersigned.includes(section.id))?.id);

	type Part = { text: string } | { blank: Blank };

	function parts(sentence: Sentence): Part[] {
		return sentence.text.split(/(\{[a-z0-9-]+\})/).map((piece): Part => {
			const blank = sentence.blanks.find((candidate) => `{${candidate.id}}` === piece);
			return blank ? { blank } : { text: piece };
		});
	}

	function shown(blank: Blank): string {
		const value = game.save.report[blank.id];
		if (value === undefined) return '';
		return typeof value === 'string' ? game.label(value) : formatDate(value);
	}

	const settled = (sentence: Sentence): boolean => sentence.blanks.length > 0 && sentence.blanks.every((blank) => game.save.ticked.includes(blank.id));
</script>

{#snippet typed(text: string)}
	{#each applyFlaws(text, flaws) as chunk, index (index)}{#if chunk.flaw}<span class={chunk.flaw}>{chunk.text}</span>{:else}{chunk.text}{/if}{/each}
{/snippet}

<Explain id="explain-finding" text={UI_TEXT.explain.finding} />

<div class="finding" class:plain={game.save.settings.plain}>
	<header>
		<h2>{@render typed(UI_TEXT.templates.findingLetterhead)}</h2>
		<p>{@render typed(UI_TEXT.templates.findingMatter)}<br />{@render typed(fill(UI_TEXT.templates.findingMadeBy, { given: game.tokens.given }))}</p>
	</header>

	{#each sections as section (section.id)}
		{@const signed = game.save.countersigned.includes(section.id)}
		<details class="head" class:signed open={section.id === current || (signed && section.id === sections.at(-1)?.id)}>
			<summary>
				<h3>{@render typed(fill(UI_TEXT.templates.findingSectionHead, { numeral: section.numeral, title: section.title }))}</h3>
				{#if signed}<span class="stamp">{UI_TEXT.labels.Finding.countersigned}</span>{/if}
			</summary>

			{#each sentencesOf(section) as sentence, row (row)}
				<p class="sentence" class:settled={settled(sentence)}>
					{#if settled(sentence)}<span class="tick" title={UI_TEXT.labels.Finding.tickedByTheRegistrarSettled}>✓</span>{/if}
					{#each parts(sentence) as part, index (index)}
						{#if 'text' in part}
							{@render typed(part.text)}
						{:else if game.save.ticked.includes(part.blank.id)}
							<u>{@render typed(shown(part.blank))}</u>
						{:else if part.blank.kind === 'date'}
							<DateBlank
								value={game.save.report[part.blank.id] as RepublicanDate | undefined}
								label="Date, by the Republican calendar"
								onchange={(value) => game.setBlank(part.blank.id, value)}
							/>
						{:else}
							<SlipBlank
								kind={part.blank.kind}
								value={game.save.report[part.blank.id] as string | undefined}
								label="Gap: {KIND_LABELS[part.blank.kind].toLowerCase()}"
								onchange={(value) => game.setBlank(part.blank.id, value)}
							/>
						{/if}
					{/each}
				</p>
			{/each}

			{#if signed}
				<p class="red-pencil">{section.countersign} O.P.</p>
				{#if section.id === LEDGER_SECTION && !game.save.ledgerSigned}
					<p><button class="primary" onclick={() => game.go('schedule')}>{UI_TEXT.labels.Finding.scheduleAMustBeSentUp}</button></p>
				{/if}
			{:else}
				<p class="actions">
					<button class="primary" onclick={() => game.submitSection(section.id, fill(UI_TEXT.templates.findingSectionName, { numeral: section.numeral }))}>{UI_TEXT.labels.Finding.sendTheFindingUpToThe}</button>
					<button onclick={() => game.go('help')}>{UI_TEXT.labels.Finding.stuckOnThisSection}</button>
				</p>
				<p class="red-pencil" aria-live="polite">
					{#if game.save.returns[section.id]}{game.save.returns[section.id]} O.P.{/if}
				</p>
			{/if}
		</details>
	{/each}

	{#if game.save.ended}
		<p><button onclick={() => (game.dialog = 'ending')}>{UI_TEXT.labels.Ending.readTheRegistrarSLastMinute}</button></p>
	{/if}
</div>

<style>
	.finding {
		background: var(--surface-raised);
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 3);
		font-family: var(--font-mono);
		font-size: 0.92rem;
	}

	.finding.plain {
		font-family: var(--font-body);
		font-size: 1rem;
	}

	h2,
	h3 {
		font-family: inherit;
		font-weight: 700;
		font-size: 1em;
		text-transform: uppercase;
		margin: 0;
	}

	header {
		text-align: center;
		border-bottom: 3px double var(--line);
		margin-bottom: calc(var(--space) * 2);
	}

	.head {
		border-bottom: 1px solid var(--line);
		padding: var(--space) 0 calc(var(--space) * 1.5);
	}

	summary {
		display: flex;
		gap: calc(var(--space) * 2);
		align-items: center;
		cursor: pointer;
		margin-bottom: var(--space);
	}

	summary .stamp {
		font-size: 0.7rem;
	}

	.sentence {
		line-height: 2.2;
		margin: 0;
		padding-left: 1.6em;
		position: relative;
	}

	.sentence.settled {
		color: var(--ink-muted);
	}

	.tick {
		position: absolute;
		left: 0;
		color: var(--danger);
		font-family: var(--font-hand-registrar);
		font-size: 1.5em;
		line-height: 1.4;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
		margin-top: calc(var(--space) * 1.5);
	}

	u {
		text-decoration-color: var(--ok);
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
	}
</style>
