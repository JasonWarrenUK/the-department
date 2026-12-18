<script lang="ts">
	import { fill } from '#lib/game/markup.ts';
	import { UI_TEXT } from '#lib/case/content/index.ts';
	import { DOCUMENT_BY_ID, FACE_FLAWS, LIKENESS_BY_ID, SLIP_BY_ID } from '#lib/case/content/index.ts';
	import { game } from '#lib/game/game.svelte.ts';
	import { isMarked, isPinned } from '#lib/game/logic.ts';
	import { ANNOTATORS } from '#lib/case/content/annotators.ts';
	import { applyFlaws, footnoteMark, footNotes, parseBody, parseSegments, type Line, type Segment } from '#lib/game/markup.ts';
	import Portrait from './Portrait.svelte';

	interface Props {
		documentId: string;
		/** Mark passages the clerk has noted. Only one sheet at a time should do this. */
		highlight?: boolean;
		/** Show the sheet alone, as an object: nothing on it can be marked and nothing beside it is shown. */
		inert?: boolean;
		/** This is the document pinned for comparing, which has its own plain lettering setting. */
		pinned?: boolean;
	}

	let { documentId, highlight = false, inert = false, pinned = false }: Props = $props();

	const document = $derived(DOCUMENT_BY_ID[documentId]);
	const plain = $derived(pinned ? !!game.save.settings.plainPinned : game.save.settings.plain);
	const blocks = $derived(parseBody(document.body, game.tokens));
	// What the paper is made of, one observation to a line, so two papers can be compared line by line.
	const particulars = $derived(document.particulars.split(/(?<=\.)\s+/).map((sentence) => parseSegments(sentence, game.tokens)));
	const flaws = $derived(FACE_FLAWS[document.face]);
	let sheet = $state<HTMLElement>();

	/** How an addition is drawn: by who added it, never by its mark. */
	const drawn = (by: number | undefined): string => {
		const annotator = by === undefined ? undefined : ANNOTATORS[document.annotators?.[by - 1] ?? ''];
		if (!annotator) return '';
		// What was added in type has no hand.
		if (annotator.instrument === 'press') return `by-${annotator.colour} set-in-type`;
		return `by-${annotator.colour} lettering-${annotator.lettering}${annotator.backhand ? ' backhand' : ''}`;
	};
	/** The peculiarities a line is drawn with: the sheet's own where the author wrote it, a fount's where it was added in type (its own fount, or the sheet's), and none in a hand. */
	const flawsOf = (by: number | undefined): Record<string, string> | undefined => {
		if (by === undefined) return flaws;
		const annotator = ANNOTATORS[document.annotators?.[by - 1] ?? ''];
		return annotator?.instrument === 'press' ? FACE_FLAWS[annotator.fount ?? document.face] : undefined;
	};

	/**
	 * Annotations in another hand that ran out of room where they stand, by where that is. The typist left no
	 * room for what was added later, so each is declared as a note at the foot, in the annotator's own hand.
	 */
	let spilled = $state<string[]>([]);
	/** Every note the annotators have at the foot, numbered in reading order. The annotator counts asterisks, as anyone writing by hand does. */
	const notes = $derived(footNotes(blocks, plain ? [] : spilled));
	const asterisks = (wanted: { key?: string; mark?: string }): string =>
		'*'.repeat(notes.find(({ key, mark }) => (wanted.key !== undefined ? key === wanted.key : mark === wanted.mark))?.number ?? 1);
	/** Notes that had no room stand with the annotators' own footnotes, in one run at the foot. With none of them, each footnote stays where it was written. */
	const gathered = $derived(notes.some(({ key }) => key !== undefined));
	const isTheirs = (line: Line): boolean => line.kind === 'footnote' && line.by !== undefined;

	/** How many times room has been measured: each time, the writing is laid out afresh, so that every annotation looks for room again. */
	let measured = $state(0);

	// Room is measured afresh for each paper, and again when the sheet changes width or its fonts arrive. What was found
	// for the last paper is cleared before the next is laid out: cleared after, it would undo what has just been found.
	$effect.pre(() => {
		void documentId;
		spilled = [];
	});
	$effect(() => {
		if (!sheet) return;
		const again = (): void => {
			spilled = [];
			measured += 1;
		};
		let width = sheet.clientWidth;
		const watcher = new ResizeObserver(() => {
			if (sheet && sheet.clientWidth !== width) {
				width = sheet.clientWidth;
				again();
			}
		});
		watcher.observe(sheet);
		window.document.fonts?.addEventListener('loadingdone', again);
		return () => {
			watcher.disconnect();
			window.document.fonts?.removeEventListener('loadingdone', again);
		};
	});

	/**
	 * Finds room for an annotation, which takes none of its own so that the
	 * typed text does not move. One between two words is written above the
	 * line and kept within the sheet. One after the last word of a line is
	 * written in what is left of the row if it fits. If it does not fit it
	 * goes above the row, set to the right; unless the row has typed rows of
	 * its own paragraph above it, when it goes beneath, so as not to be
	 * written over them.
	 */
	/** Whether nothing typed follows this segment on its line: only further annotations, if anything. */
	const closes = (segments: Segment[], index: number): boolean =>
		segments.slice(index + 1).every((later) => later.type === 'insert' || (later.type === 'text' && !later.text.trim()));

	interface Settling {
		trailing: boolean;
		/** Where the annotation stands, so that it can be declared as a note at the foot if there is no room for it. */
		key?: string;
	}

	function settle(node: HTMLElement, options: Settling): { update: (next: Settling) => void; destroy: () => void } | undefined {
		let trailing = options.trailing;
		const line = node.closest<HTMLElement>('.line, .head, .subhead, .minor');
		const anchor = node.parentElement;
		if (!line || !anchor) return undefined;
		const place = (): void => {
			if (node.closest('.sheet.plain')) {
				node.removeAttribute('style');
				return;
			}
			node.style.cssText = 'white-space: nowrap; width: auto;';
			const within = line.getBoundingClientRect();
			const at = anchor.getBoundingClientRect();
			if (!trailing) {
				// Written above the line where it goes in. Near the right-hand edge it is drawn back so as to stay on the sheet.
				const over = at.left + node.offsetWidth - within.right;
				node.style.cssText = over > 0 ? `left: ${-Math.min(over, at.left - within.left)}px;` : '';
				return;
			}
			// Two or more annotations may close one line, and are set out together.
			const run = [...line.querySelectorAll<HTMLElement>('.note-anchor.trailing > .inserted')];
			for (const each of run) each.style.cssText = 'white-space: nowrap; width: auto;';
			const gap = 16;
			const breadth = (): number => run.reduce((sum, each) => sum + each.offsetWidth, 0) + gap * (run.length - 1);
			const row = parseFloat(getComputedStyle(line).lineHeight) || at.height;
			const firstRow = at.top - within.top < row * 0.75;
			// Above the row where there is nothing of this paragraph to write over; beneath it otherwise.
			const clear = firstRow ? `bottom: ${within.bottom - at.top + 1}px;` : `top: ${at.bottom - within.top - 4}px;`;
			const inRow = (from: number, level: string, size = ''): void => {
				let left = from;
				for (const each of run) {
					const width = each.offsetWidth;
					each.style.cssText = `white-space: nowrap; left: ${left}px; ${level}${size}`;
					left += width + gap;
				}
			};
			const start = at.left - within.left + 8;
			if (breadth() <= within.width - start - 2) {
				// They fit in what is left of the row.
				inRow(start, `top: ${at.top - within.top}px;`);
				return;
			}
			// Otherwise they take a line of their own, set to the right, written a little smaller if that is what it takes to fit.
			const smaller = Math.max(0.8, Math.min(1, within.width / breadth()));
			const size = smaller < 1 ? ` font-size: calc(1.1rem * ${smaller.toFixed(3)});` : '';
			if (size) for (const each of run) each.style.cssText = `white-space: nowrap; width: auto;${size}`;
			if (breadth() <= within.width) {
				inRow(within.width - breadth(), clear, size);
				return;
			}
			// Too long even so. The typing left no room for it, and an annotator would not write over what follows: a mark goes in the line and the note at the foot.
			if (options.key !== undefined) {
				if (!spilled.includes(options.key)) spilled = [...spilled, options.key];
				return;
			}
			// Where there is no place to declare it, each is folded to the width of the line. Only the first can have the clear space.
			run.forEach((each, order) => {
				const level = order === 0 ? clear : `top: ${at.bottom - within.top - 4}px;`;
				each.style.cssText = `white-space: normal; left: 0; width: 100%; text-align: right; ${level}`;
			});
		};
		place();
		void window.document.fonts?.ready.then(place);
		const watcher = new ResizeObserver(place);
		watcher.observe(line);
		const sheetWatcher = new MutationObserver(place);
		const root = node.closest('.sheet');
		if (root) sheetWatcher.observe(root, { attributes: true, attributeFilter: ['class'] });
		return {
			update: (next: Settling) => {
				trailing = next.trailing;
				place();
			},
			destroy: () => {
				watcher.disconnect();
				sheetWatcher.disconnect();
			}
		};
	}

	// Passages copied to the notebook are marked on the paper they came from.
	$effect(() => {
		if (!highlight || !sheet || !('highlights' in CSS)) return;
		const wanted = game.save.notes.filter((note) => note.documentId === documentId).map((note) => note.text);
		void blocks;
		void plain;
		const walker = window.document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
		const nodes: { node: Text; start: number }[] = [];
		let whole = '';
		while (walker.nextNode()) {
			const node = walker.currentNode as Text;
			nodes.push({ node, start: whole.length });
			whole += node.data;
		}
		const locate = (offset: number): [Text, number] => {
			const entry = nodes.findLast((candidate) => candidate.start <= offset) ?? nodes[0];
			return [entry.node, offset - entry.start];
		};
		const ranges: Range[] = [];
		for (const text of wanted) {
			const at = whole.indexOf(text);
			if (at < 0 || nodes.length === 0) continue;
			const range = new Range();
			range.setStart(...locate(at));
			const [endNode, endOffset] = locate(at + text.length - 1);
			range.setEnd(endNode, endOffset + 1);
			ranges.push(range);
		}
		CSS.highlights.set('noted', new Highlight(...ranges));
		return () => CSS.highlights.delete('noted');
	});
