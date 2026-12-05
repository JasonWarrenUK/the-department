<script lang="ts">
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { MONTHS } from '#lib/case/calendar.ts';
	import type { RepublicanDate } from '#lib/case/types.ts';

	interface Props {
		value: RepublicanDate | undefined;
		label: string;
		onchange: (date: RepublicanDate | undefined) => void;
	}

	let { value, label, onchange }: Props = $props();
	let day = $state(0);
	let month = $state(0);

	$effect(() => {
		day = value?.day ?? 0;
		month = value?.month ?? 0;
	});

	function update(): void {
		onchange(day > 0 && month > 0 ? { day, month } : undefined);
	}
</script>

<span class="date">
	<select class="blank" class:empty={!day} aria-label="{label}: day" bind:value={day} onchange={update}>
		<option value={0}>{UI_TEXT.labels.DateBlank.day}</option>
		{#each Array.from({ length: 30 }, (_, index) => index + 1) as number (number)}
			<option value={number}>{number}</option>
		{/each}
	</select>
	<select class="blank" class:empty={!month} aria-label="{label}: month" bind:value={month} onchange={update}>
		<option value={0}>{UI_TEXT.labels.DateBlank.month}</option>
		{#each MONTHS as name, index (name)}
			<option value={index + 1}>{name}</option>
		{/each}
	</select>
</span>

<style>
	.date {
		white-space: nowrap;
	}
</style>
