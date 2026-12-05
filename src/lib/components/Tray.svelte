<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENT_BY_ID, KIND_LABELS, SLIP_BY_ID } from '#lib/case/content/index.ts';
	import type { SlipKind } from '#lib/case/types.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { LINKABLE_KINDS, identify, inkedIdentities, knownLevel, papersMentioning, pencilledGiven, slipHead } from '#lib/game/logic.ts';
	import { slipLabel } from '#lib/game/markup.ts';

	const kinds = Object.keys(KIND_LABELS) as SlipKind[];
	let open = $state<string>();
	/** Once the tray holds this many slips it is divided into compartments. */
	const CROWDED = 18;
	const dense = $derived(game.save.slips.length > CROWDED);
	const filled = $derived(kinds.filter((kind) => game.slipsOfKind(kind).length > 0));
	/** The tray pulled right out, showing every compartment at once. */
	let out = $state(false);
	let compartment = $state<SlipKind>();
	// The compartment on show follows the slip most recently filed, until the player chooses another.
	$effect(() => {
		const last = game.lastSlip;
		if (last) compartment = SLIP_BY_ID[last].kind;
	});
	const showing = $derived(compartment && filled.includes(compartment) ? compartment : (filled[0] ?? 'person'));

	/** A slip lies a little askew, the same way each time. */
	function tilt(id: string): number {
		let seed = 0;
		for (const character of id) seed = (seed * 17 + character.charCodeAt(0)) % 997;
		return ((seed % 9) - 4) * 0.45;
	}
	const sources = $derived(open ? papersMentioning(game.save, open) : []);
	const inked = $derived(inkedIdentities(game.save));
	/** Slips this one could be said to be the same as. */
	const candidates = $derived(
		open && SLIP_BY_ID[open].kind === 'alias'
			? LINKABLE_KINDS.map((kind) => ({ kind: kind as SlipKind, slips: game.slipsOfKind(kind).filter((id) => id !== open) })).filter((group) => group.slips.length > 0)
			: []
	);

	/** What to ask the card index for: a surname, or the thing itself. */
	function head(slipId: string): string {
		return slipHead(SLIP_BY_ID[slipId].kind, game.label(slipId));
	}

	function lookUp(slipId: string): void {
		game.search(head(slipId));
		game.go('registry');
		open = undefined;
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && (open = undefined)} />

