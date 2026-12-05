<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DAYS, MONTHS, OLD_STRIP_DAYS, REPUBLICAN_DAYS, TAPE_FIRST, TAPE_LAST, WEEKDAYS, churchDay, fixedFeast, oldDay, republicanDay } from '#lib/case/calendar.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { ALMANAC_PARTS, KALENDAR_PARTS, LOOP_CELLS, fullReading, inkedAlmanac, kalendarHeld, partOf, ruleReading, sameEntry, type AlmanacEntry, type AlmanacPart, type Strip } from '#lib/game/logic.ts';

	const CELL = 86;
	const republican = Array.from({ length: REPUBLICAN_DAYS }, (_, index) => republicanDay(index));
	const old = Array.from({ length: OLD_STRIP_DAYS }, (_, index) => oldDay(index));
	const loop = Array.from({ length: LOOP_CELLS }, (_, index) => index);

	interface StripFace {
		id: Strip;
		name: string;
		cells: { text: string; rest?: boolean; first?: boolean }[];
	}

	const strips: StripFace[] = [
		{ id: 'dayName', name: UI_TEXT.terms.strips.dayName, cells: loop.map((index) => ({ text: DAYS[index % 10], rest: index % 10 === 9 })) },
		{ id: 'republican', name: UI_TEXT.terms.strips.republican, cells: republican.map((day) => ({ text: day.label, first: day.date?.day === 1 })) },
		{ id: 'old', name: UI_TEXT.terms.strips.old, cells: old.map((day) => ({ text: `${day.day} ${day.month}`, first: day.day === 1 })) },
		{ id: 'weekday', name: UI_TEXT.terms.strips.weekday, cells: loop.map((index) => ({ text: WEEKDAYS[index % 7], rest: index % 7 === 6 })) }
	];

	const rule = $derived(game.save.rule);
	const view = $derived(rule.republican);
	const reading = $derived(ruleReading(rule));
	const inked = $derived(inkedAlmanac(game.save));
	/** The Kalendar: a tape of the Church's year, to hand once the document it comes with has been read. */
	const held = $derived(kalendarHeld(game.save));
	const whole = $derived(fullReading(game.save));
	const tape = Array.from({ length: TAPE_LAST - TAPE_FIRST + 1 }, (_, index) => churchDay(TAPE_FIRST + index)!);
	const feasts = old.map((_, index) => fixedFeast(index));
	const churchNow = $derived(whole.church === undefined ? undefined : churchDay(whole.church));
	/** Beside an inked date, the Church's day is still the clerk's own pencil. */
	const entry = (index: number): AlmanacEntry | undefined => (inked[index] ? { ...inked[index], church: game.save.almanac[index]?.church } : game.save.almanac[index]);

	/** Which parts of the reading the pencil is to write down. */
	const chosen = $state<Record<AlmanacPart, boolean>>({ dayName: true, old: true, weekday: true, church: true });
	const offered = $derived(held ? KALENDAR_PARTS : ALMANAC_PARTS);
	const parts = $derived(offered.filter((part) => chosen[part]));
	const partLabel = (part: AlmanacPart): string => (part === 'church' ? UI_TEXT.labels.Kalendar.churchDays : UI_TEXT.terms.strips[part]);

	type Grip = Strip | 'all' | 'kalendar';
	/** The tape runs the other way to a strip's count: carrying it on a day puts Easter Day a day earlier. */
	const move = (grip: Grip, days: number): void => (grip === 'kalendar' ? game.slideKalendar(-days) : game.slide(grip, days));
	let drag = $state<{ grip: Grip; x: number; moved: number }>();

	function grab(event: PointerEvent, grip: Grip): void {
		drag = { grip, x: event.clientX, moved: 0 };
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function pull(event: PointerEvent): void {
		if (!drag) return;
		const cells = Math.round((drag.x - event.clientX) / CELL);
		if (cells !== drag.moved) {
			move(drag.grip, cells - drag.moved);
			drag.moved = cells;
		}
	}

	function keys(event: KeyboardEvent, grip: Grip): void {
		const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -10, PageDown: 10 }[event.key];
		if (!step) return;
		event.preventDefault();
		move(grip, step);
	}

	const oldDate = (index: number, length?: number): string => `${old[index].day} ${old[index].month.slice(0, length)}`;
	/** What a square has room for: the old date if it is known, or else the day of one week or the other. */
	const short = (written: AlmanacEntry): string =>
		written.old !== undefined
			? oldDate(written.old, 3)
			: written.weekday !== undefined
				? WEEKDAYS[written.weekday].slice(0, 3)
				: written.dayName !== undefined
					? DAYS[written.dayName].slice(0, 4)
					: written.church !== undefined
						? (churchDay(written.church)?.cell ?? '')
						: '';
	const full = (written: AlmanacEntry): string =>
		[
			written.dayName !== undefined ? DAYS[written.dayName] : '',
			written.weekday !== undefined ? WEEKDAYS[written.weekday] : '',
			written.old !== undefined ? oldDate(written.old) : '',
			written.church !== undefined ? (churchDay(written.church)?.full ?? '') : ''
		]
			.filter(Boolean)
			.join(', ');
