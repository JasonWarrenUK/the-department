<script lang="ts">
		import { formatDate } from '#lib/case/calendar.ts';
	import { DOCUMENT_BY_ID, ENDING, SECTION_BY_ID, UI_TEXT } from '#lib/case/content/index.ts';
	import { sentencesOf } from '#lib/game/logic.ts';
	import { fill } from '#lib/game/markup.ts';
	import Rich from './Rich.svelte';
	import { game } from '#lib/game/game.svelte.ts';
	import Concordance from './Concordance.svelte';

	let dialog = $state<HTMLDialogElement>();

	/** What the clerk wrote in a gap, as it reads on the form. */
	function answer(blankId: string): string {
		const value = game.save.report[blankId];
		if (value === undefined) return '';
		return typeof value === 'string' ? game.label(value) : formatDate(value);
	}

	$effect(() => {
		if (game.dialog) {
			if (!dialog?.open) dialog?.showModal();
		} else if (dialog?.open) {
			dialog.close();
		}
	});

</script>

<dialog bind:this={dialog} onclose={() => (game.dialog = undefined)} aria-labelledby="dialog-title" class={game.dialog}>
	{#if game.dialog === 'intro'}
		<h2 id="dialog-title">{UI_TEXT.intro.title}</h2>
		<p><Rich text={UI_TEXT.intro.lead} /></p>

		<h3>{UI_TEXT.intro.areasTitle}</h3>
		<div class="map" aria-label="Layout of the screen">
			{#each UI_TEXT.intro.areas as area, index (area.where)}
				<div class:wide={index === UI_TEXT.intro.areas.length - 1}>
					<span class="where">{area.where}</span>
					<strong>{area.name}</strong>
					{area.what}
				</div>
			{/each}
		</div>

		<h3>{UI_TEXT.intro.loopTitle}</h3>
		<ol>
			{#each UI_TEXT.intro.steps as step (step)}
				<li><Rich text={step} /></li>
			{/each}
		</ol>
		<p><Rich text={UI_TEXT.intro.linking} /></p>

		<h3>{UI_TEXT.intro.hardTitle}</h3>
		<p><Rich text={UI_TEXT.intro.hard} /></p>

		<h3>{UI_TEXT.intro.helpTitle}</h3>
		{#each UI_TEXT.intro.help as paragraph (paragraph)}
			<p><Rich text={paragraph} /></p>
		{/each}
		<form method="dialog"><button class="primary">{UI_TEXT.labels.Dialogs.begin}</button></form>
	{:else if game.dialog === 'calendar'}
		<h2 id="dialog-title">{UI_TEXT.labels.Dialogs.theConcordanceRuleAndTheAlmanac}</h2>
		<p class="subtitle">{UI_TEXT.labels.Dialogs.onTheCorrectUsage}</p>
		<Concordance />
		<form method="dialog"><button class="primary">{UI_TEXT.labels.Dialogs.putItAway}</button></form>
	{:else if game.dialog === 'log'}
		<h2 id="dialog-title">{UI_TEXT.labels.Dialogs.theDaySLog}</h2>
		<ol class="log">
			{#each game.save.log as entry (entry.id)}
				<li>{entry.text}</li>
			{:else}
				<li class="muted">{UI_TEXT.labels.Dialogs.nothingYet}</li>
			{/each}
		</ol>
		<form method="dialog"><button class="primary">{UI_TEXT.labels.Dialogs.close}</button></form>
	{:else if game.dialog === 'countersigned' && game.countersignature}
		{@const section = SECTION_BY_ID[game.countersignature.unit]}
		<h2 id="dialog-title" class="returned-title">{UI_TEXT.labels.Dialogs.returned}</h2>
		<!-- The form itself, as it came back: ticked, written on and stamped. -->
		<div class="returned">
			<p class="letterhead">{UI_TEXT.templates.findingLetterhead}</p>
			<h3>{section ? fill(UI_TEXT.templates.findingSectionHead, { numeral: section.numeral, title: section.title }) : game.countersignature.what}</h3>
			{#if section}
				{#each sentencesOf(section) as sentence, row (row)}
					<p class="sentence">
						{#if sentence.blanks.length > 0}<span class="tick" aria-hidden="true">✓</span>{/if}
						{#each sentence.text.split(/(\{[a-z0-9-]+\})/) as piece, index (index)}
							{@const blank = sentence.blanks.find((candidate) => `{${candidate.id}}` === piece)}
							{#if blank}<u>{answer(blank.id)}</u>{:else}{piece}{/if}
						{/each}
					</p>
				{/each}
			{/if}
			<p class="stamp">{UI_TEXT.labels.Dialogs.countersigned}</p>
			<p class="red-pencil across">{game.countersignature.note} O.P.</p>
		</div>
		{#if game.countersignature.released.length > 0}
			<p>{UI_TEXT.labels.Dialogs.addedToYourFilingCabinet}</p>
			<ul>
				{#each game.countersignature.released as id (id)}
					<li>{DOCUMENT_BY_ID[id].title}</li>
				{/each}
			</ul>
		{/if}
		<form method="dialog"><button class="primary">{UI_TEXT.labels.Dialogs.carryOn}</button></form>
	{:else if game.dialog === 'ending'}
		<h2 id="dialog-title">{UI_TEXT.labels.Ending.theRegistrarSLastMinute}</h2>
		{#each ENDING.registrar.split('\n\n') as paragraph, index (index)}
			<p class="red-pencil">{paragraph}</p>
		{/each}
		<hr />
		{#each ENDING.epilogue as line, index (index)}
			<p class="epilogue">{line}</p>
		{/each}
		<form method="dialog"><button class="primary">{UI_TEXT.labels.Ending.remainAtYourDesk}</button></form>
	{/if}
</dialog>

<style>
	dialog {
		width: min(40rem, 92vw);
		max-height: 90vh;
		background: var(--surface-raised);
		color: var(--ink);
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 4);
	}

	dialog.calendar {
		width: min(66rem, 97vw);
	}

	dialog::backdrop {
		background: color-mix(in oklab, var(--ink) 70%, transparent);
	}

	.map {
		display: grid;
		grid-template-columns: 1fr 1fr 1fr;
		gap: 4px;
		margin: calc(var(--space) * 2) 0;
		font-size: 0.82rem;
	}

	.map div {
		border: 1px solid var(--accent);
		padding: var(--space);
	}

	.map .wide {
		grid-column: 1 / -1;
	}

	.map .where {
		display: block;
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--ink-muted);
	}

	.map strong {
		display: block;
		font-family: var(--font-display);
		font-weight: 400;
		font-size: 1.1rem;
		color: var(--accent);
	}

	h3 {
		font-size: 1.05rem;
		margin: calc(var(--space) * 2.5) 0 var(--space);
		border-bottom: 1px solid var(--line);
	}

	ol {
		padding-left: 1.4em;
	}

	li {
		margin-bottom: calc(var(--space) * 0.5);
	}

	.log {
		font-size: 0.9rem;
		max-height: 55vh;
		overflow-y: auto;
		list-style: none;
		padding: 0;
		margin: calc(var(--space) * 2) 0;
	}

	.log li {
		border-bottom: 1px solid var(--line);
		padding: calc(var(--space) * 1.75) calc(var(--space) * 1.5);
		line-height: 1.5;
	}

	.subtitle {
		margin-top: 0;
		font-style: italic;
		color: var(--ink-muted);
	}

	.returned {
		position: relative;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 3);
		margin: calc(var(--space) * 2) 0;
		font-family: var(--font-mono);
		font-size: 0.88rem;
		transform: rotate(-0.6deg);
	}

	.returned .letterhead {
		text-align: center;
		font-weight: 700;
		border-bottom: 3px double var(--line);
		margin: 0 0 var(--space);
	}

	.returned h3 {
		font-family: var(--font-mono);
		font-size: 1em;
		font-weight: 700;
		text-transform: uppercase;
		border: 0;
		margin: 0 0 var(--space);
	}

	.returned .sentence {
		position: relative;
		padding-left: 1.6em;
		margin: 0;
		line-height: 1.9;
	}

	.returned .tick {
		position: absolute;
		left: 0;
		color: var(--danger);
		font-family: var(--font-hand-registrar);
		font-size: 1.5em;
		line-height: 1.2;
	}

	.returned u {
		text-decoration-color: var(--ok);
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
	}

	/* The stamp is struck across the corner of the form and the note written across its foot. */
	.returned .stamp {
		position: absolute;
		right: calc(var(--space) * 2);
		top: calc(var(--space) * 4);
		margin: 0;
		font-size: 1.05rem;
		transform: rotate(-11deg);
		background: color-mix(in oklab, var(--surface-raised) 70%, transparent);
	}

	.returned .across {
		margin: calc(var(--space) * 2) 0 0;
		transform: rotate(-1.5deg);
		font-size: 1.45rem;
	}

	.returned-title {
		font-size: 1rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--ink-muted);
	}


	.epilogue {
		font-family: var(--font-display);
		font-style: italic;
		font-size: 1.1em;
	}

	hr {
		border: 0;
		border-top: 3px double var(--line);
		margin: calc(var(--space) * 3) 0;
	}
</style>
