<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { devToolsOpen } from '#lib/dev/flag.ts';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { SECTIONS } from '#lib/case/content/index.ts';
	import Board from '#lib/components/Board.svelte';
	import Compare from '#lib/components/Compare.svelte';
	import Dialogs from '#lib/components/Dialogs.svelte';
	import Finding from '#lib/components/Finding.svelte';
	import Help from '#lib/components/Help.svelte';
	import Intray from '#lib/components/Intray.svelte';
	import Notebook from '#lib/components/Notebook.svelte';
	import PaperList from '#lib/components/PaperList.svelte';
	import PaperPane from '#lib/components/PaperPane.svelte';
	import Registry from '#lib/components/Registry.svelte';
	import Schedule from '#lib/components/Schedule.svelte';
	import Title from '#lib/components/Title.svelte';
	import Tray from '#lib/components/Tray.svelte';
	import { game, type Layout, type Work } from '#lib/game/game.svelte.ts';
	import { SAVE_KEY } from '#lib/game/logic.ts';
	import { coachKey } from '#lib/game/logic.ts';
	import Rich from '#lib/components/Rich.svelte';

	let ready = $state(false);
	let confirmingBurn = $state(false);

	onMount(() => {
		game.restore();
		// Each paper opened and each surface shown is a step the Back button can undo.
		game.onNavigate = (state) => goto('', { shallow: true, state });
		ready = true;
		// When another tab (the dev tools) puts a different save in place, take it up here, so that this tab does not write its own over it.
		const swapped = (event: StorageEvent): void => {
			if (event.key === SAVE_KEY) game.restore();
		};
		window.addEventListener('storage', swapped);
		return () => window.removeEventListener('storage', swapped);
	});

	$effect(() => {
		const { paper, work } = page.state;
		if (paper && paper !== game.paper) game.read(paper, true);
		if (work && work !== game.work) game.go(work as Work, true);
	});

	// A tip counts as seen once it has been shown, so that the writing review can list it and not the ones to come.
	$effect(() => {
		const key = coachKey(game.save);
		if (ready && game.entered && key) game.markSeen(`tip-${key}`);
	});

	const waiting = $derived(game.save.pulled.filter((id) => !game.save.read.includes(id)).length);
	// When documents arrive, a sheet drops into the Intray tab, whichever tab is open.
	let arriving = $state(false);
	let known = -1;
	$effect(() => {
		const now = waiting;
		if (known >= 0 && now > known) {
			arriving = true;
			setTimeout(() => (arriving = false), 1400);
		}
		known = now;
	});

	const tabs = $derived(
		(
			[
				['intray', waiting > 0 ? fill(UI_TEXT.templates.intrayCount, { n: waiting }) : UI_TEXT.terms.tabs.intray],
				['finding', UI_TEXT.terms.tabs.finding],
				['schedule', UI_TEXT.terms.tabs.schedule],
				['registry', UI_TEXT.terms.tabs.registry],
				['board', UI_TEXT.terms.tabs.board],
				['compare', UI_TEXT.terms.tabs.compare],
				['notebook', UI_TEXT.terms.tabs.notebook],
				['help', UI_TEXT.terms.tabs.help]
			] as [Work, string][]
		).filter(([work]) => work !== 'schedule' || game.ledgerIssued)
	);
	const layouts: [Layout, string][] = [
		['paper', UI_TEXT.terms.layouts.paper],
		['both', UI_TEXT.terms.layouts.both],
		['work', UI_TEXT.terms.layouts.work]
	];
	const done = $derived(game.save.countersigned.length);
	const needs = (work: Work): boolean =>
		(work === 'intray' && waiting > 0) ||
		(work === 'schedule' && !game.save.ledgerSigned) || (work === 'board' && game.save.cards.some((card) => !card.locked && !card.name) && !game.seen('explain-board'));
</script>