</script>

<h3>{UI_TEXT.labels.Concordance.theRule}</h3>
<p class="how">{UI_TEXT.labels.Concordance.howTheRule}</p>

<div class="rule" style="--cell: {CELL}px">
	<div class="hairline" aria-hidden="true"></div>
	{#each strips as strip (strip.id)}
		<div
			class="strip {strip.id}"
			role="slider"
			tabindex="0"
			aria-label={fill(UI_TEXT.templates.ruleStripAria, { strip: strip.name })}
			aria-valuenow={rule[strip.id]}
			aria-valuetext={strip.cells[rule[strip.id]].text}
			onpointerdown={(event) => grab(event, strip.id)}
			onpointermove={pull}
			onpointerup={() => (drag = undefined)}
			onkeydown={(event) => keys(event, strip.id)}
		>
			<div class="run" style="transform: translateX({-(rule[strip.id] + 0.5) * CELL}px)">
				{#each strip.cells as cell, index (index)}
					<div class="cell" class:rest={cell.rest} class:first={cell.first}>{cell.text}</div>
				{/each}
			</div>
		</div>
	{/each}
	<div
		class="grip"
		role="slider"
		tabindex="0"
		aria-label="Grip. Drag or use the arrow keys to carry all four strips along together, as set."
		aria-valuenow={view}
		aria-valuetext="{republican[view].label}, {full(reading)}"
		onpointerdown={(event) => grab(event, 'all')}
		onpointermove={pull}
		onpointerup={() => (drag = undefined)}
		onkeydown={(event) => keys(event, 'all')}
	>
		⟵ {UI_TEXT.labels.Concordance.carryAllFour} ⟶
	</div>
</div>

<div class="controls">
	{#each strips as strip (strip.id)}
		<span class="group">
			{strip.name}
			<button onclick={() => game.slide(strip.id, -1)} aria-label={fill(UI_TEXT.templates.ruleStripBack, { strip: strip.name })}>◀</button>
			<button onclick={() => game.slide(strip.id, 1)} aria-label={fill(UI_TEXT.templates.ruleStripOn, { strip: strip.name })}>▶</button>
		</span>
	{/each}
	<span class="group">
		{UI_TEXT.labels.Concordance.allFour}
		<button onclick={() => game.slide('all', -1)} aria-label="Carry all four strips one day back">◀</button>
		<button onclick={() => game.slide('all', 1)} aria-label="Carry all four strips one day on">▶</button>
		<select aria-label="Carry all four strips to a month" value={Math.min(11, Math.floor(view / 30))} onchange={(event) => game.slide('all', Number(event.currentTarget.value) * 30 - view)}>
			{#each MONTHS as name, index (name)}
				<option value={index}>{name}</option>
			{/each}
		</select>
	</span>
</div>

{#if held}
	<h3>{UI_TEXT.labels.Kalendar.theKalendar}</h3>
	<p class="how">{UI_TEXT.labels.Kalendar.howTheKalendar}</p>

	<div class="rule kalendar" style="--cell: {CELL}px">
		<div class="hairline" aria-hidden="true"></div>
		<div
			class="strip tape"
			role="slider"
			tabindex="0"
			aria-label={UI_TEXT.templates.kalendarTapeAria}
			aria-valuenow={game.save.kalendar}
			aria-valuetext={fill(UI_TEXT.templates.kalendarEaster, { date: oldDate(game.save.kalendar) })}
			onpointerdown={(event) => grab(event, 'kalendar')}
			onpointermove={pull}
			onpointerup={() => (drag = undefined)}
			onkeydown={(event) => keys(event, 'kalendar')}
		>
			<div class="run" style="transform: translateX({-(rule.old - game.save.kalendar - TAPE_FIRST + 0.5) * CELL}px)">
				{#each tape as day, index (index)}
					<div class="cell" class:first={day.sunday}>{day.cell}</div>
				{/each}
			</div>
		</div>
		<div class="strip fixed" aria-hidden="true">
			<div class="run" style="transform: translateX({-(rule.old + 0.5) * CELL}px)">
				{#each old as day, index (index)}
					<div class="cell" class:first={day.day === 1}>
						{day.day} {day.month}
						{#if feasts[index]}<span class="feast">{feasts[index]}</span>{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>

	<div class="controls">
		<span class="group">
			{UI_TEXT.labels.Kalendar.tape}
			<button onclick={() => move('kalendar', -1)} aria-label={UI_TEXT.templates.kalendarTapeBack}>◀</button>
			<button onclick={() => move('kalendar', 1)} aria-label={UI_TEXT.templates.kalendarTapeOn}>▶</button>
		</span>
	</div>
	<p class="reading" aria-live="polite">
		{fill(UI_TEXT.templates.kalendarEaster, { date: oldDate(game.save.kalendar) })}
		{fill(UI_TEXT.templates.kalendarReading, { date: oldDate(rule.old), day: churchNow?.full ?? UI_TEXT.labels.Kalendar.offTheTape })}
		{#if feasts[rule.old]}{fill(UI_TEXT.templates.kalendarFeast, { feast: feasts[rule.old] ?? '' })}{/if}
	</p>
{/if}

<h3>{UI_TEXT.labels.Concordance.theAlmanac}</h3>
<p class="how">{UI_TEXT.labels.Concordance.howTheAlmanac}</p>

<p class="reading" aria-live="polite">
	{UI_TEXT.templates.ruleReading} <strong>{republican[view].label}, {DAYS[reading.dayName]}</strong> {UI_TEXT.labels.Concordance.standsOver} <strong>{WEEKDAYS[reading.weekday]} {old[reading.old].day} {old[reading.old].month}</strong>.
	{#if view in inked}
		<em>{sameEntry(inked[view], reading) ? UI_TEXT.templates.ruleAgrees : fill(UI_TEXT.templates.ruleDisagrees, { entry: full(inked[view]) })}</em>
		{#if held && whole.church !== undefined}
			{#if game.save.almanac[view]?.church === whole.church}
				<em>{UI_TEXT.labels.Concordance.pencilled}</em> <button onclick={() => game.rubOut(view)}>{UI_TEXT.labels.Concordance.rubOut}</button>
			{:else}
				<button onclick={() => game.pencil(['church'])}>{UI_TEXT.labels.Kalendar.pencilTheChurchDay}</button>
			{/if}
		{/if}
	{:else if parts.length > 0 && sameEntry(game.save.almanac[view], partOf(whole, parts))}
		<em>{UI_TEXT.labels.Concordance.pencilled}</em> <button onclick={() => game.rubOut(view)}>{UI_TEXT.labels.Concordance.rubOut}</button>
	{:else}
		<button class="primary" disabled={parts.length === 0} onclick={() => game.pencil(parts)}>{UI_TEXT.labels.Concordance.pencilThisIntoTheAlmanac}</button>
		{#if game.save.almanac[view] !== undefined}<span class="muted">{fill(UI_TEXT.templates.ruleOverEarlier, { entry: full(game.save.almanac[view]) })}</span> <button onclick={() => game.rubOut(view)}>{UI_TEXT.labels.Concordance.rubOut}</button>{/if}
	{/if}
</p>
{#if !(view in inked)}
	<!-- The clerk may be sure of the day of the week and not of the date: only what is chosen here is pencilled. -->
	<p class="parts">
		{UI_TEXT.labels.Concordance.pencilOnly}
		{#each offered as part (part)}
			<label><input type="checkbox" checked={chosen[part]} onchange={() => (chosen[part] = !chosen[part])} /> {partLabel(part)}</label>
		{/each}
		{#if parts.length === 0}<span class="muted">{UI_TEXT.labels.Concordance.pencilNothing}</span>{/if}
	</p>
{/if}

<div class="almanac" aria-label="Almanac of the Republican year">
	{#each MONTHS as name, month (name)}
		<div class="month">
			<span class="name">{name}</span>
			{#each Array.from({ length: 30 }, (_, day) => month * 30 + day) as index (index)}
				{@const filled = entry(index)}
				<button
					class="square"
					class:ink={index in inked}
					class:pencil={!(index in inked) && filled !== undefined}
					class:church={index in inked && filled?.church !== undefined}
					class:here={index === view}
					class:idle={index % 10 === 9}
					title="{republican[index].label}{filled !== undefined ? `: ${full(filled)}${index in inked ? UI_TEXT.templates.almanacInk : UI_TEXT.templates.almanacPencil}` : ''}"
					onclick={() => game.turnRuleTo(index)}
				>
					<span class="number">{(index % 30) + 1}</span>
					{#if filled !== undefined}<span class="entry">{short(filled)}</span>{/if}
				</button>
			{/each}
		</div>
	{/each}
	<div class="month">
		<span class="name">{UI_TEXT.labels.Concordance.founders}</span>
		{#each [360, 361, 362, 363, 364] as index (index)}
			{@const filled = entry(index)}
			<button class="square" class:pencil={filled !== undefined} class:here={index === view} title={republican[index].label} onclick={() => game.turnRuleTo(index)}>
				<span class="number">{index - 359}</span>
				{#if filled !== undefined}<span class="entry">{short(filled)}</span>{/if}
			</button>
		{/each}
	</div>
</div>

<style>
	.kalendar {
		margin-top: var(--space);
	}

	.strip.fixed {
		cursor: default;
	}

	.feast {
		display: block;
		font-size: 0.68rem;
		color: var(--accent-2);
		white-space: normal;
		line-height: 1.1;
	}

	.tape .cell {
		font-size: 0.72rem;
		white-space: normal;
		line-height: 1.1;
	}

	.square.church {
		outline: 1px dashed var(--ink-muted);
		outline-offset: -3px;
	}

	.how {
		font-size: 0.86rem;
		color: var(--ink-muted);
	}

	h3 {
		font-size: 1.05rem;
		margin: calc(var(--space) * 2) 0 0;
	}

	.parts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space) calc(var(--space) * 2);
		align-items: center;
		font-size: 0.86rem;
	}

	.rule {
		position: relative;
		border: 2px solid var(--ink-muted);
		border-radius: var(--radius-lg);
		background: var(--surface);
		padding: var(--space) 0;
		overflow: hidden;
		box-shadow: var(--shadow);
	}

	.hairline {
		position: absolute;
		top: 0;
		bottom: 0;
		left: calc(50% - var(--cell) / 2);
		width: var(--cell);
		border-left: 2px solid var(--danger);
		border-right: 2px solid var(--danger);
		background: color-mix(in oklab, var(--danger) 10%, transparent);
		pointer-events: none;
		z-index: 2;
	}

	.strip {
		overflow: hidden;
		cursor: grab;
		touch-action: none;
		user-select: none;
		border-bottom: 1px solid var(--ink-muted);
		background: var(--surface-raised);
	}

	.strip:active,
	.grip:active {
		cursor: grabbing;
	}

	.strip.old,
	.strip.weekday {
		background: color-mix(in oklab, var(--accent-2) 12%, var(--surface-raised));
	}

	.strip.republican {
		border-bottom-width: 3px;
	}

	.run {
		display: flex;
		width: max-content;
		/* Start at the middle of the rule, so that what is being read sits under the hairline. */
		margin-left: 50%;
	}

	@media (prefers-reduced-motion: no-preference) {
		.run {
			transition: transform 0.12s ease-out;
		}
	}

	.cell {
		flex: none;
		width: var(--cell);
		text-align: center;
		padding: calc(var(--space) * 0.6) 0;
		border-left: 1px solid var(--line);
		font-size: 0.8rem;
		white-space: nowrap;
	}

	.republican .cell,
	.old .cell {
		font-family: var(--font-display);
		font-size: 0.9rem;
	}

	.cell.first {
		border-left: 3px double var(--ink-muted);
	}

	.cell.rest {
		color: var(--danger);
	}

	.grip {
		text-align: center;
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--accent-ink);
		background: repeating-linear-gradient(90deg, var(--ink-muted) 0 3px, var(--ink) 3px 6px);
		padding: 3px 0;
		margin-top: var(--space);
		cursor: grab;
		touch-action: none;
		user-select: none;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space) calc(var(--space) * 2.5);
		margin: var(--space) 0;
		font-size: 0.78rem;
	}

	.group {
		display: flex;
		gap: calc(var(--space) * 0.5);
		align-items: center;
	}

	.controls button,
	.controls select {
		font-size: 0.78rem;
		padding: 0 var(--space);
		background: var(--surface-raised);
		border: 1px solid var(--line);
	}

	.reading {
		border-left: 3px solid var(--danger);
		padding-left: var(--space);
		font-size: 0.92rem;
	}

	.reading button {
		font-size: 0.8rem;
		padding: 0 var(--space);
		margin-left: var(--space);
	}

	.almanac {
		overflow-x: auto;
		margin-bottom: calc(var(--space) * 2);
	}

	.month {
		display: flex;
		align-items: stretch;
		width: max-content;
	}

	.name {
		width: 5.2rem;
		font-family: var(--font-display);
		font-size: 0.8rem;
		align-self: center;
	}

	.square {
		width: 29px;
		height: 30px;
		padding: 1px 0 0;
		border: 1px solid var(--line);
		border-radius: 0;
		margin: 0 -1px -1px 0;
		background: var(--surface-raised);
		display: flex;
		flex-direction: column;
		align-items: center;
		line-height: 1.05;
	}

	.square.idle {
		border-right: 2px solid var(--ink-muted);
	}

	.number {
		font-size: 0.56rem;
		color: var(--ink-muted);
	}

	.entry {
		font-size: 0.56rem;
		text-align: center;
	}

	.square.pencil .entry {
		font-family: var(--font-hand-clerk);
		font-size: 0.72rem;
		color: var(--ink-muted);
	}

	.square.ink {
		background: color-mix(in oklab, var(--accent-2) 16%, var(--surface-raised));
	}

	.square.ink .entry {
		color: var(--accent-2);
		font-weight: 600;
	}

	.square.here {
		outline: 2px solid var(--danger);
		outline-offset: -2px;
		z-index: 1;
	}
</style>
