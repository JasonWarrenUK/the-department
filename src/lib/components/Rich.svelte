<script lang="ts">
	/** Text in which "**word**" marks emphasis. */
	let { text }: { text: string } = $props();
	const parts = $derived(text.split(/\*\*(.+?)\*\*/g));
</script>

{#each parts as part, index (index)}{#if index % 2 === 1}<strong>{part}</strong>{:else}{part}{/if}{/each}
