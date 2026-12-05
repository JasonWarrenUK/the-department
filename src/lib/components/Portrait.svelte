<script lang="ts">
	import type { Likeness } from '#lib/case/types.ts';

	interface Props {
		likeness: Likeness;
		size?: number;
	}

	let { likeness, size = 96 }: Props = $props();
	const f = $derived(likeness.features);
	const rx = $derived(f.build === 'stout' ? 24 : 19);
	const muffled = $derived(f.collar === 'muffler');
	const hairFill = $derived(
		{ dark: 'var(--ink)', grey: 'var(--ink-muted)', white: 'var(--surface-raised)', fair: 'var(--line)', red: 'var(--danger)' }[f.tone]
	);
</script>

<svg class="portrait {likeness.style}" viewBox="0 0 100 120" width={size} height={size * 1.2} role="img" aria-label={likeness.caption}>
	<rect class="ground" x="0" y="0" width="100" height="120" />
	{#if likeness.style === 'engraving'}
		{#each Array.from({ length: 14 }, (_, index) => index) as line (line)}
			<line class="hatch" x1="0" y1={line * 9} x2="100" y2={line * 9 + 14} />
		{/each}
	{/if}

	<!-- Shoulders and collar -->
	<path class="cloth" d="M{f.build === 'stout' ? 4 : 12} 120 Q{f.build === 'stout' ? 8 : 16} 88 38 84 L62 84 Q{f.build === 'stout' ? 92 : 84} 88 {f.build === 'stout' ? 96 : 88} 120 Z" />
	{#if f.collar === 'apron'}
		<path class="skin" d="M36 120 L40 92 L60 92 L64 120 Z" />
		<path class="line" d="M40 92 L34 84 M60 92 L66 84" />
	{:else if f.collar === 'clerical'}
		<rect class="skin" x="38" y="80" width="24" height="7" rx="2" />
		<rect class="dark" x="46" y="80" width="8" height="7" />
	{:else if f.collar === 'cravat'}
		<path class="skin" d="M40 82 L50 96 L60 82 L56 104 L50 98 L44 104 Z" />
	{:else if f.collar === 'high'}
		<path class="skin" d="M39 76 L39 90 L61 90 L61 76 Q50 84 39 76 Z" />
		<circle class="dark" cx="50" cy="90" r="2" />
	{:else if f.collar === 'soldier'}
		<path class="line" d="M30 88 L46 100 L44 120 M70 88 L54 100 L56 120" />
		<circle class="dark" cx="50" cy="106" r="2" />
		<circle class="dark" cx="50" cy="115" r="2" />
	{:else if f.collar === 'scarf'}
		<path class="skin" d="M34 82 Q50 94 66 82 L66 90 Q50 102 34 90 Z" />
		<path class="skin" d="M56 92 L62 114 L54 114 L52 94 Z" />
	{/if}

	<!-- Hair behind the head -->
	{#if f.hair === 'long'}
		<path class="hair" fill={hairFill} d="M{50 - rx - 3} 46 Q{50 - rx - 6} 80 {50 - rx + 2} 86 L{50 + rx - 2} 86 Q{50 + rx + 6} 80 {50 + rx + 3} 46 Z" />
	{:else if f.hair === 'curly'}
		{#each [[-20, 40], [-22, 52], [-14, 30], [0, 25], [14, 30], [22, 52], [20, 40], [-8, 26], [8, 26]] as [dx, y], index (index)}
			<circle class="hair" fill={hairFill} cx={50 + dx} cy={y} r="8" />
		{/each}
	{:else if f.hair === 'bun'}
		<circle class="hair" fill={hairFill} cx="50" cy="22" r="9" />
	{:else if f.hair === 'high'}
		<ellipse class="hair" fill={hairFill} cx="50" cy="22" rx="17" ry="16" />
	{/if}

	<!-- Head -->
	<rect class="skin" x="44" y="72" width="12" height="12" />
	<ellipse class="skin" cx="50" cy="52" {rx} ry="25" />
	<path class="line" d="M{50 - rx} 52 q-4 2 0 8 M{50 + rx} 52 q4 2 0 8" />

	<!-- Hair on the head -->
	{#if f.hair === 'short' || f.hair === 'bun' || f.hair === 'high' || f.hair === 'curly' || f.hair === 'long'}
		<path class="hair" fill={hairFill} d="M{50 - rx} 48 Q{50 - rx} 26 50 26 Q{50 + rx} 26 {50 + rx} 48 Q{50 + rx - 6} 36 50 35 Q{50 - rx + 6} 36 {50 - rx} 48 Z" />
	{:else if f.hair === 'bald'}
		<path class="hair" fill={hairFill} d="M{50 - rx} 54 q-3 -8 1 -14 l2 12 Z M{50 + rx} 54 q3 -8 -1 -14 l-2 12 Z" />
	{/if}
	{#if f.whiteLock}
		<path class="lock" d="M{50 + rx - 9} 30 Q{50 + rx - 1} 36 {50 + rx} 50 L{50 + rx - 4} 44 Q{50 + rx - 6} 36 {50 + rx - 12} 32 Z" />
	{/if}

	<!-- Face -->
	{#if !muffled}
		<path class="line" d="M50 52 l-2 9 l4 0" />
		<path class="line" d="M43 68 Q50 {f.age === 'young' ? 71 : 69} 57 68" />
	{/if}
	{#if f.hat !== 'brim'}
		<circle class="dark" cx="42" cy="50" r="1.8" />
		{#if f.mark === 'eyepatch'}
			<path class="dark" d="M53 46 L64 46 L62 55 L55 55 Z" />
			<path class="line" d="M53 46 L{50 - rx} 38 M64 46 L{50 + rx} 40" />
		{:else}
			<circle class="dark" cx="58" cy="50" r="1.8" />
		{/if}
		<path class="line" d="M38 45 l8 -1 M54 44 l8 1" />
	{/if}
	{#if f.age === 'old' && !muffled}
		<path class="line fine" d="M40 40 l20 0 M42 36 l16 0 M36 58 q2 6 5 8 M64 58 q-2 6 -5 8" />
	{/if}

	<!-- Marks -->
	{#if f.mark === 'scar'}
		<path class="mark-line" d="M60 56 l5 9 M61 60 l3 -1 M62 63 l3 -1" />
	{:else if f.mark === 'winemark'}
		<path class="mark-blot" d="M61 36 q7 -1 7 6 q-1 6 -6 4 q-5 -3 -1 -10 Z" />
	{:else if f.mark === 'chinburn'}
		<path class="mark-blot" d="M45 71 q5 -3 10 0 q1 5 -5 5 q-6 0 -5 -5 Z" />
	{:else if f.mark === 'freckles'}
		{#each [[40, 57], [43, 59], [46, 57], [54, 57], [57, 59], [60, 57], [50, 60]] as [x, y], index (index)}
			<circle class="dark" cx={x} cy={y} r="0.8" />
		{/each}
	{/if}

	<!-- Facial hair -->
	{#if f.facial === 'whiskers'}
		<path class="hair" fill={hairFill} d="M{50 - rx} 50 q-3 16 6 22 l1 -12 Z M{50 + rx} 50 q3 16 -6 22 l-1 -12 Z" />
	{:else if f.facial === 'moustache'}
		<path class="hair" fill={hairFill} d="M40 65 q5 -5 10 -2 q5 -3 10 2 q-5 2 -10 0 q-5 2 -10 0 Z" />
	{:else if f.facial === 'beard'}
		<path class="hair" fill={hairFill} d="M{50 - rx + 1} 58 Q{50 - rx} 88 50 90 Q{50 + rx} 88 {50 + rx - 1} 58 Q58 70 50 66 Q42 70 {50 - rx + 1} 58 Z" />
	{/if}

	<!-- Glasses -->
	{#if f.specs}
		<circle class="glass" cx="42" cy="50" r="6" />
		<circle class="glass" cx="58" cy="50" r="6" />
		<path class="line" d="M48 50 l4 0" />
		{#if f.specs === 'ribbon'}
			<path class="line" d="M64 52 q6 14 2 34" />
		{/if}
	{/if}

	<!-- Muffler over the lower face -->
	{#if muffled}
		<path class="cloth" d="M{50 - rx - 3} 56 Q50 50 {50 + rx + 3} 56 L{50 + rx + 5} 86 Q50 96 {50 - rx - 5} 86 Z" />
		<path class="line fine" d="M{50 - rx} 64 Q50 58 {50 + rx} 64 M{50 - rx} 74 Q50 68 {50 + rx} 74" />
	{/if}

	<!-- Hats -->
	{#if f.hat === 'cap'}
		<path class="cloth" d="M{50 - rx - 1} 38 Q50 14 {50 + rx + 1} 38 Z" />
		<path class="cloth" d="M{50 - rx - 1} 38 L{50 + rx + 9} 40 L{50 + rx + 1} 35 Z" />
	{:else if f.hat === 'bonnet'}
		<path class="skin" d="M{50 - rx - 5} 62 Q{50 - rx - 10} 14 50 16 Q{50 + rx + 10} 14 {50 + rx + 5} 62 Q{50 + rx} 30 50 30 Q{50 - rx} 30 {50 - rx - 5} 62 Z" />
		<path class="line" d="M{50 - rx - 4} 62 Q46 84 50 90 M{50 + rx + 4} 62 Q54 84 50 90" />
	{:else if f.hat === 'veil'}
		<path class="cloth" d="M{50 - rx - 4} 34 Q50 4 {50 + rx + 4} 34 Q50 28 {50 - rx - 4} 34 Z" />
		<path class="veil" d="M{50 - rx - 3} 33 L{50 + rx + 3} 33 L{50 + rx + 2} 66 Q50 72 {50 - rx - 2} 66 Z" />
	{:else if f.hat === 'topper'}
		<rect class="cloth" x={50 - rx + 3} y="2" width={rx * 2 - 6} height="30" />
		<rect class="cloth" x={50 - rx - 7} y="30" width={rx * 2 + 14} height="5" rx="2" />
	{:else if f.hat === 'bowler'}
		<path class="cloth" d="M{50 - rx} 36 Q50 6 {50 + rx} 36 Z" />
		<rect class="cloth" x={50 - rx - 6} y="34" width={rx * 2 + 12} height="4" rx="2" />
	{:else if f.hat === 'brim'}
		<path class="cloth" d="M{50 - rx + 1} 46 Q50 8 {50 + rx - 1} 46 Z" />
		<path class="cloth" d="M{50 - rx - 14} 50 Q50 38 {50 + rx + 14} 50 Q50 58 {50 - rx - 14} 50 Z" />
	{/if}
</svg>

<style>
	.portrait {
		display: block;
		border: 1px solid var(--line);
	}

	.ground {
		fill: var(--surface-raised);
	}

	.photograph .ground {
		fill: var(--line);
	}

	.hatch {
		stroke: var(--line);
		stroke-width: 1;
	}

	.skin {
		fill: var(--surface-raised);
		stroke: var(--ink);
		stroke-width: 1.2;
	}

	.cloth {
		fill: var(--ink-muted);
		stroke: var(--ink);
		stroke-width: 1.2;
	}

	.dark {
		fill: var(--ink);
	}

	.line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.2;
		stroke-linecap: round;
	}

	.fine {
		stroke-width: 0.6;
	}

	.hair {
		stroke: var(--ink);
		stroke-width: 1.2;
	}

	.lock {
		fill: var(--surface-raised);
		stroke: var(--ink);
		stroke-width: 0.8;
	}

	.glass {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.4;
	}

	.veil {
		fill: var(--ink);
		opacity: 0.22;
	}

	.mark-line {
		fill: none;
		stroke: var(--danger);
		stroke-width: 1.4;
		stroke-linecap: round;
	}

	.mark-blot {
		fill: var(--danger);
		opacity: 0.7;
	}

	.sketch .skin,
	.sketch .cloth,
	.sketch .hair,
	.sketch .line {
		stroke-dasharray: 14 1.5;
	}
</style>