<footer class="tray" class:out aria-label="Your tray of slips">
	{#if open}
		<div class="about" role="dialog" aria-label="About this slip">
			<p><strong>{game.label(open)}</strong> <span class="muted">({KIND_LABELS[SLIP_BY_ID[open].kind].toLowerCase()})</span></p>
			<p class="muted">{sources.length === 1 ? UI_TEXT.templates.trayMarkedInOne : fill(UI_TEXT.templates.trayMarkedInMany, { n: sources.length })}</p>
			<ul>
				{#each sources as id (id)}
					<li><button onclick={() => game.read(id)}>{DOCUMENT_BY_ID[id].title}</button></li>
				{/each}
			</ul>
			{#if SLIP_BY_ID[open].kind === 'alias'}
				{#if open in inked}
					<p class="same"><strong>{UI_TEXT.labels.Tray.settledByTheRegistrar}</strong> {fill(UI_TEXT.templates.traySameAs, { name: game.label(inked[open]) })}</p>
				{:else}
					<label class="same">
						<span>{UI_TEXT.labels.Tray.youTakeThisToBeThe}</span>
						<select value={game.save.links[open] ?? ''} onchange={(event) => game.link(open as string, event.currentTarget.value || undefined)}>
							<option value="">{UI_TEXT.labels.Tray.nobodyYet}</option>
							{#each candidates as group (group.kind)}
								<optgroup label={KIND_LABELS[group.kind]}>
									{#each group.slips as id (id)}<option value={id}>{game.label(id)}</option>{/each}
								</optgroup>
							{/each}
						</select>
					</label>
					<p class="muted small">{UI_TEXT.labels.Tray.yourOwnReasoningInPencilNobody}</p>
				{/if}
			{/if}
			<div class="row">
				{#if !open.startsWith('d-') && !open.startsWith('g-')}
					<button class="primary" onclick={() => lookUp(open as string)}>{fill(UI_TEXT.templates.trayLookUp, { word: head(open) })}</button>
				{/if}
				<button onclick={() => (open = undefined)}>{UI_TEXT.labels.Tray.close}</button>
			</div>
		</div>
	{/if}

	<div class="front">
		<h2>{UI_TEXT.labels.Tray.tray}</h2>
		{#if dense}
			<button class="pull" aria-expanded={out} onclick={() => (out = !out)}>{out ? UI_TEXT.labels.Tray.pushIn : UI_TEXT.labels.Tray.pullOut}</button>
		{/if}
	</div>

	{#snippet slip(id: string, kind: SlipKind)}
		{@const same = kind === 'alias' ? identify(game.save, id) : undefined}
		{@const given = kind === 'person' && knownLevel(game.save, id) < 2 ? pencilledGiven(game.save, id) : undefined}
		<button
			class="slip"
			class:fresh={game.lastSlip === id}
			style="--tilt: {tilt(id)}deg"
			aria-expanded={open === id}
			onclick={() => (open = open === id ? undefined : id)}
		>
			{#if given}
				<span>{slipLabel(id, game.tokens, 0)}</span><span class="pencil">, {game.label(given)}?</span>
			{:else}
				<span>{game.label(id)}</span>
			{/if}
			{#if same}<span class={same.inked ? 'ink' : 'pencil'}> = {game.label(same.is)}</span>{/if}
		</button>
	{/snippet}

	{#if game.save.slips.length === 0}
		<p class="muted empty">{UI_TEXT.labels.Tray.emptyMarkAnUnderlinedWordIn}</p>
	{:else if dense && !out}
		<!-- A full tray is divided into compartments, one showing at a time. -->
		<div class="compartments">
			<div class="tabs" role="tablist" aria-label={UI_TEXT.labels.Tray.tray}>
				{#each filled as kind (kind)}
					<button role="tab" aria-selected={showing === kind} class:current={showing === kind} onclick={() => (compartment = kind)}>
						{fill(UI_TEXT.templates.trayCompartment, { kind: KIND_LABELS[kind], n: game.slipsOfKind(kind).length })}
					</button>
				{/each}
			</div>
			<div class="group" role="tabpanel">
				{#each game.slipsOfKind(showing) as id (id)}
					{@render slip(id, showing)}
				{/each}
			</div>
		</div>
	{:else}
		<div class="groups">
			{#each filled as kind (kind)}
				<div class="group">
					<h3>{KIND_LABELS[kind]}</h3>
					{#each game.slipsOfKind(kind) as id (id)}
						{@render slip(id, kind)}
					{/each}
				</div>
			{/each}
		</div>
	{/if}
</footer>

<style>
	.tray {
		position: relative;
		display: flex;
		gap: calc(var(--space) * 1.5);
		align-items: flex-start;
		border-top: 3px double var(--line);
		/* The floor of the tray: green baize under the slips. */
		background: color-mix(in oklab, var(--accent) 14%, var(--surface));
		box-shadow: inset 0 6px 10px -6px rgb(0 0 0 / 0.35);
		padding: var(--space) calc(var(--space) * 2);
		max-height: 10.5rem;
		overflow-y: auto;
		transition: max-height 0.2s ease-out;
	}

	.tray.out {
		max-height: 46vh;
	}

	.front {
		display: flex;
		flex-direction: column;
		gap: calc(var(--space) * 0.5);
		align-items: flex-start;
	}

	h2 {
		font-size: 1.05rem;
		margin: 0;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--ink-muted);
	}

	.pull {
		font-size: 0.88rem;
		padding: 0 var(--space);
		white-space: nowrap;
	}

	.empty {
		margin: 0;
		font-size: 0.95rem;
	}

	.groups {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space) calc(var(--space) * 2.5);
	}

	.compartments {
		display: flex;
		flex-direction: column;
		gap: calc(var(--space) * 0.75);
		min-width: 0;
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
	}

	.tabs button {
		font-size: 0.9rem;
		padding: 0 var(--space);
		border-radius: var(--radius-md) var(--radius-md) 0 0;
		background: none;
	}

	.tabs button.current {
		background: var(--surface-raised);
		border-color: var(--accent);
	}

	.group {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space) * 0.75);
		align-items: center;
	}

	h3 {
		font-family: var(--font-body);
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
		margin: 0;
	}

	/* A slip: a strip of paper cut by hand, typed in the clerk's own ink, lying a little askew. */
	.slip {
		font-family: var(--font-mono);
		font-size: 0.95rem;
		line-height: 1.5;
		padding: 1px calc(var(--space) * 1.1);
		background: var(--surface-raised);
		border: 0;
		border-radius: 0;
		box-shadow: 1px 2px 3px rgb(0 0 0 / 0.3);
		transform: rotate(var(--tilt, 0deg));
		clip-path: polygon(0 6%, 3% 0, 97% 3%, 100% 0, 100% 94%, 98% 100%, 2% 97%, 0 100%);
	}

	.slip:hover,
	.slip[aria-expanded='true'] {
		transform: rotate(0deg) translateY(-2px);
		background: color-mix(in oklab, var(--accent) 14%, var(--surface-raised));
	}

	/* What the clerk has only pencilled in: a guess, not yet settled. */
	.slip .pencil {
		font-family: var(--font-hand-clerk);
		font-size: 1.15em;
		line-height: 1;
		color: var(--ink-muted);
	}

	.slip .ink {
		color: var(--accent-2);
		font-weight: 700;
	}

	@media (prefers-reduced-motion: no-preference) {
		.slip {
			transition: transform 0.12s ease-out;
		}

		.slip.fresh {
			animation: arrive 1.2s ease-out;
		}
	}

	@keyframes arrive {
		from {
			background: var(--accent);
			color: var(--accent-ink);
			translate: 0 -14px;
		}
	}

	.about {
		position: fixed;
		left: calc(var(--space) * 2);
		bottom: 11.5rem;
		z-index: 5;
		width: min(26rem, 90vw);
		max-height: 50vh;
		overflow-y: auto;
		background: var(--surface-raised);
		border: 1px solid var(--accent);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 2);
		font-size: 1rem;
	}

	.about p {
		margin: 0 0 var(--space);
	}

	.same {
		display: block;
		border-left: 3px solid var(--accent-2);
		padding-left: var(--space);
		margin-bottom: var(--space);
	}

	.same span {
		display: block;
	}

	.same select {
		width: 100%;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		padding: 2px;
	}

	.small {
		font-size: 0.9rem;
	}



	.about ul {
		list-style: none;
		padding: 0;
		margin: 0 0 var(--space);
	}

	.about li button {
		border: 0;
		background: none;
		padding: 2px 0;
		text-align: left;
		text-decoration: underline;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
	}

	.row button {
		font-size: 0.92rem;
	}
</style>
