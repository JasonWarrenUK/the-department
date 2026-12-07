<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENT_BY_ID, KIND_LABELS, SIDE_RETURN } from '#lib/case/content/index.ts';
	import type { SlipKind } from '#lib/case/types.ts';
	import { LINKABLE_KINDS, inkedIdentities } from '#lib/game/logic.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import Explain from './Explain.svelte';

	let draft = $state('');
	const aliases = $derived(game.slipsOfKind('alias'));
	const inked = $derived(inkedIdentities(game.save));
	const candidates = $derived(LINKABLE_KINDS.map((kind) => ({ kind: kind as SlipKind, slips: game.slipsOfKind(kind) })).filter((group) => group.slips.length > 0));

	function add(event: SubmitEvent): void {
		event.preventDefault();
		game.note(draft);
		draft = '';
	}
</script>

<Explain id="explain-notebook" text={UI_TEXT.explain.notebook} />

<section>
	<h2>{UI_TEXT.labels.Notebook.whoIsWho}</h2>
	{#if aliases.length === 0}
		<p class="muted">{UI_TEXT.labels.Notebook.noCoverNamesOrDescriptionsIn}</p>
	{/if}
	{#each aliases as id (id)}
		<div class="gloss">
			<span>{game.label(id)}</span>
			{#if id in inked}
				<strong class="settled">= {game.label(inked[id])} <small>{UI_TEXT.labels.Notebook.settledByTheRegistrar}</small></strong>
			{:else}
				<select aria-label="{game.label(id)} is the same as" value={game.save.links[id] ?? ''} onchange={(event) => game.link(id, event.currentTarget.value || undefined)}>
					<option value="">{UI_TEXT.labels.Notebook.theSameAsNobodyYet}</option>
					{#each candidates as group (group.kind)}
						<optgroup label={KIND_LABELS[group.kind]}>
							{#each group.slips.filter((other) => other !== id) as other (other)}<option value={other}>{game.label(other)}</option>{/each}
						</optgroup>
					{/each}
				</select>
				<input type="text" aria-label="A note on {game.label(id)}" value={game.save.lexicon[id] ?? ''} placeholder={UI_TEXT.labels.Notebook.orANoteOfYourOwn} oninput={(event) => game.gloss(id, event.currentTarget.value)} />
			{/if}
		</div>
	{/each}
	{#if aliases.length > 0}
		<p class="actions">
			<button onclick={() => game.submitIdentities()}>{UI_TEXT.labels.Notebook.sendUpForReconciliation}</button>
		</p>
		<p class="red-pencil" aria-live="polite">
			{#if game.save.returns[SIDE_RETURN]}{game.save.returns[SIDE_RETURN]} O.P.{/if}
		</p>
	{/if}
</section>

<section>
	<h2>{UI_TEXT.labels.Notebook.notes}</h2>
	<form onsubmit={add}>
		<textarea id="note-draft" rows="2" bind:value={draft} aria-label={UI_TEXT.labels.Notebook.orANoteOfYourOwn} placeholder={UI_TEXT.labels.Notebook.orANoteOfYourOwn}></textarea>
		<button type="submit" disabled={!draft.trim()}>{UI_TEXT.labels.Notebook.writeItDown}</button>
	</form>
	<ul class="notes">
		{#each game.save.notes as note (note.id)}
			<li>
				<blockquote>{note.text}</blockquote>
				<div class="row">
					{#if note.documentId}
						<button onclick={() => game.read(note.documentId as string)}>{fill(UI_TEXT.templates.noteFrom, { title: DOCUMENT_BY_ID[note.documentId].title })}</button>
					{:else}
						<span class="muted">{UI_TEXT.labels.Notebook.yourOwnNote}</span>
					{/if}
					<button onclick={() => game.dropNote(note.id)}>{UI_TEXT.labels.Notebook.strikeOut}</button>
				</div>
			</li>
		{/each}
	</ul>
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

	.actions {
		margin-top: calc(var(--space) * 2);
	}
	form {
		display: flex;
		flex-direction: column;
		gap: var(--space);
		margin-bottom: calc(var(--space) * 2);
	}

	.notes {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.notes li {
		border-top: 1px solid var(--line);
		padding: var(--space) 0;
	}

	blockquote {
		margin: 0 0 var(--space);
		font-family: var(--font-hand-clerk);
		font-size: 1.2em;
		line-height: 1.3;
		color: var(--accent-2);
	}

	.row {
		display: flex;
		justify-content: space-between;
		gap: var(--space);
	}

	.row button {
		font-size: 0.8rem;
		padding: 0 var(--space);
	}

	.gloss {
		display: grid;
		grid-template-columns: 9rem 1fr 1fr;
		gap: var(--space);
		align-items: center;
		margin-bottom: var(--space);
		font-size: 0.88rem;
	}

	.gloss select,
	.gloss input {
		min-width: 0;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		padding: 2px;
	}

	.settled {
		grid-column: 2 / -1;
		color: var(--accent-2);
	}

	.settled small {
		font-weight: 400;
		color: var(--ink-muted);
	}
</style>
