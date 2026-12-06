<script lang="ts">
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import type { SlipKind } from '#lib/case/types.ts';
	import { slipSort, type SlipSort } from '#lib/game/logic.ts';

	interface Props {
		kind: SlipKind;
		value: string | undefined;
		label: string;
		onchange: (slipId: string | undefined) => void;
		/** What the empty gap says, where the usual prompt for its kind does not suit. */
		prompt?: string;
	}

	let { kind, value, label, onchange, prompt }: Props = $props();
	const options = $derived(game.slipsOfKind(kind));
	/** A long list is broken up by the sort of slip, so that forty candidates are not read in one run. */
	const groups = $derived(
		(Object.keys(UI_TEXT.terms.slipSorts) as SlipSort[])
			.map((sort) => ({ sort, slips: options.filter((slipId) => slipSort(slipId, game.label(slipId)) === sort) }))
			.filter((group) => group.slips.length > 0)
	);
	const ASK: Record<SlipKind, string> = UI_TEXT.terms.gapPrompts;
	const NONE: Record<SlipKind, string> = UI_TEXT.terms.emptyGap;
</script>

<select
	class="blank"
	class:empty={!value}
	aria-label={label}
	value={value ?? ''}
	onchange={(event) => onchange(event.currentTarget.value || undefined)}
>
	<option value="">{prompt ?? ASK[kind]}</option>
	{#if groups.length > 1}
		{#each groups as group (group.sort)}
			<optgroup label={UI_TEXT.terms.slipSorts[group.sort]}>
				{#each group.slips as slipId (slipId)}
					<option value={slipId}>{game.label(slipId)}</option>
				{/each}
			</optgroup>
		{/each}
	{:else}
		{#each options as slipId (slipId)}
			<option value={slipId}>{game.label(slipId)}</option>
		{:else}
			<option value="" disabled>{NONE[kind]}</option>
		{/each}
	{/if}
</select>
