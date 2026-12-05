<script lang="ts">
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { LEDGER_CELLS, LEDGER_COUNTERSIGN, LEDGER_HOURS, LEDGER_ROWS } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { ledgerKey } from '#lib/game/logic.ts';
	import Explain from './Explain.svelte';
	import SlipBlank from './SlipBlank.svelte';

	const cell = (row: string, hour: number) => LEDGER_CELLS.find((candidate) => candidate.row === row && candidate.hour === hour);
</script>

<Explain id="explain-schedule" text={UI_TEXT.explain.schedule} />

<div class="schedule">
	<h2>{UI_TEXT.labels.Schedule.scheduleAToSectionIv}</h2>
	<p>{UI_TEXT.labels.Schedule.whereEachPartyWasAtThe}</p>

	<div class="scroller">
		<table>
			<thead>
				<tr>
					<th scope="col">{UI_TEXT.labels.Schedule.party}</th>
					{#each LEDGER_HOURS as hour (hour)}
						<th scope="col">{hour}.00</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each LEDGER_ROWS as row (row.id)}
					{@const ticked = game.save.ledgerRows.includes(row.id)}
					<tr class:ticked>
						<th scope="row">{#if ticked}<span class="tick" title={UI_TEXT.labels.Schedule.tickedByTheRegistrarThisRow}>✓</span>{/if}{row.label}</th>
						{#each LEDGER_HOURS as hour (hour)}
							{@const entry = cell(row.id, hour)}
							<td class={entry?.state}>
								{#if entry?.state === 'given' || (entry?.state === 'open' && ticked)}
									{game.label(entry.answer as string)}
								{:else if entry?.state === 'open'}
									<SlipBlank
										kind="place"
										value={game.save.ledger[ledgerKey(row.id, hour)]}
										label="{row.label} at {hour}.00"
										onchange={(id) => game.setLedger(ledgerKey(row.id, hour), id)}
									/>
								{:else}
									<span class="muted">{entry?.note}</span>
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	{#if game.save.ledgerSigned}
		<p><span class="stamp">{UI_TEXT.labels.Schedule.countersigned}</span></p>
		<p class="red-pencil">{LEDGER_COUNTERSIGN} O.P.</p>
		<p><button class="primary" onclick={() => game.go('finding')}>{UI_TEXT.labels.Schedule.backToTheFinding}</button></p>
	{:else}
		<p class="actions">
			<button class="primary" onclick={() => game.submitLedger()}>{UI_TEXT.labels.Schedule.sendScheduleAUpToThe}</button>
			<button onclick={() => game.go('help')}>{UI_TEXT.labels.Schedule.stuck}</button>
		</p>
		<p class="red-pencil" aria-live="polite">
			{#if game.save.returns.ledger}{game.save.returns.ledger} O.P.{/if}
		</p>
	{/if}
</div>

<style>
	.schedule {
		background: var(--surface-raised);
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 2.5);
	}

	.scroller {
		overflow-x: auto;
		margin-bottom: calc(var(--space) * 2);
	}

	table {
		border-collapse: collapse;
		width: 100%;
		font-size: 0.82rem;
	}

	th,
	td {
		border: 1px solid var(--line);
		padding: calc(var(--space) * 0.6);
		text-align: left;
	}

	thead th {
		font-family: var(--font-display);
		border-bottom: 3px double var(--line);
	}

	td.closed {
		background: repeating-linear-gradient(-45deg, transparent 0 6px, var(--line) 6px 7px);
		font-size: 0.72rem;
	}

	td.given,
	tr.ticked td {
		color: var(--ink-muted);
	}

	.tick {
		color: var(--danger);
		font-family: var(--font-hand-registrar);
		font-size: 1.3em;
		margin-right: 4px;
	}

	.actions {
		display: flex;
		gap: var(--space);
	}

	td :global(select.blank) {
		max-width: 8.5rem;
	}
</style>
