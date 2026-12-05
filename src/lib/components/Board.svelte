<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENTS, LIKENESS_BY_ID, PERSONS, RELATIONS, STRING_TYPES, WITHHELD_PERSON } from '#lib/case/content/index.ts';
	import type { StringType } from '#lib/case/types.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { cardSitter, type Card } from '#lib/game/logic.ts';
	import Explain from './Explain.svelte';
	import Portrait from './Portrait.svelte';
	import SlipBlank from './SlipBlank.svelte';

	const CARD_WIDTH = 216;

	/** The card being connected from, while the player chooses the other. */
	let linking = $state<string>();
	let drag = $state<{ id: string; dx: number; dy: number }>();
	let scroller = $state<HTMLElement>();

	const cards = $derived(game.save.cards);
	const width = $derived(Math.max(560, ...cards.map((card) => card.x + CARD_WIDTH + 24)));
	const height = $derived(Math.max(900, ...cards.map((card) => card.y + 430)));
	const cardById = $derived(new Map(cards.map((card) => [card.id, card])));
	const established = $derived(cards.filter((card) => card.locked).length);
	const confirmed = $derived(game.save.strings.filter((string) => string.locked).length);

	/** A pinned card hangs a little off true, the same way each time. */
	function tilt(id: string): number {
		let seed = 0;
		for (const character of id) seed = (seed * 13 + character.charCodeAt(0)) % 991;
		return ((seed % 7) - 3) * 0.6;
	}

	function name(card: Card | undefined): string {
		if (!card) return 'a card since removed';
		if (card.name) return game.label(card.name);
		if (card.likenesses.length === 0) return UI_TEXT.templates.boardBlank;
		return fill(UI_TEXT.templates.boardUnnamed, { caption: LIKENESS_BY_ID[card.likenesses[0]].caption });
	}

	const sourceOf = (likeness: string): string | undefined => DOCUMENTS.find((document) => document.likenesses?.includes(likeness))?.id;

	function grab(event: PointerEvent, card: Card): void {
		drag = { id: card.id, dx: event.clientX - card.x, dy: event.clientY - card.y };
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function move(event: PointerEvent): void {
		if (drag) game.moveCard(drag.id, event.clientX - drag.dx, event.clientY - drag.dy);
	}

	function release(): void {
		if (drag) game.persist();
		drag = undefined;
	}

	function nudge(event: KeyboardEvent, card: Card): void {
		const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[event.key];
		if (!step) return;
		event.preventDefault();
		game.moveCard(card.id, card.x + step[0], card.y + step[1]);
		game.persist();
	}

	function connect(target: Card, choice: string): void {
		if (!linking || !choice) return;
		if (choice === 'same') game.merge(linking, target.id);
		// A choice ending in "~" is the tie read from the other end: this card stands so to the first.
		else if (choice.endsWith('~')) game.tie(target.id, linking, choice.slice(0, -1) as StringType);
		else game.tie(linking, target.id, choice as StringType);
		linking = undefined;
	}

	function tidy(): void {
		game.tidy(Math.max(1, Math.floor(((scroller?.clientWidth ?? 560) - 12) / 232)));
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && (linking = undefined)} />

<Explain id="explain-board" text={UI_TEXT.explain.board} />

<div class="status">
	<span>{fill(UI_TEXT.templates.boardEstablished, { n: established, total: PERSONS.length })}</span>
	<span>{fill(UI_TEXT.templates.boardStrings, { n: confirmed, total: RELATIONS.length })}</span>
	<button onclick={tidy}>{UI_TEXT.labels.Board.tidyTheCards}</button>
	<button onclick={() => game.addBlank()}>{UI_TEXT.labels.Board.pinABlankCard}</button>
</div>

{#if linking}
	<p class="mode" role="status">
		{UI_TEXT.templates.boardConnectingFrom} <strong>{name(cardById.get(linking))}</strong>. {UI_TEXT.templates.boardConnectingThen}
		<button onclick={() => (linking = undefined)}>{UI_TEXT.labels.Board.cancel}</button>
	</p>
{/if}

{#if cards.length === 0}
	<p>{UI_TEXT.labels.Board.nothingIsPinnedYetMarkA}</p>
{/if}

<div class="scroller" bind:this={scroller}>
	<div class="board" style="width: {width}px; height: {height}px">
		{#each cards as card (card.id)}
			{@const withheld = cardSitter(card) === WITHHELD_PERSON}
			<section class="card" class:locked={card.locked} class:dragging={drag?.id === card.id} class:from={linking === card.id} style="left: {card.x}px; top: {card.y}px; --tilt: {tilt(card.id)}deg" aria-label="Card: {name(card)}">
				<span class="pin" aria-hidden="true"></span>
				<button
					class="handle"
					aria-label="Move this card. Drag, or use the arrow keys."
					onpointerdown={(event) => grab(event, card)}
					onpointermove={move}
					onpointerup={release}
					onkeydown={(event) => nudge(event, card)}
				>
					{#if card.locked}<span class="stamp">{UI_TEXT.labels.Board.established}</span>{:else}⠿{/if}
				</button>

				<div class="faces">
					{#if card.likenesses.length === 0}
						<!-- A card the clerk pinned up for someone the papers never show. -->
						<figure><span class="no-face" aria-hidden="true">?</span><figcaption>{UI_TEXT.labels.Board.noLikeness}</figcaption></figure>
					{/if}
					{#each card.likenesses as id (id)}
						<figure>
							<Portrait likeness={LIKENESS_BY_ID[id]} size={card.likenesses.length > 1 ? 86 : 132} />
							<figcaption>
								{LIKENESS_BY_ID[id].caption}
								{#if sourceOf(id)}<button class="source" onclick={() => game.read(sourceOf(id) as string)}>{UI_TEXT.labels.Board.itsDocument}</button>{/if}
							</figcaption>
						</figure>
					{/each}
				</div>

				{#if card.locked}
					<p class="fixed"><strong>{game.label(card.name as string)}</strong><br />{game.label(card.post as string)}{#if card.place}<br />{game.label(card.place)}{/if}</p>
				{:else}
					<SlipBlank kind="person" value={card.name} label="Name" onchange={(id) => game.setCardField(card.id, 'name', id)} />
					{#if card.likenesses.length > 0}
						<SlipBlank kind="post" value={card.post} label="Post" onchange={(id) => game.setCardField(card.id, 'post', id)} />
						<SlipBlank kind="place" value={card.place} label="Found at" onchange={(id) => game.setCardField(card.id, 'place', id)} />
					{/if}
				{/if}

				{#if withheld && !card.locked}
					<p class="withheld">{UI_TEXT.labels.Board.theRegistryHoldsNoFileIt}</p>
				{/if}

				<div class="actions">
					{#if linking && linking !== card.id}
						<select aria-label="How {name(cardById.get(linking))} stands to this card" onchange={(event) => connect(card, event.currentTarget.value)}>
							<option value="">{UI_TEXT.labels.Board.thatCard}</option>
							{#if !card.locked && !cardById.get(linking)?.locked}<option value="same">{UI_TEXT.labels.Board.isTheSamePersonAsThis}</option>{/if}
							{#each Object.entries(STRING_TYPES) as [type, info] (type)}
								<option value={type}>{fill(UI_TEXT.templates.boardStringOption, { relation: info.label })}</option>
								{#if info.inverse}<option value="{type}~">{fill(UI_TEXT.templates.boardStringOption, { relation: info.inverse })}</option>{/if}
							{/each}
						</select>
					{:else if !linking}
						<button onclick={() => (linking = card.id)}>{UI_TEXT.labels.Board.connect}</button>
						{#if card.likenesses.length === 0}
							<button onclick={() => game.removeBlank(card.id)}>{UI_TEXT.labels.Board.withdrawCard}</button>
						{/if}
						{#if !card.locked && card.likenesses.length > 1}
							<button onclick={() => game.split(card.id)}>{UI_TEXT.labels.Board.separate}</button>
						{/if}
					{/if}
				</div>
			</section>
		{/each}
		<!-- String runs from pin to pin, over the cards, with a paper tag saying how the two stand. -->
		<svg class="strings" {width} {height} aria-hidden="true">
			{#each game.save.strings as string (string.id)}
				{@const from = cardById.get(string.from)}
				{@const to = cardById.get(string.to)}
				{#if from && to}
					{@const x1 = from.x + 108}
					{@const y1 = from.y + 7}
					{@const x2 = to.x + 108}
					{@const y2 = to.y + 7}
					{@const kind = STRING_TYPES[string.type]}
					{@const label = kind.symmetric ? kind.label : x2 >= x1 ? `${kind.label} ▸` : `◂ ${kind.label}`}
					<path class:locked={string.locked} d="M{x1} {y1} Q{(x1 + x2) / 2} {(y1 + y2) / 2 + 26} {x2} {y2}" />
					<g transform="translate({(x1 + x2) / 2} {(y1 + y2) / 2 + 13})">
						<rect class="tag" x={-(label.length * 3.3 + 8)} y="-9" width={label.length * 6.6 + 16} height="18" rx="2" />
						<text class="tag-text" text-anchor="middle" dominant-baseline="central">{label}</text>
					</g>
				{/if}
			{/each}
		</svg>
	</div>
</div>

<section class="string-list">
	<h3>{UI_TEXT.labels.Board.strings}</h3>
	{#if game.save.strings.length === 0}
		<p class="muted">{UI_TEXT.labels.Board.noneTiedUseConnectOnA}</p>
	{/if}
	<ul>
		{#each game.save.strings as string (string.id)}
			<li>
				{name(cardById.get(string.from))} <em>{STRING_TYPES[string.type].label}</em> {name(cardById.get(string.to))}
				{#if string.locked}
					<span class="stamp small">{UI_TEXT.labels.Board.confirmed}</span>
				{:else}
					<button onclick={() => game.cut(string.id)}>{UI_TEXT.labels.Board.cut}</button>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.status {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space) * 2);
		align-items: center;
		font-size: 0.85rem;
		margin-bottom: var(--space);
	}

	.status button {
		font-size: 0.8rem;
		padding: 2px var(--space);
	}

	.mode {
		position: sticky;
		top: 0;
		z-index: 3;
		background: var(--accent);
		color: var(--accent-ink);
		padding: var(--space) calc(var(--space) * 1.5);
		margin: 0 0 var(--space);
		font-size: 0.9rem;
	}

	.mode button {
		margin-left: var(--space);
		font-size: 0.8rem;
		color: var(--ink);
	}

	.scroller {
		overflow: auto;
		border: 1px solid var(--line);
		/* Cork. */
		background:
			radial-gradient(circle at 20% 30%, color-mix(in oklab, var(--warn) 22%, transparent) 0 1px, transparent 2px) 0 0 / 13px 11px,
			radial-gradient(circle at 70% 60%, color-mix(in oklab, var(--ink) 14%, transparent) 0 1px, transparent 2px) 0 0 / 17px 19px,
			color-mix(in oklab, var(--warn) 24%, var(--surface));
		/* The board takes all the room the Toolkit has. */
		height: calc(100vh - 19rem);
		min-height: 30rem;
	}

	.board {
		position: relative;
	}

	.strings {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 3;
	}

	.strings path {
		fill: none;
		stroke: var(--danger);
		stroke-width: 2;
		stroke-linecap: round;
		filter: drop-shadow(0 2px 1px rgb(0 0 0 / 0.3));
	}

	.strings path.locked {
		stroke: var(--ok);
	}

	.tag {
		fill: var(--surface-raised);
		stroke: var(--ink-muted);
		stroke-width: 0.75;
	}

	.tag-text {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--ink);
	}

	.card {
		position: absolute;
		width: 216px;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 0.75);
		display: flex;
		flex-direction: column;
		gap: calc(var(--space) * 0.5);
		font-size: 0.8rem;
		text-align: center;
		rotate: var(--tilt, 0deg);
		transform-origin: 50% 7px;
	}

	.card.dragging,
	.card:focus-within {
		rotate: 0deg;
	}

	/* The pin the card hangs from, and that string is tied to. */
	.pin {
		position: absolute;
		top: 1px;
		left: calc(50% - 6px);
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, var(--surface-raised), var(--danger) 45%, color-mix(in oklab, var(--danger) 60%, var(--ink)));
		box-shadow: 2px 3px 3px rgb(0 0 0 / 0.35);
		z-index: 4;
	}

	.card.locked .pin {
		background: radial-gradient(circle at 35% 30%, var(--surface-raised), var(--ok) 45%, color-mix(in oklab, var(--ok) 60%, var(--ink)));
	}

	.card.locked {
		border-color: var(--ok);
	}

	.card.from {
		outline: 3px solid var(--accent);
	}

	.card.dragging {
		z-index: 2;
	}

	.handle {
		border: 0;
		border-bottom: 1px solid var(--line);
		border-radius: 0;
		background: none;
		cursor: grab;
		touch-action: none;
		color: var(--ink-muted);
		font-size: 0.72rem;
		padding: 0 0 2px;
	}

	.handle .stamp {
		font-size: 0.68rem;
	}

	.faces {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: calc(var(--space) * 0.75);
	}

	.no-face {
		display: grid;
		place-items: center;
		width: 132px;
		height: 132px;
		border: 2px dashed var(--line);
		font-family: var(--font-display);
		font-size: 3rem;
		color: var(--ink-muted);
	}

	figure {
		margin: 0;
		max-width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	/* A gap on a card keeps its full-width rule, with what is written on it centred. */
	.card :global(select.blank) {
		text-align: center;
		text-align-last: center;
	}

	figcaption {
		font-size: 0.7rem;
		line-height: 1.25;
		color: var(--ink-muted);
	}

	.source {
		border: 0;
		background: none;
		padding: 0;
		font-size: 0.7rem;
		text-decoration: underline;
		color: var(--accent);
	}

	.fixed {
		margin: 0;
	}

	.withheld {
		margin: 0;
		font-size: 0.7rem;
		line-height: 1.3;
		color: var(--warn);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: calc(var(--space) * 0.5);
	}

	.actions button,
	.actions select {
		font-size: 0.74rem;
		padding: 2px 6px;
		max-width: 100%;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
	}

	.actions select {
		border-color: var(--accent);
	}

	.string-list {
		font-size: 0.88rem;
	}

	.string-list ul {
		list-style: none;
		padding: 0;
	}

	.string-list li {
		margin-bottom: calc(var(--space) * 0.5);
	}

	.string-list button {
		font-size: 0.75rem;
		padding: 0 6px;
	}

	.stamp.small {
		font-size: 0.65rem;
	}

	h3 {
		margin-top: calc(var(--space) * 2);
	}
</style>
