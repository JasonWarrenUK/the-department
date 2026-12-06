<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENT_BY_ID, KIND_LABELS, RECORD_CLASSES } from '#lib/case/content/index.ts';
	import { clearedClasses, isWithdrawn } from '#lib/game/logic.ts';
	import { formatDate } from '#lib/case/calendar.ts';
	import type { RecordClass, RepublicanDate } from '#lib/case/types.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import DateBlank from './DateBlank.svelte';
	import Explain from './Explain.svelte';
	import SlipBlank from './SlipBlank.svelte';

	let term = $state(game.indexResult?.term ?? '');
	const result = $derived(game.indexResult);
	/** Cards on the counter, newest first, with those the last search turned up marked. */
	const latest = $derived(new Set([...(result?.found ?? []), ...(result?.withdrawn ?? [])].map((document) => document.id)));
	const cards = $derived([...game.save.indexCards].reverse());
	/** Whether any card from the last search is still waiting. Once they are all taken, the line that pointed at them goes. */
	const waitingFromLast = $derived(cards.some((card) => latest.has(card.document)));

	// A look-up from a slip in the Tray can run while this screen is open: the box then shows the word that was looked up.
	$effect(() => {
		const lookedUp = game.indexResult?.term;
		if (lookedUp !== undefined) term = lookedUp;
	});

	/** The classes the Registrar has cleared the clerk for, in the order the slip lists them. */
	const cleared = $derived((Object.keys(RECORD_CLASSES) as RecordClass[]).filter((id) => clearedClasses(game.save).includes(id)));
	let chosenClass = $state<RecordClass>();
	const recordClass = $derived(chosenClass && cleared.includes(chosenClass) ? chosenClass : (cleared[0] ?? 'examination'));
	let subject = $state('');
	let place = $state<string>();
	let date = $state<RepublicanDate>();
	const persons = $derived(game.slipsOfKind('person'));
	const aliases = $derived(game.slipsOfKind('alias'));

	function search(event?: SubmitEvent): void {
		event?.preventDefault();
		if (term.trim()) game.search(term);
	}

	function again(past: string): void {
		term = past;
		search();
	}

	interface Returned {
		asking: string;
		stamp: string;
		tone: 'granted' | 'refused';
		note: string;
	}
	let returned = $state<Returned>();

	function requisition(event: SubmitEvent): void {
		event.preventDefault();
		const keys = [subject, place].filter((key): key is string => !!key);
		const outcome = game.requisition(recordClass, keys, date);
		const asking = [RECORD_CLASSES[recordClass], ...keys.map((key) => game.label(key)), date ? formatDate(date) : ''].filter(Boolean).join(' + ');
		const stamps = UI_TEXT.labels.Registry;
		if (outcome.status === 'released') {
			returned = {
				asking,
				stamp: outcome.already ? stamps.stampAlready : stamps.stampReleased,
				tone: 'granted',
				note: fill(outcome.already ? UI_TEXT.templates.requisitionAlready : UI_TEXT.templates.requisitionReleased, { title: outcome.document.title })
			};
		} else if (outcome.status === 'several') {
			returned = { asking, stamp: stamps.stampSeveral, tone: 'refused', note: fill(UI_TEXT.templates.requisitionSeveral, { n: outcome.count }) };
		} else if (outcome.status === 'none') {
			const dead = outcome.dead.map((key) => (key === 'date' ? fill(UI_TEXT.templates.requisitionTheDate, { date: date ? formatDate(date) : '' }) : game.label(key)));
			returned = {
				asking,
				stamp: stamps.stampNone,
				tone: 'refused',
				note:
					dead.length > 0
						? fill(UI_TEXT.templates.requisitionDead, { kind: RECORD_CLASSES[recordClass].toLowerCase(), details: dead.join(' or ') })
						: UI_TEXT.templates.requisitionConflict
			};
		} else if (outcome.status === 'uncleared') {
			returned = { asking, stamp: stamps.stampVague, tone: 'refused', note: UI_TEXT.templates.requisitionUncleared };
		} else {
			returned = { asking, stamp: stamps.stampVague, tone: 'refused', note: UI_TEXT.templates.requisitionVague };
		}
	}
</script>

<Explain id="explain-registry" text={UI_TEXT.explain.registry} />

