<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { resolve } from '$app/paths';
	import { SECTIONS, UI_TEXT } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import type { Gender } from '#lib/game/markup.ts';

	type Step = 'menu' | 'card' | 'confirm';
	let step = $state<Step>('menu');
	let given = $state('');
	let gender = $state<Gender>('neither');

	const saved = $derived(game.save.started);
	const progress = $derived(fill(UI_TEXT.templates.titleProgress, { n: game.save.countersigned.length, total: SECTIONS.length }));


	type Shelved = { kind: 'upright' | 'leaning'; w: number; h: number } | { kind: 'flat'; w: number; thick: number[] };
	const up = (w: number, h: number): Shelved => ({ kind: 'upright', w, h });
	const lean = (w: number, h: number): Shelved => ({ kind: 'leaning', w, h });
	const flat = (w: number, ...thick: number[]): Shelved => ({ kind: 'flat', w, thick });

	/** What stands on each of the three shelves, left to right, packed without gaps. */
	const SHELVES: { base: number; books: Shelved[] }[] = [
		{ base: 207, books: [up(18, 70), up(22, 62), up(16, 78), up(24, 58), up(20, 74), lean(16, 68), flat(66, 12, 11, 13), up(22, 66), up(18, 76), up(20, 60)] },
		{ base: 327, books: [flat(70, 13, 12, 12, 11), up(20, 72), up(24, 64), up(16, 80), up(22, 58), up(18, 70), up(20, 76), lean(18, 64), up(24, 68), up(16, 74)] },
		{ base: 447, books: [up(22, 66), up(18, 78), up(20, 60), lean(16, 70), up(24, 74), up(16, 62), up(22, 80), flat(62, 12, 13), up(20, 70), up(18, 64)] }
	];
	const LEAN = 13;

	/** Every book as a rectangle. A leaning book is turned about its near foot so that its head rests on its neighbour. */
	const books = SHELVES.flatMap(({ base, books: row }) => {
		const drawn: { x: number; y: number; w: number; h: number; turn?: string }[] = [];
		let x = 72;
		for (const book of row) {
			if (book.kind === 'flat') {
				let top = base;
				for (const thick of book.thick) {
					top -= thick;
					drawn.push({ x: x + (drawn.length % 2) * 3, y: top, w: book.w - (drawn.length % 3) * 3, h: thick });
				}
				x += book.w;
			} else if (book.kind === 'leaning') {
				const foot = x + book.h * Math.sin((LEAN * Math.PI) / 180);
				drawn.push({ x: foot, y: base - book.h, w: book.w, h: book.h, turn: `rotate(${-LEAN} ${foot} ${base})` });
				x = foot + book.w;
			} else {
				drawn.push({ x, y: base - book.h, w: book.w, h: book.h });
				x += book.w;
			}
		}
		return drawn;
	});

	function begin(event: SubmitEvent): void {
		event.preventDefault();
		if (!given.trim()) return;
		if (saved) game.burn();
		game.start(given, gender);
	}
</script>