</script>

{#snippet inline(segments: Segment[], faults: Record<string, string> | undefined, at?: string)}
	{#each segments as segment, index (index)}
		{#if segment.type === 'slip' && inert}
			{#each applyFlaws(segment.text, faults) as chunk, part (part)}{#if chunk.flaw}<span class={chunk.flaw}>{chunk.text}</span>{:else}{chunk.text}{/if}{/each}
		{:else if segment.type === 'slip'}
			{@const filed = isMarked(game.save, segment.slip, segment.raw)}
			{@const fuller = !filed && game.save.slips.includes(segment.slip)}
			{@const gloss = SLIP_BY_ID[segment.slip]?.kind === 'alias' ? game.identity(segment.slip) : undefined}
			<span
				class="term"
				class:filed
				class:fresh={game.lastSlip === segment.slip}
				role="button"
				tabindex="0"
				title={fill(filed ? UI_TEXT.templates.termInTray : fuller ? UI_TEXT.templates.termFuller : UI_TEXT.templates.termMark, { slip: game.label(segment.slip) })}
				aria-pressed={filed}
				onclick={() => game.collect(segment.slip, segment.raw)}
				onkeydown={(event) => {
					if (event.key === 'Enter' || event.key === ' ') {
						event.preventDefault();
						game.collect(segment.slip, segment.raw);
					}
				}}
			>{#each applyFlaws(segment.text, faults) as chunk, part (part)}<span class={chunk.flaw}>{chunk.text}</span>{/each}</span>{#if gloss}<span class="gloss" class:inked={gloss.inked} title={gloss.inked ? UI_TEXT.templates.glossInk : UI_TEXT.templates.glossPencil}>&nbsp;[{gloss.text}]</span>{/if}
		{:else if segment.type === 'correction'}
			<span class="fix {drawn(segment.by)}"><span class="struck">{#each applyFlaws(segment.struck, faults) as chunk, part (part)}{#if chunk.flaw}<span class={chunk.flaw}>{chunk.text}</span>{:else}{chunk.text}{/if}{/each}</span>{#if segment.text}<span class="other-hand"> {UI_TEXT.labels.DocumentSheet.struckOutAndCorrectedInAnother} </span><span class="written">{segment.text}</span><span class="other-hand">) </span>{:else}<span class="other-hand"> {UI_TEXT.labels.DocumentSheet.struckOut} </span>{/if}</span>
		{:else if segment.type === 'insert'}
			{@const key = at === undefined ? undefined : `${at}.${index}`}
			{#if key !== undefined && !plain && spilled.includes(key)}
				<sup class="note-mark pencilled {drawn(segment.by)}">{asterisks({ key })}</sup>
			{:else}
				<span class="note-anchor" class:trailing={closes(segments, index)}><span class="other-hand"> {segment.struck ? UI_TEXT.labels.DocumentSheet.addedAndStruckOut : UI_TEXT.labels.DocumentSheet.addedInAnotherHand} </span><span class="inserted {drawn(segment.by)}" class:cancelled={segment.struck} use:settle={{ trailing: closes(segments, index), key }}>{segment.text}</span><span class="other-hand">) </span></span>
			{/if}
		{:else if segment.type === 'footnote' && segment.by !== undefined}<sup class="note-mark pencilled {drawn(segment.by)}">{asterisks({ mark: segment.mark })}</sup>
		{:else if segment.type === 'footnote'}<sup class="note-mark">{footnoteMark(document.form, segment.mark)}</sup>
		{:else if segment.type === 'heavy'}<strong>{@render inline(segment.segments, faults)}</strong>
		{:else if segment.type === 'redaction'}<span class="redacted" role="img" aria-label="redacted"></span>
		{:else}
			{#each applyFlaws(segment.text, faults) as chunk, part (part)}{#if chunk.flaw}<span class={chunk.flaw}>{chunk.text}</span>{:else}{chunk.text}{/if}{/each}
		{/if}
	{/each}
{/snippet}

{#if document.docket && !inert}
	<p class="docket"><span>{UI_TEXT.labels.DocumentSheet.departmentDocket}</span> {document.docket}</p>
{/if}

<div class="leaf">
<article
	class="sheet {document.form} face-{document.face} stock-{document.stock ?? 'plain'} medium-{document.medium ?? 'default'} {(document.wear ?? []).map((mark) => `wear-${mark}`).join(' ')}"
	class:plain
	bind:this={sheet}
>
	{#key `${documentId}.${measured}`}
	{#each blocks as block, index (index)}
		{#if block.type === 'h1'}
			<h2 class="head">{@render inline(block.lines[0].segments, flaws, `${index}.0`)}</h2>
		{:else if block.type === 'h2'}
			<h3 class="subhead">{@render inline(block.lines[0].segments, flaws, `${index}.0`)}</h3>
		{:else if block.type === 'h3'}
			<h4 class="minor">{@render inline(block.lines[0].segments, flaws, `${index}.0`)}</h4>
		{:else if !(gathered && block.lines.every(isTheirs))}
			{@const note = block.lines[0].kind === 'footnote'}
			<!-- The notes stand together at the foot, the first under a rule drawn as the sheet would have it: typed, ruled by the printer or stroked in with the pen. -->
			{#if note && blocks[index - 1]?.lines[0]?.kind !== 'footnote'}
				{@const by = block.lines[0].by}
				<div class="note-rule {by === undefined ? '' : `pencilled ${drawn(by)}`}" aria-hidden="true">{document.form === 'typed' && by === undefined ? '____________' : ''}</div>
			{/if}
			<p class:note class:pencilled={note && block.lines[0].by !== undefined}>
				{#each block.lines as line, row (row)}
					{#if !(gathered && isTheirs(line))}
					{@const theirs = line.kind === 'footnote' && line.by !== undefined}
					<span class="line {theirs ? 'margin' : line.kind} {line.tone ?? ''} {drawn(line.by)}" style:--depth={line.depth}>{#if line.kind === 'margin' || theirs}<span class="other-hand">{UI_TEXT.labels.DocumentSheet.noteInAnotherHand} </span>{/if}{#if line.kind === 'footnote'}<sup class="note-mark" class:pencilled={theirs}>{theirs ? asterisks({ mark: line.mark }) : footnoteMark(document.form, line.mark ?? '')}</sup>{' '}{/if}{@render inline(line.segments, flawsOf(line.by), `${index}.${row}`)}</span>
					{/if}
				{/each}
			</p>
		{/if}
	{/each}
	<!-- What the annotators had no room for in the line, with any footnotes of theirs, in their hands under one stroke of the pen. -->
	{#if gathered}
		<div class="note-rule pencilled {drawn(notes[0].by)}" aria-hidden="true"></div>
		{#each notes as note (note.number)}
			<p class="note pencilled"><span class="line margin {drawn(note.by)}"><span class="other-hand">{UI_TEXT.labels.DocumentSheet.noteInAnotherHand} </span><sup class="note-mark pencilled">{asterisks(note)}</sup>{' '}<span class:cancelled={note.struck}>{@render inline(note.segments, undefined)}</span></span></p>
		{/each}
	{/if}
	{/key}

	{#if document.likenesses}
		<div class="likenesses">
			{#each document.likenesses as id (id)}
				{@const pinned = isPinned(game.save, id)}
				<figure>
					{#if inert}
						<Portrait likeness={LIKENESS_BY_ID[id]} size={78} />
					{:else}
					<button
							class="face"
							class:pinned
							aria-pressed={pinned}
							title={pinned ? UI_TEXT.templates.facePinnedTip : UI_TEXT.templates.faceMarkTip}
							onclick={() => game.pin(id)}
						>
							<Portrait likeness={LIKENESS_BY_ID[id]} size={78} />
						</button>
					{/if}
					<figcaption>{LIKENESS_BY_ID[id].caption}{#if pinned} <em>{UI_TEXT.labels.DocumentSheet.pinned}</em>{/if}</figcaption>
				</figure>
			{/each}
		</div>
		{#if !inert}
		<p class="pinned">
			Mark a face as you would a word: click it and it is pinned to your board.
			<button onclick={() => game.go('board')}>{UI_TEXT.labels.DocumentSheet.showTheBoard}</button>
		</p>
		{/if}
	{/if}
</article>
</div>

{#if !inert}
<aside class="made-of" aria-label="What this document is made of">
	<h4>{UI_TEXT.labels.DocumentSheet.heldToTheLight}</h4>
	<ul>
		{#each particulars as line, index (index)}
			<li>{@render inline(line, undefined)}</li>
		{/each}
	</ul>
</aside>

{/if}

<style>
	.made-of {
		border-left: 3px solid var(--accent);
		padding: calc(var(--space) * 0.5) calc(var(--space) * 1.5);
		margin-top: calc(var(--space) * 1.5);
		font-size: 0.86rem;
		background: color-mix(in oklab, var(--accent) 7%, transparent);
	}

	.made-of h4 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 400;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--ink-muted);
	}

	.made-of ul {
		margin: 0;
		padding-left: 1.1em;
	}

	.docket {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		border: 1px solid var(--line);
		border-bottom: 0;
		padding: calc(var(--space) * 0.75) calc(var(--space) * 1.5);
		margin: 0;
		background: var(--surface);
	}

	.docket span {
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
		margin-right: var(--space);
	}

	/* The shadow is cast by the leaf's outline, so that a torn or cut sheet throws a torn or cut shadow. */
	.leaf {
		filter: drop-shadow(0 4px 7px rgb(0 0 0 / 0.28));
	}

	.sheet {
		/* The script face leans forward by about twelve degrees. This shear overcomes that and leans it back as far again. */
		--backhand: 30deg;
		position: relative;
		isolation: isolate;
		overflow: hidden;
		background-color: var(--surface-raised);
		border: 1px solid var(--line);
		padding: calc(var(--space) * 3) calc(var(--space) * 3.5);
	}

	/* ---- Paper stocks ---- */

	.stock-canon-laid,
	.stock-cream-laid {
		background-image:
			repeating-linear-gradient(90deg, transparent 0 58px, color-mix(in oklab, var(--line) 45%, transparent) 58px 59px),
			repeating-linear-gradient(0deg, transparent 0 3px, color-mix(in oklab, var(--line) 20%, transparent) 3px 4px);
	}

	.stock-cream-laid {
		background-color: color-mix(in oklab, var(--warn) 9%, var(--surface-raised));
	}

	/* The bell in the watermark of the Diocesan paper. */
	.stock-canon-laid::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 38%;
		width: 150px;
		height: 150px;
		transform: translate(-50%, -50%) rotate(-4deg);
		z-index: -1;
		background: color-mix(in oklab, var(--line) 60%, transparent);
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M50 9c-4 0-7 3-7 7v3C30 23 24 35 24 50v18l-9 11h70l-9-11V50c0-15-6-27-19-31v-3c0-4-3-7-7-7z' fill='none' stroke='black' stroke-width='3'/%3E%3Cpath d='M41 84a9 9 0 0 0 18 0' fill='none' stroke='black' stroke-width='3'/%3E%3Cpath d='M24 62h52' stroke='black' stroke-width='2'/%3E%3C/svg%3E") center / contain no-repeat;
		pointer-events: none;
	}

	/*
	 * Ruled paper. Writing sits on the rules: every line of text is one rule
	 * high, every gap between paragraphs is one rule, and the rule is drawn
	 * just under the baseline. The pitch is a whole number of pixels, so that the
	 * drawn rules and the lines of text cannot drift apart by rounding, and it
	 * does not scale with the size of any one piece of writing.
	 */
	.stock-watch-blue,
	.stock-foolscap,
	.stock-ledger {
		--rule-colour: color-mix(in oklab, var(--info) 42%, transparent);
		--margin-colour: transparent;
		--margin-at: 1em;
		line-height: var(--rule);
		background-image:
			linear-gradient(90deg, transparent 0 var(--margin-at), var(--margin-colour) var(--margin-at) calc(var(--margin-at) + 1px), transparent calc(var(--margin-at) + 1px)),
			repeating-linear-gradient(180deg, transparent 0 calc(var(--rule) * var(--sits) - 1px), var(--rule-colour) calc(var(--rule) * var(--sits) - 1px) calc(var(--rule) * var(--sits)), transparent calc(var(--rule) * var(--sits)) var(--rule));
		background-origin: padding-box, content-box;
		background-size: auto, 100% var(--rule);
	}

	.stock-watch-blue {
		--rule: 38px;
		--sits: 0.74;
	}

	.stock-foolscap {
		--rule: 32px;
		--sits: 0.72;
		--rule-colour: color-mix(in oklab, var(--info) 30%, transparent);
		--margin-colour: color-mix(in oklab, var(--danger) 55%, transparent);
	}

	.stock-ledger {
		--rule: 38px;
		--sits: 0.74;
		--rule-colour: color-mix(in oklab, var(--ink-muted) 30%, transparent);
		--margin-colour: color-mix(in oklab, var(--danger) 45%, transparent);
		--margin-at: 0.75em;
	}

	:is(.stock-watch-blue, .stock-foolscap, .stock-ledger) :is(p, .head, .subhead) {
		margin: 0 0 var(--rule);
		line-height: var(--rule);
	}

	:is(.stock-watch-blue, .stock-foolscap, .stock-ledger) :is(.head, .subhead) {
		margin-bottom: 0;
		font-size: 1.15em;
	}

	:is(.stock-watch-blue, .stock-foolscap, .stock-ledger) .line.signature {
		margin-top: 0;
	}

	:is(.stock-watch-blue, .stock-foolscap, .stock-ledger) .line.margin {
		line-height: var(--rule);
	}

	/* Copy-flimsy: thin, yellowed, and typed through a worn ribbon. */
	.stock-flimsy {
		background-color: color-mix(in oklab, var(--warn) 13%, var(--surface-raised));
		color: color-mix(in oklab, var(--accent-2) 45%, var(--ink));
		text-shadow: 0 0 0.7px currentColor;
		border-style: dashed;
	}

	.stock-wove {
		background-color: color-mix(in oklab, var(--ink) 6%, var(--surface-raised));
	}

	.stock-registry {
		border-top: 4px double var(--ink-muted);
	}

	/* Written on the back of a printed form: the print shows through, reversed. */
	.stock-requisition-back::before {
		content: 'DEPARTMENT OF CONTINUANCE \A REQUISITION FOR STOVE COAL \A One scuttle. Room 14. \A REFUSED';
		white-space: pre;
		position: absolute;
		top: calc(var(--space) * 3);
		right: calc(var(--space) * 4);
		transform: scaleX(-1) rotate(2deg);
		font-family: var(--font-mono);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.8;
		text-align: center;
		color: var(--ink);
		opacity: 0.1;
		z-index: -1;
		pointer-events: none;
	}

	/* ---- What has been done to the sheet ---- */

	.wear-torn-top {
		clip-path: polygon(0 14px, 4% 6px, 9% 15px, 15% 4px, 22% 12px, 28% 3px, 35% 13px, 43% 6px, 50% 15px, 57% 5px, 64% 12px, 71% 2px, 78% 13px, 85% 6px, 92% 14px, 100% 5px, 100% 100%, 0 100%);
		padding-top: calc(var(--space) * 4.5);
	}

	.wear-cut-top {
		clip-path: polygon(0 16px, 100% 3px, 100% 100%, 0 100%);
		padding-top: calc(var(--space) * 4.5);
	}

	.wear-crest-cut {
		clip-path: polygon(0 0, 40% 0, 41% 54px, 59% 50px, 60% 0, 100% 0, 100% 100%, 0 100%);
		padding-top: calc(var(--space) * 9);
	}

	.wear-penknife {
		clip-path: polygon(10px 0, 100% 0, 100% 100%, 0 100%);
		padding-left: calc(var(--space) * 5);
	}

	.wear-stained {
		background-image:
			radial-gradient(ellipse 34% 20% at 78% 16%, transparent 62%, color-mix(in oklab, var(--warn) 30%, transparent) 66%, color-mix(in oklab, var(--warn) 10%, transparent) 70%, transparent 74%),
			radial-gradient(ellipse 34% 20% at 78% 16%, color-mix(in oklab, var(--warn) 12%, transparent) 60%, transparent 66%),
			radial-gradient(ellipse 22% 26% at 12% 74%, transparent 60%, color-mix(in oklab, var(--warn) 26%, transparent) 65%, transparent 72%),
			radial-gradient(ellipse 22% 26% at 12% 74%, color-mix(in oklab, var(--warn) 10%, transparent) 58%, transparent 64%);
	}

	/* Folded in four after printing, to go in a pocket: two soft creases cross the sheet. */
	.wear-folded {
		background-image:
			linear-gradient(90deg, transparent calc(50% - 6px), color-mix(in oklab, var(--ink) 8%, transparent) calc(50% - 1px), color-mix(in oklab, var(--surface) 70%, transparent) 50%, transparent calc(50% + 6px)),
			linear-gradient(180deg, transparent calc(50% - 6px), color-mix(in oklab, var(--ink) 8%, transparent) calc(50% - 1px), color-mix(in oklab, var(--surface) 70%, transparent) 50%, transparent calc(50% + 6px)),
			repeating-linear-gradient(90deg, transparent 0 58px, color-mix(in oklab, var(--line) 45%, transparent) 58px 59px),
			repeating-linear-gradient(0deg, transparent 0 3px, color-mix(in oklab, var(--line) 20%, transparent) 3px 4px);
	}

	/* Arms scraped from the head of the sheet with a blade. */
	.wear-scraped::after {
		content: '';
		position: absolute;
		top: 6px;
		left: calc(50% - 60px);
		width: 120px;
		height: 44px;
		border-radius: 45%;
		background:
			repeating-linear-gradient(63deg, transparent 0 3px, color-mix(in oklab, var(--ink) 16%, transparent) 3px 4px),
			radial-gradient(ellipse at center, var(--surface-raised) 40%, transparent 72%);
		pointer-events: none;
	}

	.wear-scraped {
		padding-top: calc(var(--space) * 7);
	}

	/* A pin through the corner, where another paper is fixed behind. */
	.wear-pinned::after {
		content: '';
		position: absolute;
		top: 9px;
		left: 11px;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 35%, var(--surface-raised), var(--ink-muted) 55%, var(--ink));
		box-shadow: 9px 7px 0 -3px color-mix(in oklab, var(--ink) 35%, transparent);
		pointer-events: none;
	}

	/* ---- What it is written with ---- */

	.medium-pencil-soft {
		color: color-mix(in oklab, var(--ink) 58%, var(--surface-raised));
		text-shadow: 0 0 1px color-mix(in oklab, var(--ink) 35%, transparent);
	}

	.medium-pencil-hard {
		color: color-mix(in oklab, var(--ink) 82%, var(--surface-raised));
		font-weight: 300;
	}

	/*
	 * Footnotes. A raised mark in the text and its note at the foot, drawn as the
	 * sheet was made. Typed: a raised numeral, a rule of typed underscores and the
	 * one size of type a machine has. Printed: the printer's reference marks, set
	 * small under a thin rule. By hand: asterisks counted by the number of the
	 * note, in smaller writing, under a stroke of the pen.
	 */
	.note-mark {
		position: relative;
		top: -0.45em;
		font-size: 0.7em;
		line-height: 0;
		vertical-align: baseline;
		letter-spacing: 0;
	}

	/* The printer's marks are symbols and need more room than a numeral to be read. */
	.print .note-mark {
		top: -0.3em;
		font-size: 0.95em;
	}

	.hand .note-mark {
		top: 0.1em;
		font-size: 1em;
	}

	p.note {
		margin-top: 0;
		margin-bottom: calc(var(--space) * 0.5);
	}

	.print p.note {
		font-size: 0.82em;
	}

	.hand p.note {
		font-size: 0.85em;
	}

	.note-rule {
		margin-top: calc(var(--space) * 3);
		margin-bottom: calc(var(--space) * 0.75);
		color: var(--ink-muted);
	}

	.typed .note-rule {
		line-height: 1;
		letter-spacing: 0;
	}

	.print .note-rule {
		width: 4em;
		border-top: 1px solid var(--ink-muted);
	}

	.hand .note-rule {
		width: 5em;
		border-top: 2px solid var(--ink-muted);
		border-radius: 2px;
		transform: rotate(-1.5deg);
		transform-origin: left;
	}

	/* What an annotator had no room for in the line: an asterisk counted in pencil, and the note under a stroke of the pen. */
	.note-mark.pencilled {
		top: 0.1em;
		font-family: var(--lettering);
		font-size: 1.5em;
		color: var(--added);
	}

	.note-rule.pencilled {
		width: 5em;
		border-top: 2px solid var(--added);
		border-radius: 2px;
		transform: rotate(-1.5deg);
		transform-origin: left;
	}

	p.note.pencilled .cancelled {
		text-decoration: line-through;
	}

	/* On ruled paper the notes keep the size of the rules, and the rule above them takes one whole rule, so that the lines do not drift off them. */
	:is(.stock-watch-blue, .stock-foolscap, .stock-ledger) p.note {
		font-size: 1em;
		margin-bottom: 0;
	}

	:is(.stock-watch-blue, .stock-foolscap, .stock-ledger) .note-rule {
		height: var(--rule);
		margin: 0;
		line-height: var(--rule);
	}

	/* Words the Department has blacked out: a bar of ink laid over the copy by hand, a little off the level. */
	.redacted {
		display: inline-block;
		width: 4.5em;
		height: 0.95em;
		vertical-align: -0.12em;
		background: var(--ink);
		border-radius: 1px;
		transform: rotate(-0.6deg);
	}

	/* A line written in ink on a sheet that is otherwise in pencil. */
	.line.plain.item {
		padding-left: 1.5em;
	}

	.line.plain.subclause {
		padding-left: calc(var(--depth, 1) * 2em);
	}

	.line.plain.strong {
		font-weight: 700;
		text-align: center;
	}

	/* What an extract leaves out, said in the way the sheet can: underlined where there is no italic to be had, which is to say typed or by hand. */
	.line.plain.omission {
		text-align: center;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.print .line.plain.omission {
		font-style: italic;
		text-decoration: none;
	}

	.line.plain.inline {
		font-family: var(--lettering);
		font-size: calc(1.3rem * var(--fit));
		color: var(--added);
		text-shadow: none;
		letter-spacing: 0.01em;
	}

	/* What an annotator writes with (`annotators.ts`). Every addition takes its colour, lettering and slope from these. */
	.by-violet {
		--added: var(--accent-2);
	}

	.by-red {
		--added: var(--danger);
	}

	.by-graphite {
		--added: var(--ink-muted);
	}

	.by-green {
		--added: var(--ok);
	}

	.by-black {
		--added: var(--ink);
	}

	.line.signature.by-green,
	.line.signature.by-violet,
	.line.signature.by-red,
	.line.signature.by-graphite,
	.line.signature.by-black {
		color: var(--added);
	}

	/* The font of each annotator's hand, and how large it has to be set to look the same size as the others. */
	.lettering-backhand {
		--lettering: var(--font-hand-backhand);
		--fit: 1;
	}

	.lettering-registrar {
		--lettering: var(--font-hand-registrar);
		--fit: 1;
	}

	.lettering-clipped {
		--lettering: var(--font-hand-clipped);
		--fit: 0.95;
	}

	.lettering-plain {
		--lettering: var(--font-hand-plain);
		--fit: 0.9;
	}

	.lettering-fair {
		--lettering: var(--font-hand-fair);
		--fit: 0.85;
	}

	.lettering-court {
		--lettering: var(--font-hand-court);
		--fit: 1.4;
	}

	.lettering-scrawl {
		--lettering: var(--font-hand-scrawl);
		--fit: 1.15;
	}

	/* What was added to a sheet in type (an imprint, a printed approval) is in type, whatever the sheet is written in. */
	.set-in-type {
		font-family: var(--font-display);
	}

	.line.signature[class*='lettering-'] {
		font-family: var(--lettering);
		font-size: calc(1.35rem * var(--fit));
		line-height: 1.2;
	}

	/* A word struck out and corrected by an annotator. */
	.struck {
		text-decoration: line-through;
		text-decoration-color: var(--added);
		text-decoration-thickness: 2px;
	}

	/*
	 * An annotation pencilled in by another hand. It takes no room in the line,
	 * so the typed text sits exactly as it would without it. Between two words it
	 * is written above the line. After the last word of a paragraph it runs on in
	 * the space left at the end of the line, or above the line if there is none.
	 */
	.note-anchor {
		position: relative;
	}

	.note-anchor.trailing {
		position: static;
	}

	.inserted {
		position: absolute;
		left: 0;
		bottom: 82%;
		white-space: nowrap;
		font-family: var(--lettering);
		font-size: calc(1.1rem * var(--fit));
		line-height: 0.95;
		color: var(--added);
		/* A pencilled word on a heading keeps its own lettering. */
		text-transform: none;
		font-weight: 400;
		letter-spacing: normal;
	}

	/* A pencilled word that was itself struck out afterwards. */
	.inserted.cancelled {
		text-decoration: line-through;
	}

	/* Placed by `settle`, which measures the room left at the end of the line. */
	.trailing .inserted {
		left: auto;
		bottom: auto;
	}

	.sheet.plain .inserted {
		position: static;
		margin: 0;
		white-space: normal;
		width: auto;
		text-align: inherit;
		font-family: var(--font-body);
		font-size: 1em;
		font-style: italic;
	}

	/* The correction is written in the space above the struck word and moves nothing on the line. */
	.fix {
		position: relative;
	}

	.written {
		position: absolute;
		left: 0;
		bottom: 62%;
		white-space: nowrap;
		font-family: var(--lettering);
		font-size: calc(1.2rem * var(--fit));
		line-height: 1;
		color: var(--added);
		transform-origin: left bottom;
		text-transform: none;
		letter-spacing: normal;
	}

	.backhand .written,
	.inserted.backhand {
		transform: skewX(var(--backhand));
	}

	.face-machine-committee {
		font-family: var(--font-hand-foreign-machine);
	}

	.face-machine-committee .head,
	.face-machine-committee .subhead {
		font-family: var(--font-hand-foreign-machine);
	}

	.head {
		font-size: 1.3em;
		text-align: center;
	}

	.subhead {
		font-size: 1.05em;
		text-align: center;
		color: var(--ink-muted);
	}

	/* So that an annotation on a heading is placed against the heading. */
	.head,
	.subhead,
	.minor {
		position: relative;
	}

	/* A heading within a part: set to the left, smaller than the part's own. */
	.minor {
		font: inherit;
		font-weight: 700;
		font-size: 0.95em;
		margin: 1.2em 0 0;
	}

	.line {
		display: block;
		/* So that an annotation after the last word is placed against its own line. */
		position: relative;
	}

	.line.signature {
		text-align: right;
		margin-top: var(--space);
	}

	.line.margin {
		font-family: var(--lettering);
		font-size: calc(1.3rem * var(--fit));
		color: var(--added);
		line-height: 1.3;
		letter-spacing: normal;
		text-transform: none;
	}

	.line.plain.inline.backhand,
	.line.margin.backhand {
		transform: skewX(var(--backhand));
		transform-origin: left;
	}

	.other-hand {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.typed {
		font-family: var(--font-mono);
		font-size: 0.92em;
	}

	.typed .head,
	.typed .subhead {
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 1em;
		text-transform: uppercase;
	}

	.print {
		font-family: var(--font-display);
		font-size: 1.05em;
	}

	.hand {
		font-size: 1.25em;
		line-height: 1.5;
	}

	.hand .head,
	.hand .subhead {
		font-family: inherit;
		text-align: left;
	}

	.face-upright {
		font-family: var(--font-hand-upright);
		color: var(--accent-2);
	}

	.face-court-green {
		font-family: var(--font-hand-court);
		font-size: 1.45em;
		color: var(--ok);
	}

	.face-round {
		font-family: var(--font-hand-round);
		font-size: 1.05em;
		line-height: 1.7;
	}

	.face-level {
		font-family: var(--font-hand-level);
		font-size: 0.98em;
	}

	.face-copybook {
		font-family: var(--font-hand-copybook);
		font-size: 1.15em;
	}

	.face-careful {
		font-family: var(--font-hand-careful);
		font-size: 1.05em;
	}

	.face-fist {
		font-family: var(--font-hand-fist);
		font-size: 1.4em;
	}

	.face-sloping {
		font-family: var(--font-hand-sloping);
		font-size: 1.1em;
		line-height: 1.6;
	}

	.face-crabbed {
		font-family: var(--font-hand-crabbed);
		font-size: 0.95em;
		line-height: 1.9;
	}

	.face-blunt {
		font-family: var(--font-hand-blunt);
		font-size: 1.1em;
		line-height: 1.6;
	}

	.face-rough {
		font-family: var(--font-hand-rough);
		font-size: 0.95em;
		line-height: 1.9;
	}

	.face-scrawl {
		font-family: var(--font-hand-scrawl);
		font-size: 1.5em;
		line-height: 1.25;
	}

	.face-neat {
		font-family: var(--font-hand-neat);
		font-size: 1.3em;
	}

	.face-block {
		font-family: var(--font-hand-block);
		font-size: 1.1em;
		letter-spacing: 0.03em;
	}

	/* Plain text keeps the ink, the faults and the second hands. Only the script is replaced. */
	.sheet.plain,
	.sheet.plain .head,
	.sheet.plain .subhead,
	.sheet.plain .line.margin {
		font-family: var(--font-body);
		font-size: 1rem;
		line-height: var(--leading);
		letter-spacing: normal;
	}

	.sheet.plain .head {
		font-size: 1.15rem;
	}

	.sheet.plain .line.margin {
		font-style: italic;
		transform: none;
	}

	.sheet.plain .line.plain.inline {
		font-family: var(--font-body);
		font-size: 1rem;
		transform: none;
	}

	.sheet.plain .line.signature[class*='lettering-'],
	.sheet.plain .written {
		font-family: var(--font-body);
		font-size: 1rem;
		font-style: italic;
	}

	.sheet.plain .written {
		position: static;
		transform: none;
		margin-left: 0.3em;
	}

	.sheet.plain .other-hand {
		position: static;
		width: auto;
		height: auto;
		clip-path: none;
	}

	/*
	 * A markable term. It is a run of ordinary inline text, underlined with a
	 * text decoration: it wraps like the words around it, keeps its following
	 * comma on the same line, and never makes its line taller than its
	 * neighbours, which on ruled paper would push the writing off the rules.
	 */
	.term {
		cursor: copy;
		text-decoration: underline dotted var(--accent) 2px;
		text-underline-offset: 0.22em;
	}

	.term:hover:not(.filed) {
		background: color-mix(in oklab, var(--accent) 22%, transparent);
	}

	.term.filed {
		text-decoration-style: solid;
		background: color-mix(in oklab, var(--accent) 10%, transparent);
		cursor: default;
	}

	@media (prefers-reduced-motion: no-preference) {
		.term.fresh {
			animation: filed 0.9s ease-out;
		}
	}

	@keyframes filed {
		from {
			background: var(--accent);
		}
	}

	.gloss {
		font-family: var(--font-hand-clerk);
		color: var(--accent-2);
		font-size: 1.05rem;
		line-height: 0;
		white-space: nowrap;
	}

	.gloss.inked {
		font-family: var(--font-body);
		font-size: 0.8rem;
		font-weight: 600;
	}

	.likenesses {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space) * 2);
		margin-top: calc(var(--space) * 3);
		font-family: var(--font-body);
		font-size: 0.78rem;
		line-height: 1.3;
		color: var(--ink-muted);
	}

	figure {
		margin: 0;
		width: 124px;
	}

	.face {
		display: block;
		padding: 2px;
		background: none;
		border: 2px dotted var(--accent);
		border-radius: 0;
		cursor: copy;
	}

	.face:hover:not(.pinned) {
		background: color-mix(in oklab, var(--accent) 22%, transparent);
	}

	.face.pinned {
		border-style: solid;
		cursor: default;
	}

	figcaption em {
		color: var(--ok);
	}

	.pinned {
		font-family: var(--font-body);
		font-size: 0.85rem;
		color: var(--ink-muted);
		margin: var(--space) 0 0;
	}

	.pinned button {
		font-size: 0.8rem;
		padding: 0 var(--space);
	}
</style>