<section>
	<h2>{UI_TEXT.labels.Registry.theCardIndex}</h2>
	<form onsubmit={search}>
		<label for="index-term">{UI_TEXT.labels.Registry.lookUp}</label>
		<input id="index-term" type="text" bind:value={term} autocomplete="off" spellcheck="false" />
		<button class="primary" type="submit">{UI_TEXT.labels.Registry.search}</button>
	</form>

	<div aria-live="polite">
		{#if result}
			{#if result.found.length === 0 && result.withdrawn.length === 0}
				<p>{fill(UI_TEXT.templates.indexNothing, { word: result.term })}</p>
				{#if result.suggestions.length > 0}
					<p>
						{UI_TEXT.labels.Registry.entriesLikeIt}
						{#each result.suggestions as suggestion (suggestion)}
							<button class="chip" onclick={() => again(suggestion)}>{suggestion}</button>
						{/each}
					</p>
				{:else}
					<p class="muted">{UI_TEXT.labels.Registry.tryThePlainestFormOneSurname}</p>
				{/if}
			{:else}
				{#if result.dealt === 0 || waitingFromLast}
					<p>{fill(result.dealt > 0 ? UI_TEXT.templates.indexFound : result.waiting > 0 ? UI_TEXT.templates.indexWaiting : UI_TEXT.templates.indexAlready, { word: result.term, n: result.dealt })}</p>
				{/if}
			{/if}
		{/if}
	</div>

	{#if cards.length > 0}
		<!-- Every card the index has turned up and the clerk has not yet taken, fanned out on the counter. -->
		<h3>{UI_TEXT.labels.Registry.cardsFound}</h3>
		<p class="muted">{UI_TEXT.labels.Registry.clickACard}</p>
		<ul class="fan">
			{#each cards as card, index (card.document)}
				{@const document = DOCUMENT_BY_ID[card.document]}
				<li class:latest={latest.has(card.document)} style="--turn: {((index * 5) % 7) - 3}deg">
					{#if latest.has(card.document)}<span class="tab">{UI_TEXT.labels.Registry.fromThisSearch}</span>{/if}
					{#if isWithdrawn(game.save, card.document)}
						<div class="index-card withdrawn">
							<span class="filed">{card.term}</span>
							<strong>{document.title}</strong>
							<em>{UI_TEXT.labels.Registry.withdrawnToTheRegistrarSStrongroom}</em>
						</div>
					{:else}
						<button class="index-card" onclick={() => game.takeCard(card.document)}>
							<span class="filed">{card.term}</span>
							<strong>{document.title}</strong>
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	{#if game.save.searches.length > 0}
		<details class="past">
			<summary>{fill(UI_TEXT.templates.indexHistory, { n: game.save.searches.length })}</summary>
			<p>
				{#each game.save.searches as past (past.term)}
					<button class="chip" class:barren={past.found === 0} onclick={() => again(past.term)} title={past.found === 0 ? UI_TEXT.templates.indexFoundNothing : fill(UI_TEXT.templates.indexFoundCount, { n: past.found })}>{past.term} · {past.found}</button>
				{/each}
			</p>
		</details>
	{/if}
</section>

<section>
	<h2>{UI_TEXT.labels.Registry.requisitionSlip}</h2>
	{#if cleared.length === 0}
		<p class="muted">{UI_TEXT.labels.Registry.noClassCleared}</p>
	{:else}
	<p class="muted">{UI_TEXT.labels.Registry.forWatchReturnsExaminationsOpenedPost}</p>
	<form class="slip" onsubmit={requisition}>
		<label>
			<span>{UI_TEXT.labels.Registry.classOfRecord}</span>
			<select value={recordClass} onchange={(event) => (chosenClass = event.currentTarget.value as RecordClass)}>
				{#each cleared as id (id)}
					<option value={id}>{RECORD_CLASSES[id]}</option>
				{/each}
			</select>
		</label>
		<label>
			<span>{UI_TEXT.labels.Registry.personOrCoverName}</span>
			<select class="blank" class:empty={!subject} bind:value={subject}>
				<option value="">{UI_TEXT.labels.Registry.any}</option>
				<optgroup label={KIND_LABELS.person}>
					{#each persons as id (id)}<option value={id}>{game.label(id)}</option>{/each}
				</optgroup>
				<optgroup label={KIND_LABELS.alias}>
					{#each aliases as id (id)}<option value={id}>{game.label(id)}</option>{/each}
				</optgroup>
			</select>
		</label>
		<div class="field">
			<span>{UI_TEXT.labels.Registry.place}</span>
			<SlipBlank kind="place" value={place} label={UI_TEXT.labels.Registry.place} prompt={UI_TEXT.labels.Registry.any} onchange={(id) => (place = id)} />
		</div>
		<div class="field">
			<span>{UI_TEXT.labels.Registry.dateRepublican}</span>
			<DateBlank value={date} label="Date of record" onchange={(value) => (date = value)} />
		</div>
		<button class="primary" type="submit">{UI_TEXT.labels.Registry.sendTheSlipDown}</button>
	</form>
	<div aria-live="polite">
		{#if returned}
			<!-- The slip as the Registry sent it back: what was asked, a stamp, and a word from the counter. -->
			<div class="returned-slip {returned.tone}" aria-label={UI_TEXT.labels.Registry.yourSlip}>
				<p class="asked">{returned.asking}</p>
				<p class="stamp">{returned.stamp}</p>
				<p class="word">{returned.note}</p>
			</div>
		{/if}
	</div>
	{/if}
</section>

<style>
	section {
		background: var(--surface-raised);
		border: 1px solid var(--line);
		padding: calc(var(--space) * 2.5);
		margin-bottom: calc(var(--space) * 2);
	}

	h2 {
		font-size: 1.2rem;
	}

	h3 {
		font-size: 1rem;
		margin: var(--space) 0 0;
	}

	form {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
		align-items: center;
		margin-bottom: calc(var(--space) * 1.5);
	}

	form input {
		flex: 1;
		min-width: 8rem;
	}

	form.slip {
		flex-direction: column;
		align-items: stretch;
		gap: var(--space);
	}

	.field,
	.slip label {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
		justify-content: space-between;
		border-bottom: 1px solid var(--line);
		padding-bottom: calc(var(--space) * 0.75);
		font-size: 0.9rem;
	}

	.fan {
		list-style: none;
		margin: var(--space) 0 calc(var(--space) * 2);
		padding: calc(var(--space) * 1.5) 0 0 var(--space);
		display: flex;
		flex-wrap: wrap;
	}

	.fan li {
		rotate: var(--turn, 0deg);
		margin: 0 -14px 10px 0;
		transform-origin: 50% 120%;
	}

	.fan li {
		position: relative;
	}

	/* Cards the last search turned up stand out from those left over from earlier ones. */
	.fan li.latest .index-card {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	.tab {
		position: absolute;
		top: -0.9rem;
		left: 0.5rem;
		z-index: 1;
		padding: 0 calc(var(--space) * 0.75);
		background: var(--accent);
		color: var(--accent-ink);
		font-size: 0.7rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.fan li:hover,
	.fan li:focus-within {
		rotate: 0deg;
		z-index: 2;
		translate: 0 -6px;
	}

	/* An index card: ruled, with the word it is filed under typed at the head. */
	.index-card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
		width: 13rem;
		min-height: 6.2rem;
		text-align: left;
		padding: calc(var(--space) * 0.75) var(--space);
		border: 1px solid var(--ink-muted);
		border-radius: var(--radius-sm);
		background:
			linear-gradient(var(--danger), var(--danger)) 0 1.75rem / 100% 1px no-repeat,
			repeating-linear-gradient(180deg, transparent 0 1.35rem, color-mix(in oklab, var(--info) 35%, transparent) 1.35rem calc(1.35rem + 1px)),
			var(--surface-raised);
		box-shadow: 2px 3px 6px rgb(0 0 0 / 0.3);
		font-family: var(--font-mono);
		font-size: 0.8rem;
		line-height: 1.35rem;
	}

	.index-card .filed {
		text-transform: uppercase;
		letter-spacing: 0.08em;
		font-size: 0.72rem;
		color: var(--ink-muted);
	}

	.index-card strong {
		font-weight: 700;
	}

	.index-card.withdrawn {
		opacity: 0.85;
	}

	.withdrawn em {
		color: var(--warn);
		font-size: 0.74rem;
		line-height: 1.2;
	}

	@media (prefers-reduced-motion: no-preference) {
		.fan li {
			transition: rotate 0.12s ease-out, translate 0.12s ease-out;
			animation: dealt 0.35s ease-out backwards;
		}

		.returned-slip {
			animation: pushed-back 0.4s ease-out;
		}
	}

	@keyframes dealt {
		from {
			translate: -40px -10px;
			opacity: 0;
		}
	}

	@keyframes pushed-back {
		from {
			translate: 0 -34px;
			opacity: 0;
		}
	}

	/* The requisition slip as it comes back across the counter. */
	.returned-slip {
		position: relative;
		margin-top: calc(var(--space) * 2);
		padding: calc(var(--space) * 1.5) calc(var(--space) * 2);
		background: color-mix(in oklab, var(--warn) 12%, var(--surface-raised));
		border: 1px dashed var(--ink-muted);
		box-shadow: 2px 3px 6px rgb(0 0 0 / 0.25);
		rotate: -0.8deg;
	}

	.returned-slip p {
		margin: 0;
	}

	.returned-slip .asked {
		font-family: var(--font-mono);
		font-size: 0.85rem;
		padding-right: 8.5rem;
	}

	.returned-slip .stamp {
		position: absolute;
		right: var(--space);
		top: var(--space);
		font-size: 0.8rem;
		rotate: -7deg;
	}

	.returned-slip.refused .stamp {
		border-color: var(--danger);
		color: var(--danger);
	}

	.returned-slip .word {
		margin-top: var(--space);
		font-family: var(--font-hand-counter);
		font-size: 1.25rem;
		line-height: 1.3;
		color: var(--accent-2);
	}

	.chip {
		font-size: 0.8rem;
		padding: 0 var(--space);
		margin: 0 4px 4px 0;
	}

	.chip.barren {
		color: var(--ink-muted);
		text-decoration: line-through;
	}

	.past {
		margin-top: var(--space);
		font-size: 0.88rem;
	}

	.past summary {
		cursor: pointer;
		color: var(--ink-muted);
	}


</style>
