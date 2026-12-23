<script lang="ts">
	// The guestbook is a board. The paper in the middle is the form, other people's notes are taped
	// around it. Sending a public note lifts the paper, flies it to the free spot, and tapes it there.
	// A secret note folds into an envelope that Nim keeps.
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { t } from '$lib/i18n';
	import { MESSAGE_MAX, NAME_MAX } from '$lib/guestbook';
	import LangToggle from '$lib/components/LangToggle.svelte';
	import Nim from '$lib/components/Nim.svelte';
	import StickyNote from '$lib/components/StickyNote.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// ---- the form ----
	let visibility = $state<'public' | 'secret'>('public');
	let message = $state('');
	let name = $state('');
	let status = $state<'idle' | 'sending' | 'flying' | 'sent' | 'slow' | 'failed'>('idle');
	const secret = $derived(visibility === 'secret');
	const mood = $derived(
		status === 'sent'
			? 'excited'
			: status === 'flying'
				? 'surprised'
				: secret
					? 'wink'
					: message.trim()
						? 'happy'
						: 'calm'
	);

	// ---- the board ----
	type Note = {
		key: string;
		name: string | null;
		message: string;
		seed: number;
		mine: boolean;
		held: boolean;
	};
	type Slot = { x: number; y: number };

	const PAPER = 380; // widest the form gets
	let boardW = $state(0);
	let boardH = $state(0);
	let formH = $state(0);
	let formTop = $state(0);
	let mine = $state<Note[]>([]);
	/** The last note is waiting for review instead of being public already. */
	let held = $state(false);
	let page = $state(0);
	let openKey = $state<string | null>(null);

	const wide = $derived(boardW >= 860);
	const size = $derived(wide ? { w: 180, h: 166 } : { w: 150, h: 158 });

	/** Free spots, the closest to the form first. Beside the form on a wide screen, below it on a phone. */
	const slots = $derived.by(() => {
		if (!boardW) return [];
		const out: Slot[] = [];
		const cellW = size.w + 22;
		const cellH = size.h + 24;
		if (wide) {
			const side = (boardW - PAPER) / 2 - 20;
			const cols = Math.min(3, Math.floor(side / cellW));
			const rows = Math.max(1, Math.floor((boardH - 16) / cellH));
			const stepY = (boardH - 16) / rows;
			const stepX = Math.min(side / cols, cellW + 30);
			for (let c = 0; c < cols; c++)
				for (let r = 0; r < rows; r++) {
					// neighbouring columns sit a little higher and lower, so it never reads as a table
					const y = 8 + r * stepY + (stepY - size.h) / 2 + (c % 2 ? -8 : 8);
					const off = PAPER / 2 + 20 + c * stepX + (stepX - size.w) / 2;
					out.push({ x: boardW / 2 + off, y }, { x: boardW / 2 - off - size.w, y });
				}
			const mid = (boardH - size.h) / 2;
			const far = (s: Slot) =>
				Math.hypot(s.x + size.w / 2 - boardW / 2, (s.y - mid) * 0.9) - (s.x > boardW / 2 ? 1 : 0);
			return out.sort((a, b) => far(a) - far(b));
		}
		const top = formTop + formH + 24;
		const cols = Math.max(2, Math.floor(boardW / cellW));
		const rows = Math.max(1, Math.floor((boardH - top) / cellH));
		const step = boardW / cols;
		for (let r = 0; r < rows; r++)
			for (let c = 0; c < cols; c++)
				out.push({ x: c * step + (step - size.w) / 2, y: top + r * cellH + (c % 2 ? 8 : 0) });
		return out;
	});

	// The first spot stays free for the visitor until they write something.
	const room = $derived(Math.max(1, slots.length - Math.max(1, mine.length)));
	const pages = $derived(Math.ceil(data.messages.length / room));
	const notes = $derived<Note[]>([
		...mine,
		...data.messages
			.slice((page % Math.max(1, pages)) * room)
			.slice(0, room)
			.map((m) => ({
				key: `n${m.id}`,
				name: m.name,
				message: m.message,
				seed: m.id,
				mine: false,
				held: false
			}))
	]);
	const placed = $derived(
		notes
			.map((n, i) => ({ n, i, slot: slots[mine.length ? i : i + 1] }))
			.filter((p) => p.slot !== undefined)
	);

	/** A steady little tilt per note, so the board looks hand made but never shuffles by itself. */
	const tilt = (seed: number) => ((seed * 37) % 11) - 5;

	function place(slot: Slot, seed: number, open: boolean) {
		const w = open ? Math.min(270, boardW - 24) : size.w;
		const x = open ? Math.max(12, Math.min(slot.x - (w - size.w) / 2, boardW - w - 12)) : slot.x;
		const y = open ? Math.max(12, Math.min(slot.y, boardH - 300)) : slot.y;
		return `left:${x}px; top:${y}px; width:${w}px; height:${size.h}px; rotate:${open ? 0 : tilt(seed)}deg; z-index:${open ? 30 : 1}`;
	}

	// ---- the flight ----
	let paper: HTMLElement | undefined = $state();
	let nim: ReturnType<typeof Nim> | undefined = $state();
	let nimBox: HTMLElement | undefined = $state();
	let envelope: HTMLElement | undefined = $state();
	let board: HTMLElement | undefined = $state();

	const center = (el: Element) => {
		const r = el.getBoundingClientRect();
		return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
	};

	async function flyToBoard(note: Note) {
		mine = [note, ...mine];
		await tick();
		const el = board?.querySelector<HTMLElement>('[data-latest] button');
		if (!el) return;
		el.scrollIntoView({ block: 'nearest' });
		// measured after the scroll, so both ends of the flight share the same frame
		const from = center(paper!);
		const to = center(el);
		const dx = from.x - to.x;
		const dy = from.y - to.y;
		const s = from.w / to.w;
		el.querySelector('.tape')?.animate(
			[
				{ opacity: 0, transform: 'translateY(-26px) rotate(14deg) scale(1.5)' },
				{ opacity: 1, transform: 'rotate(-3deg)' }
			],
			{ duration: 260, delay: 1180, easing: 'ease-in', fill: 'backwards' }
		);
		await el.animate(
			[
				{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, easing: 'ease-out' },
				{
					transform: `translate(${dx}px, ${dy - 34}px) scale(${s * 0.92}) rotate(-7deg)`,
					offset: 0.25,
					easing: 'ease-in-out'
				},
				{
					transform: `translate(${dx * 0.12}px, ${dy * 0.12 - 56}px) scale(1.4) rotate(10deg)`,
					offset: 0.72,
					easing: 'ease-in'
				},
				{ transform: 'scale(0.92)', offset: 0.88, easing: 'ease-out' },
				{ transform: 'none' }
			],
			{ duration: 1300 }
		).finished;
	}

	async function flyToNim() {
		await tick();
		if (!envelope || !nimBox) return;
		const from = center(envelope);
		const to = center(nimBox);
		const up = `translate(${to.x - from.x}px, ${to.y - from.y}px)`;
		await envelope.animate(
			[
				{ transform: 'scale(2.6, 3)', opacity: 0, easing: 'ease-out' },
				{ transform: 'scale(1)', opacity: 1, offset: 0.35 },
				{ transform: 'translateY(12px) scale(1.05, 0.95)', opacity: 1, offset: 0.55 },
				{ transform: `${up} scale(0.2) rotate(12deg)`, opacity: 1, offset: 0.96 },
				{ transform: `${up} scale(0)`, opacity: 0 }
			],
			{ duration: 1200, easing: 'ease-in-out', fill: 'forwards' }
		).finished;
		nim?.poke();
	}

	async function celebrate(note: Note | null) {
		openKey = null;
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		status = 'flying';
		try {
			if (still) {
				if (note) mine = [note, ...mine];
			} else if (note) await flyToBoard(note);
			else await flyToNim();
		} catch {
			// a cancelled animation still means the note was sent
		}
		status = 'sent';
	}

	function again() {
		message = '';
		status = 'idle';
	}