<div class="night title-screen">
	<svg class="scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
		<defs>
			<radialGradient id="glow" cx="50%" cy="50%" r="50%">
				<stop offset="0%" class="glow-core" />
				<stop offset="35%" class="glow-mid" />
				<stop offset="100%" class="glow-edge" />
			</radialGradient>
		</defs>

		<!-- The light of the mantle -->
		<circle class="halo" cx="600" cy="170" r="430" fill="url(#glow)" />

		<!-- Gas bracket and mantle -->
		<g class="lamp">
			<path d="M600 0 V92" />
			<path d="M600 60 H664 Q690 60 690 86 V96" />
			<circle cx="600" cy="60" r="7" class="solid" />
			<path d="M574 96 H626 L618 118 H582 Z" class="solid" />
			<path class="shade" d="M548 118 H652 L676 190 H524 Z" />
			<ellipse class="mantle" cx="600" cy="152" rx="15" ry="26" />
		</g>

		<!-- Window with rain, far wall -->
		<g class="window">
			<rect x="960" y="150" width="150" height="250" />
			<path d="M1035 150 V400 M960 275 H1110" />
			<path class="rain" d="M975 170 l-9 34 M1000 160 l-12 46 M1060 176 l-10 38 M1090 164 l-11 44 M985 300 l-10 38 M1050 290 l-12 46 M1085 310 l-9 34 M1010 320 l-8 30" />
		</g>

		<!-- Shelves of files, left -->
		<g class="shelves">
			<path d="M70 210 H330 M70 330 H330 M70 450 H330" />
			{#each books as book, index (index)}
				<rect x={book.x} y={book.y} width={book.w} height={book.h} transform={book.turn} />
			{/each}
		</g>

		<!-- The desk -->
		<g class="desk">
			<rect class="top" x="0" y="560" width="1200" height="140" />
			<path class="edge" d="M0 560 H1200" />
			<!-- A stack of papers -->
			<g class="papers">
				<rect x="250" y="528" width="150" height="8" />
				<rect x="244" y="536" width="158" height="8" />
				<rect x="252" y="544" width="150" height="8" />
				<rect x="246" y="552" width="156" height="8" />
			</g>
			<!-- A writing machine -->
			<g class="machine">
				<!-- Drawn back to front: the sheet stands behind the carriage, the carriage behind the body. -->
				<rect class="sheet" x="826" y="408" width="98" height="70" />
				<path class="type" d="M838 424 h74 M838 436 h60 M838 448 h70 M838 460 h40" />
				<!-- The return lever, fixed to the left end of the carriage. -->
				<path d="M808 492 H768" />
				<rect x="806" y="470" width="138" height="44" rx="4" />
				<rect x="790" y="512" width="170" height="48" rx="6" />
			</g>
			<!-- A stamp and its pad -->
			<g class="stamp-set">
				<rect x="560" y="548" width="70" height="12" rx="2" />
				<rect x="660" y="530" width="26" height="30" rx="3" />
				<rect x="668" y="508" width="10" height="24" rx="4" />
			</g>
		</g>
	</svg>

	<main class:form={step !== 'menu'}>
		<header>
			<p class="ministry">{UI_TEXT.title.ministry}</p>
			<h1>{UI_TEXT.labels.Title.the} <span>{UI_TEXT.labels.Title.department}</span></h1>
			<p class="tagline">{UI_TEXT.title.tagline}</p>
			<p class="most-private" aria-hidden="true">{UI_TEXT.title.stamp}</p>
		</header>

		{#if step === 'menu'}
			<nav aria-label="Main menu">
				{#if saved}
					<button class="entry first" onclick={() => (game.entered = true)}>
						<span>{UI_TEXT.labels.Title.takeUpTheFileAgain}</span>
						<small>{fill(UI_TEXT.templates.titleSaved, { title: game.tokens.title, given: game.tokens.given, progress })}</small>
					</button>
					<button class="entry" onclick={() => (step = 'confirm')}><span>{UI_TEXT.labels.Title.openANewFile}</span></button>
				{:else}
					<button class="entry first" onclick={() => (step = 'card')}><span>{UI_TEXT.labels.Title.openTheFile}</span></button>
				{/if}
				<button class="entry" onclick={() => (game.dialog = 'intro')}><span>{UI_TEXT.labels.Title.howToPlay}</span></button>
				{#if saved}<a class="review" href={resolve('/review')}>{UI_TEXT.labels.Title.reviewTheWriting}</a>{/if}
			</nav>
		{:else if step === 'confirm'}
			<section class="card" aria-labelledby="confirm-title">
				<h2 id="confirm-title">{UI_TEXT.labels.Title.burnTheFileYouHave}</h2>
				<p>{fill(UI_TEXT.templates.titleDestroy, { progress })}</p>
				<div class="row">
					<button class="primary" onclick={() => (step = 'card')}>{UI_TEXT.labels.Title.burnItAndBeginAgain}</button>
					<button onclick={() => (step = 'menu')}>{UI_TEXT.labels.Title.keepIt}</button>
				</div>
			</section>
		{:else}
			<form class="card" onsubmit={begin} aria-labelledby="card-title">
				<h2 id="card-title">{UI_TEXT.labels.Title.staffCard}</h2>
				<p class="line"><span>{UI_TEXT.labels.Title.surname}</span><strong>{UI_TEXT.labels.Title.sault}</strong></p>
				<label class="line" for="given"><span>{UI_TEXT.labels.Title.givenName}</span>
					<!-- svelte-ignore a11y_autofocus -->
					<input id="given" type="text" bind:value={given} maxlength="24" autocomplete="off" required autofocus />
				</label>
				<fieldset>
					<legend>{UI_TEXT.labels.Title.theDepartmentStylesYou}</legend>
					<label><input type="radio" bind:group={gender} value="woman" /> {UI_TEXT.labels.Title.missSault}</label>
					<label><input type="radio" bind:group={gender} value="man" /> {UI_TEXT.labels.Title.mrSault}</label>
					<label><input type="radio" bind:group={gender} value="neither" /> {UI_TEXT.labels.Title.clerkSault}</label>
				</fieldset>
				<div class="row">
					<button class="primary" type="submit" disabled={!given.trim()}>{UI_TEXT.labels.Title.signForTheFile}</button>
					<button type="button" onclick={() => (step = 'menu')}>{UI_TEXT.labels.Title.back}</button>
				</div>
			</form>
		{/if}

		<footer>
			<p>{UI_TEXT.title.footerOne}</p>
		</footer>
	</main>
</div>

<style>
	.title-screen {
		position: relative;
		min-height: 100vh;
		overflow: hidden;
		background: var(--surface);
		color: var(--ink);
		display: grid;
		place-items: start center;
	}

	.scene {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.glow-core {
		stop-color: var(--accent);
		stop-opacity: 0.5;
	}

	.glow-mid {
		stop-color: var(--accent);
		stop-opacity: 0.13;
	}

	.glow-edge {
		stop-color: var(--accent);
		stop-opacity: 0;
	}

	.lamp path,
	.lamp circle {
		fill: none;
		stroke: var(--line);
		stroke-width: 5;
		stroke-linecap: round;
	}

	.lamp .solid {
		fill: var(--line);
	}

	.lamp .shade {
		fill: color-mix(in oklab, var(--accent) 16%, var(--surface));
		stroke: var(--line);
		stroke-width: 3;
	}

	.mantle {
		fill: var(--accent-ink);
		stroke: none;
		filter: drop-shadow(0 0 14px var(--accent)) drop-shadow(0 0 40px var(--accent));
		fill: color-mix(in oklab, var(--accent) 45%, var(--ink));
	}

	.window rect {
		fill: color-mix(in oklab, var(--info) 14%, var(--surface));
		stroke: var(--line);
		stroke-width: 6;
	}

	.window path {
		fill: none;
		stroke: var(--line);
		stroke-width: 4;
	}

	.window .rain {
		stroke: color-mix(in oklab, var(--info) 55%, transparent);
		stroke-width: 1.5;
	}

	.shelves path {
		stroke: var(--line);
		stroke-width: 6;
	}

	.shelves rect {
		fill: var(--surface-raised);
		stroke: var(--line);
		stroke-width: 1.5;
	}

	.desk .top {
		fill: color-mix(in oklab, var(--ink) 6%, var(--surface));
	}

	.desk .edge {
		stroke: var(--line);
		stroke-width: 4;
	}

	.papers rect,
	.machine .sheet {
		fill: color-mix(in oklab, var(--ink) 70%, var(--surface));
		stroke: var(--surface);
		stroke-width: 1;
	}

	.machine rect:not(.sheet),
	.stamp-set rect {
		fill: var(--surface-raised);
		stroke: var(--line);
		stroke-width: 3;
	}

	.machine path {
		stroke: var(--line);
		stroke-width: 5;
		stroke-linecap: round;
	}

	.machine .type {
		stroke: var(--surface);
		stroke-width: 2;
	}

	@media (prefers-reduced-motion: no-preference) {
		.halo,
		.mantle {
			animation: gas 5.5s infinite steps(1, end);
		}

		.rain {
			animation: fall 0.9s linear infinite;
		}
	}

	/* A gas flame does not pulse. It holds, and now and then it ducks. */
	@keyframes gas {
		0%,
		100% {
			opacity: 1;
		}
		41% {
			opacity: 0.9;
		}
		43% {
			opacity: 1;
		}
		77% {
			opacity: 0.82;
		}
		78% {
			opacity: 0.96;
		}
		80% {
			opacity: 1;
		}
	}

	@keyframes fall {
		to {
			transform: translate(-6px, 22px);
			opacity: 0.2;
		}
	}

	main {
		position: relative;
		z-index: 1;
		width: min(40rem, 92vw);
		min-height: 100vh;
		/* The heading begins just under the lamp, whatever the menu holds. */
		padding: 31vh 0 12vh;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: calc(var(--space) * 4);
	}

	header {
		position: relative;
	}

	/* With a form showing, the heading draws in so the whole card fits on the screen. */
	main.form {
		padding-top: 29vh;
		gap: calc(var(--space) * 2);
	}

	main.form h1 span {
		font-size: clamp(2.4rem, 6vw, 4rem);
	}

	main.form .tagline,
	main.form .most-private,
	main.form footer {
		display: none;
	}

	.ministry {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--ink-muted);
		margin: 0 0 var(--space);
	}

	h1 {
		font-family: var(--font-display);
		font-weight: 400;
		font-size: clamp(1.4rem, 3vw, 2rem);
		letter-spacing: 0.5em;
		text-transform: uppercase;
		margin: 0;
		color: var(--ink-muted);
		line-height: 1.1;
	}

	h1 span {
		display: block;
		font-size: clamp(3.2rem, 9vw, 6.4rem);
		letter-spacing: 0.08em;
		color: var(--ink);
		text-shadow: 0 0 34px color-mix(in oklab, var(--accent) 55%, transparent);
		border-top: 3px double var(--line);
		border-bottom: 3px double var(--line);
		padding: 0.05em 0;
		margin-top: 0.15em;
	}

	.tagline {
		font-family: var(--font-display);
		font-style: italic;
		font-size: 1.2rem;
		margin: calc(var(--space) * 2) 0 0;
	}

	.most-private {
		position: absolute;
		right: -1.5rem;
		top: 2.2rem;
		margin: 0;
		font-family: var(--font-display);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		font-size: 0.95rem;
		color: var(--danger);
		border: 3px solid var(--danger);
		padding: 0 var(--space);
		transform: rotate(9deg);
		opacity: 0.85;
	}

	nav {
		display: flex;
		flex-direction: column;
		gap: var(--space);
		width: min(24rem, 100%);
	}

	.entry {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		background: color-mix(in oklab, var(--surface-raised) 82%, transparent);
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
		padding: calc(var(--space) * 1.5) calc(var(--space) * 2);
		font-family: var(--font-display);
		font-size: 1.35rem;
		letter-spacing: 0.06em;
		backdrop-filter: blur(2px);
	}

	.entry small {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		color: var(--ink-muted);
	}

	.entry.first {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-ink);
	}

	.entry.first small {
		color: var(--accent-ink);
	}

	.entry:hover:not(.first),
	.entry:focus-visible:not(.first) {
		border-color: var(--accent);
		color: var(--accent);
	}

	.review {
		font-size: 0.85rem;
		color: var(--ink-muted);
	}

	.card {
		width: min(26rem, 100%);
		text-align: left;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		padding: calc(var(--space) * 3);
		font-family: var(--font-mono);
		font-size: 0.92rem;
		display: flex;
		flex-direction: column;
		gap: calc(var(--space) * 1.5);
	}

	.card h2 {
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 1rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		border-bottom: 3px double var(--line);
		padding-bottom: var(--space);
		margin: 0;
	}

	.card p {
		margin: 0;
	}

	.line {
		display: grid;
		grid-template-columns: 7.5rem 1fr;
		align-items: center;
		gap: var(--space);
	}

	.line input {
		min-width: 0;
	}

	fieldset {
		border: 1px solid var(--line);
		padding: var(--space) calc(var(--space) * 1.5);
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: calc(var(--space) * 0.5);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space);
	}

	footer {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 3vh;
		font-size: 0.8rem;
		color: var(--ink-muted);
	}

	footer p {
		margin: 0;
	}
</style>