{#if !ready}
	<p class="loading">{UI_TEXT.labels.Frame.lightingTheMantle}</p>
{:else if !game.entered || !game.save.started}
	<Title />
	<Dialogs />
{:else}
	<div class="app layout-{game.layout}">
		<header class="bar">
			<div class="plate">
				<span class="title">{UI_TEXT.labels.Frame.theDepartment}</span>
				<span class="name">{fill(UI_TEXT.templates.frameClerk, { title: game.tokens.title, given: game.tokens.given })}</span>
			</div>
			<div class="progress" title={UI_TEXT.labels.Frame.sectionsOfTheFindingCountersigned}>
				{#each SECTIONS as section (section.id)}
					<span class:done={game.save.countersigned.includes(section.id)} class:now={game.issued.at(-1) === section.id && !game.save.countersigned.includes(section.id)}>{section.numeral}</span>
				{/each}
				<span class="count">{fill(UI_TEXT.templates.frameProgress, { n: done, total: SECTIONS.length })}</span>
			</div>
			<div class="controls">
				<div class="segmented" role="group" aria-label="Width of the two panes">
					{#each layouts as [layout, label] (layout)}
						<button class:current={game.layout === layout} aria-pressed={game.layout === layout} onclick={() => (game.layout = layout)}>{label}</button>
					{/each}
				</div>
				{#if game.calendarPinned}<button onclick={() => (game.dialog = 'calendar')}>{UI_TEXT.labels.Frame.concordance}</button>{/if}
				<button onclick={() => (game.dialog = 'log')}>{UI_TEXT.labels.Frame.log}</button>
				<button onclick={() => (game.dialog = 'intro')}>{UI_TEXT.labels.Frame.howToPlay}</button>
				<details class="menu">
					<summary>{UI_TEXT.labels.Frame.settings}</summary>
					<div>
						<label><input type="checkbox" checked={game.save.settings.tips} onchange={() => game.toggle('tips')} /> {UI_TEXT.labels.Frame.tipsForTheNextStep}</label>
						<label><input type="checkbox" checked={game.save.settings.plain} onchange={() => game.toggle('plain')} /> {UI_TEXT.labels.Frame.plainLetteringInDocuments}</label>
						<label><input type="checkbox" checked={game.save.settings.sound} onchange={() => game.toggle('sound')} /> {UI_TEXT.labels.Frame.sound}</label>
						<a href={resolve('/review')}>{UI_TEXT.labels.Frame.reviewTheWriting}</a>
						<!-- Not the game's own text, so not in UI_TEXT. -->
						{#if devToolsOpen()}<a href={resolve('/dev')}>Milestones</a>{/if}
						{#if confirmingBurn}
							<span>{UI_TEXT.labels.Frame.eraseAllProgress}</span>
							<button onclick={() => { game.burn(); confirmingBurn = false; }}>{UI_TEXT.labels.Frame.yesBurnIt}</button>
							<button onclick={() => (confirmingBurn = false)}>{UI_TEXT.labels.Frame.no}</button>
						{:else}
							<button onclick={() => (confirmingBurn = true)}>{UI_TEXT.labels.Frame.burnTheFileAndStartAgain}</button>
						{/if}
					</div>
				</details>
			</div>
		</header>

		<aside class="list" aria-label="Filing Cabinet"><h2 class="area">{UI_TEXT.labels.Frame.filingCabinet}</h2><PaperList /></aside>

		<div class="reading"><PaperPane /></div>

		<section class="working" aria-label="Toolkit">
			<nav aria-label="Surfaces">
				{#each tabs as [work, label] (work)}
					<button class:current={game.work === work} aria-current={game.work === work ? 'page' : undefined} onclick={() => game.go(work)}>
						{label}{#if needs(work)}<span class="dot" title={UI_TEXT.labels.Frame.somethingHereWantsDoing}></span>{/if}
						{#if work === 'intray' && arriving}<span class="arrival" aria-hidden="true"></span>{/if}
					</button>
				{/each}
			</nav>
			<div class="surface">
				{#if game.tip}
					<div class="tip" role="status">
						<p class="tip-label">{UI_TEXT.labels.Frame.nextStep}</p>
						{#each game.tip.split('\n') as line, index (index)}<p><Rich text={line} /></p>{/each}
					</div>
				{/if}
				{#if game.work === 'intray'}
					<Intray />
				{:else if game.work === 'finding'}
					<Finding />
				{:else if game.work === 'schedule'}
					<Schedule />
				{:else if game.work === 'registry'}
					<Registry />
				{:else if game.work === 'board'}
					<Board />
				{:else if game.work === 'compare'}
					<Compare />
				{:else if game.work === 'notebook'}
					<Notebook />
				{:else}
					<Help />
				{/if}
			</div>
		</section>

		<div class="tray"><Tray /></div>
	</div>

	<div class="toasts" role="status" aria-live="polite">
		{#each game.toasts as toast (toast.id)}
			<p>
				<span>{toast.text}</span>
				<button onclick={() => game.dismiss(toast.id)} aria-label="Dismiss">×</button>
			</p>
		{/each}
	</div>

	<Dialogs />
{/if}

<style>
	.loading {
		text-align: center;
		margin-top: 30vh;
		font-family: var(--font-display);
		font-style: italic;
	}

	.app {
		display: grid;
		height: 100vh;
		grid-template-columns: 15rem minmax(0, 1fr) minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr) auto;
		grid-template-areas:
			'bar bar bar'
			'list reading working'
			'tray tray tray';
	}

	.app.layout-paper {
		grid-template-columns: 15rem minmax(0, 1fr) 0;
	}

	.app.layout-work {
		grid-template-columns: 15rem 0 minmax(0, 1fr);
	}

	.layout-paper .working,
	.layout-work .reading {
		display: none;
	}

	.bar {
		grid-area: bar;
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space) * 2);
		align-items: center;
		justify-content: space-between;
		padding: calc(var(--space) * 0.75) calc(var(--space) * 2);
		border-bottom: 3px double var(--line);
		background: var(--surface-raised);
	}

	.plate {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
	}

	.title {
		font-family: var(--font-display);
		font-size: 1.3rem;
	}

	.name {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--ink-muted);
	}

	.progress {
		display: flex;
		gap: 4px;
		align-items: center;
		font-family: var(--font-display);
		font-size: 0.85rem;
	}

	.progress span:not(.count) {
		border: 1px solid var(--line);
		min-width: 1.9em;
		text-align: center;
		color: var(--ink-muted);
	}

	.progress span.done {
		border-color: var(--ok);
		color: var(--ok);
	}

	.progress span.now {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--accent-ink);
	}

	.count {
		margin-left: var(--space);
		color: var(--ink-muted);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
		align-items: center;
		font-size: 0.8rem;
	}

	.controls button {
		font-size: 0.8rem;
		padding: 2px var(--space);
	}

	.segmented {
		display: flex;
	}

	.segmented button {
		border-radius: 0;
		margin-left: -1px;
	}

	.segmented button.current {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-ink);
	}

	.menu {
		position: relative;
	}

	.menu summary {
		cursor: pointer;
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
		padding: 2px var(--space);
		list-style: none;
	}

	.menu div {
		position: absolute;
		right: 0;
		top: 2.2em;
		z-index: 6;
		width: 16rem;
		display: flex;
		flex-direction: column;
		gap: var(--space);
		background: var(--surface-raised);
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 1.5);
	}

	.list {
		grid-area: list;
		overflow-y: auto;
		padding: var(--space) var(--space) calc(var(--space) * 4) calc(var(--space) * 1.5);
		border-right: 1px solid var(--line);
	}

	.area {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		color: var(--ink-muted);
		margin: 0 0 var(--space);
	}

	.reading {
		grid-area: reading;
		display: flex;
		flex-direction: column;
		min-height: 0;
		min-width: 0;
	}

	.reading :global(.pane) {
		flex: 1;
	}

	.working {
		grid-area: working;
		display: flex;
		flex-direction: column;
		min-height: 0;
		min-width: 0;
		border-left: 1px solid var(--line);
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
		padding: var(--space) calc(var(--space) * 1.5) 0;
		border-bottom: 1px solid var(--line);
	}

	nav button {
		border-color: transparent;
		border-bottom: 0;
		border-radius: var(--radius-md) var(--radius-md) 0 0;
		background: none;
		font-family: var(--font-display);
		font-size: 0.95rem;
		padding: calc(var(--space) * 0.5) calc(var(--space) * 0.8);
	}

	nav button.current {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--accent-ink);
	}

	nav button {
		position: relative;
	}

	/* A sheet of paper falling into the Intray tab. */
	.arrival {
		position: absolute;
		left: 50%;
		top: -6px;
		width: 22px;
		height: 28px;
		margin-left: -11px;
		background: var(--surface-raised);
		border: 1px solid var(--ink-muted);
		box-shadow: var(--shadow);
		pointer-events: none;
		animation: arrive 1.3s ease-in forwards;
	}

	@keyframes arrive {
		0% {
			transform: translateY(-70px) rotate(-18deg);
			opacity: 0;
		}
		25% {
			opacity: 1;
		}
		75% {
			transform: translateY(4px) rotate(6deg);
			opacity: 1;
		}
		100% {
			transform: translateY(10px) rotate(0deg) scale(0.4);
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.arrival {
			animation: none;
			display: none;
		}
	}

	.dot {
		display: inline-block;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--accent-2);
		margin-left: 5px;
		vertical-align: super;
	}

	.surface {
		flex: 1;
		overflow-y: auto;
		padding: calc(var(--space) * 1.5) calc(var(--space) * 2) calc(var(--space) * 6);
	}

	.tip {
		background: color-mix(in oklab, var(--accent-2) 12%, var(--surface-raised));
		border-left: 4px solid var(--accent-2);
		padding: var(--space) calc(var(--space) * 1.5);
		font-size: 0.92rem;
		margin-bottom: calc(var(--space) * 2);
	}

	.tip p {
		margin: 0;
	}

	.tip .tip-label {
		font-family: var(--font-display);
		text-transform: uppercase;
		letter-spacing: 0.08em;
		font-size: 0.8rem;
		color: var(--ink-muted);
		margin-bottom: calc(var(--space) * 0.5);
	}

	.tray {
		grid-area: tray;
		min-width: 0;
	}

	.toasts {
		position: fixed;
		left: 16rem;
		top: 4.2rem;
		z-index: 8;
		display: flex;
		flex-direction: column;
		gap: var(--space);
		width: min(26rem, 90vw);
	}

	.toasts p {
		display: flex;
		gap: var(--space);
		justify-content: space-between;
		align-items: flex-start;
		margin: 0;
		background: var(--surface-raised);
		border: 1px solid var(--accent-2);
		border-left-width: 4px;
		box-shadow: var(--shadow);
		padding: var(--space) calc(var(--space) * 1.5);
		font-size: 0.9rem;
	}

	.toasts button {
		border: 0;
		background: none;
		padding: 0 4px;
	}
</style>