</script>

<svelte:head><title>{$t.guest.link}, Nimbus</title></svelte:head>
<svelte:window onkeydown={(e) => e.key === 'Escape' && (openKey = null)} />

<div
	class="flex min-h-dvh flex-col overflow-x-hidden"
	style="background: radial-gradient(120% 90% at 75% 8%, var(--bg-grad-1) 0%, var(--bg-grad-2) 55%, var(--bg-grad-3) 100%);"
>
	<header
		class="z-20 flex shrink-0 items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] md:px-8"
	>
		<a href={resolve('/')} class="font-display text-lg font-semibold tracking-tight">Nimbus</a>
		<div class="flex items-center gap-2 md:gap-3">
			<ThemeToggle />
			<LangToggle />
		</div>
	</header>

	<main
		bind:this={board}
		bind:clientWidth={boardW}
		bind:clientHeight={boardH}
		class="relative flex flex-1 flex-col items-center px-4 py-3"
		class:justify-center={wide}
	>
		<div
			class="relative z-10 w-full"
			style="max-width:{PAPER}px"
			bind:offsetHeight={formH}
			{@attach (el) => {
				formTop = el.offsetTop;
			}}
		>
			<!-- Nim holds the paper from behind and reacts to what you do. -->
			<div class="flex justify-center" bind:this={nimBox}>
				<Nim bind:this={nim} {mood} size={92} />
			</div>

			<div class="relative -mt-2">
				<div class="paper" class:secret class:away={status === 'flying'} bind:this={paper}>
					<!-- The form keeps its place while hidden, so the paper never changes size. -->
					<form
						method="POST"
						class:invisible={status === 'sent' || status === 'flying'}
						use:enhance={() => {
							const note = secret
								? null
								: {
										key: `m${Date.now()}`,
										name: name.trim(),
										message: message.trim(),
										seed: mine.length + 7,
										mine: true,
										held: false
									};
							status = 'sending';
							return ({ result }) => {
								if (result.type === 'success') {
									held = result.data?.held === true;
									celebrate(note && { ...note, held });
								} else
									status = result.type === 'failure' && result.status === 429 ? 'slow' : 'failed';
							};
						}}
					>
						<h1 class="text-center font-display text-2xl font-medium">{$t.guest.title}</h1>
						<fieldset class="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-white/45 p-1">
							<legend class="sr-only">{$t.guest.who}</legend>
							{#each ['public', 'secret'] as const as v (v)}
								<label
									class="cursor-pointer rounded-lg px-2 py-2 text-center text-sm font-semibold transition-colors has-checked:bg-white has-focus-visible:outline-2 has-focus-visible:outline-brand"
								>
									<input
										type="radio"
										name="visibility"
										value={v}
										bind:group={visibility}
										class="sr-only"
									/>
									{$t.guest[v]}
								</label>
							{/each}
						</fieldset>

						<textarea
							bind:value={message}
							name="message"
							required
							rows={wide ? 5 : 3}
							maxlength={MESSAGE_MAX}
							aria-label={$t.guest.message}
							placeholder={secret ? $t.guest.askSecret : $t.guest.ask}
							class="field mt-2 resize-none font-display text-lg leading-snug"
						></textarea>
						<input
							bind:value={name}
							name="name"
							maxlength={NAME_MAX}
							autocomplete="name"
							aria-label={$t.guest.name}
							placeholder={$t.guest.name}
							class="field text-base md:text-sm"
						/>
						<!-- Bait for bots, see +page.server.ts. -->
						<input
							name="website"
							tabindex="-1"
							autocomplete="off"
							aria-hidden="true"
							class="hidden"
						/>

						<button
							disabled={!message.trim() || status === 'sending'}
							class="mt-2 w-full rounded-xl bg-[#16212b] py-3 text-sm font-semibold text-white transition-opacity disabled:opacity-45"
							>{status === 'sending'
								? $t.guest.sending
								: secret
									? $t.guest.sendSecret
									: $t.guest.send}</button
						>
						{#if status === 'failed' || status === 'slow'}
							<p class="mt-2 text-center text-sm font-semibold text-[#a3281b]" role="alert">
								{status === 'slow' ? $t.guest.slow : $t.guest.failed}
							</p>
						{/if}
						<p class="soft mt-2 text-center text-xs leading-relaxed">
							{secret ? $t.guest.noteSecret : $t.guest.note}
						</p>
					</form>

					{#if status === 'sent'}
						<div
							class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"
							role="status"
						>
							<p class="font-display text-xl leading-snug">
								{secret ? $t.guest.thanksSecret : held ? $t.guest.thanksHeld : $t.guest.thanks}
							</p>
							<button
								onclick={again}
								class="rounded-xl bg-white/70 px-4 py-2.5 text-sm font-semibold hover:bg-white"
								>{$t.guest.again}</button
							>
						</div>
					{/if}
				</div>

				{#if status === 'flying' && secret}
					<div class="envelope" bind:this={envelope} aria-hidden="true">
						<svg width="120" height="84" viewBox="0 0 120 84" fill="none">
							<rect
								x="2"
								y="2"
								width="116"
								height="80"
								rx="8"
								fill="#cfe2ff"
								stroke="#8fb2e8"
								stroke-width="2.5"
							/>
							<path
								d="M5 7 L60 48 L115 7"
								stroke="#8fb2e8"
								stroke-width="2.5"
								stroke-linejoin="round"
							/>
							<path
								d="M60 60c-7-5-11-8.5-11-13a5.5 5.5 0 0 1 11-1.5 5.5 5.5 0 0 1 11 1.5c0 4.5-4 8-11 13Z"
								fill="#d3584a"
							/>
						</svg>
					</div>
				{/if}
			</div>

			{#if pages > 1}
				<button
					onclick={() => {
						openKey = null;
						page += 1;
					}}
					class="mx-auto mt-3 block rounded-full px-4 py-2 text-sm font-semibold text-muted transition-colors hover:text-ink"
					>{$t.guest.more}</button
				>
			{:else if data.unavailable}
				<p class="mt-3 text-center text-sm text-muted">{$t.guest.unavailable}</p>
			{/if}
		</div>

		<!-- On a phone the notes hang below the form, so keep room for two rows. -->
		{#if !wide}<div class="shrink-0" style="height:{2 * size.h + 68}px"></div>{/if}

		{#if slots.length && !mine.length}
			<div class="spot" style={place(slots[0], 3, false)} aria-hidden="true">{$t.guest.spot}</div>
		{/if}
		<ul class="contents">
			{#each placed as { n, i, slot } (n.key)}
				<li
					class="pin"
					class:flying={status === 'flying' && n.mine && i === 0}
					data-latest={n.mine && i === 0 ? '' : undefined}
					style={place(slot, n.seed, openKey === n.key)}
				>
					<StickyNote
						name={n.name}
						message={n.message}
						color={n.mine ? 0 : n.seed}
						delay={i * 45}
						fresh={n.mine}
						pending={n.held}
						open={openKey === n.key}
						onclick={() => (openKey = openKey === n.key ? null : n.key)}
					/>
				</li>
			{/each}
		</ul>
	</main>
</div>

<style>
	.paper {
		position: relative;
		border-radius: 4px 4px 26px 4px;
		background: #ffe79c;
		padding: 18px 20px 14px;
		color: #16212b;
		box-shadow:
			0 1px 3px rgba(22, 40, 60, 0.12),
			0 22px 40px -16px rgba(22, 40, 60, 0.35);
		transition:
			background-color 0.3s ease,
			opacity 0.3s ease,
			transform 0.4s cubic-bezier(0.3, 1.4, 0.5, 1);
	}
	.paper.secret {
		background: #cfe2ff;
	}
	/* The paper itself is what flies, so the form is gone until it has landed. */
	.paper.away {
		opacity: 0;
		transform: translateY(14px) scale(0.96);
		transition: none;
	}
	.field {
		display: block;
		width: 100%;
		border: 0;
		border-bottom: 1px solid rgba(22, 33, 43, 0.18);
		background: transparent;
		padding: 8px 2px;
		color: #16212b;
	}
	.field::placeholder,
	.soft {
		color: #4b5863;
	}
	.field:focus {
		border-color: #16212b;
		box-shadow: none;
		outline: none;
	}
	.envelope {
		position: absolute;
		top: 50%;
		left: 50%;
		z-index: 40;
		margin: -42px 0 0 -60px;
	}
	.pin,
	.spot {
		position: absolute;
	}
	.pin {
		transition:
			left 0.45s ease,
			top 0.45s ease,
			width 0.25s ease,
			rotate 0.25s ease;
	}
	.pin.flying {
		z-index: 40 !important;
		transition: none;
	}
	.spot {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 3px 3px 14px 3px;
		background: rgba(46, 111, 224, 0.07);
		padding: 16px;
		text-align: center;
		font-size: 13px;
		line-height: 1.4;
		color: var(--color-muted);
	}
	@media (prefers-reduced-motion: reduce) {
		.paper,
		.pin {
			transition: none;
		}
	}
</style>
