<script lang="ts">
  import { t } from '$lib/i18n'
  import type { Props } from './tourHatsuHudProps'
  import { twoPages, castablePages } from '$lib/tour/hatsu'
  let {
    world,
    profile,
    bookAction,
    onBookAction,
    onCastPage,
    onCastHand,
    pageName,
  }: Pick<
    Props,
    'world' | 'profile' | 'bookAction' | 'onBookAction' | 'onCastPage' | 'onCastHand'
  > & { pageName: (kind: string) => string } = $props()
  const pages = $derived(castablePages(world.book))
  const bothPages = $derived(profile.kind === 'bookmark' ? twoPages(world.book) : null)
</script>

{#if pages.length && !bothPages}
  <p class="mt-3 text-[10px] uppercase tracking-widest text-[#FFFFF0]/45">
    {$t.tour.hatsu.book.title}
  </p>
  <p class="text-[10px] leading-snug text-[#FFFFF0]/35">{$t.tour.hatsu.book.hint}</p>
  <div class="mt-1 flex flex-wrap gap-1">
    {#each pages as page, index (`${page}-${index}`)}
      <button
        type="button"
        onclick={() => onCastPage(page)}
        title={$t.tour.hatsu.book.cast}
        class="rounded border border-[#444] px-1.5 py-0.5 text-[11px] text-[#FFFFF0]/80 transition-colors hover:border-[#FFD700]/60 hover:text-[#FFFFF0]"
      >
        {pageName(page)}{world.book.cards.includes(page)
          ? ` · ${$t.tour.hatsu.book.card}`
          : world.book.loan === page
            ? ` · ${$t.tour.hatsu.book.loan}`
            : ''}
      </button>
    {/each}
  </div>
{/if}

{#if bookAction && bookAction !== 'turn'}
  <button
    type="button"
    onclick={onBookAction}
    aria-keyshortcuts="B"
    class="mt-2 rounded border border-[#FFD700]/50 px-1.5 py-0.5 text-[11px] text-[#FFFFF0]/80 transition-colors hover:border-[#FFD700]"
  >
    <kbd class="font-mono text-[#FFFFF0]/50">B</kbd>
    {$t.tour.hatsu.book[bookAction]}
  </button>
{/if}

{#if bothPages}
  <p class="mt-3 text-[10px] uppercase tracking-widest text-[#FFFFF0]/45">
    {$t.tour.hatsu.book.bothLive}
  </p>
  <p class="text-[10px] leading-snug text-[#FFFFF0]/35">{$t.tour.hatsu.book.bothHint}</p>
  <div class="mt-1 flex flex-wrap gap-1">
    {#each [{ key: 'H', hand: 'first' as const, page: bothPages[0], ribbon: false }, { key: 'Shift + H', hand: 'second' as const, page: bothPages[1], ribbon: true }] as live (live.key)}
      <button
        type="button"
        onclick={() => onCastHand(live.hand)}
        title={$t.tour.hatsu.book.cast}
        class="rounded border px-1.5 py-0.5 text-[11px] transition-colors {live.ribbon
          ? 'border-[#FFD700]/60 text-[#FFD700]'
          : 'border-[#444] text-[#FFFFF0]/80'} hover:border-[#FFD700] hover:text-[#FFFFF0]"
      >
        <span class="font-mono text-[#FFFFF0]/50">{live.key}</span>
        {pageName(live.page)}
      </button>
    {/each}
    <button
      type="button"
      onclick={onBookAction}
      aria-keyshortcuts="B"
      class="rounded border border-[#444] px-1.5 py-0.5 text-[11px] text-[#FFFFF0]/60 transition-colors hover:border-[#FFD700]/60 hover:text-[#FFFFF0]"
    >
      {$t.tour.hatsu.book.turn}
    </button>
  </div>
{/if}
