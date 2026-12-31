<script lang="ts">
  import { t } from '$lib/i18n'
  import type { Props } from './tourHatsuHudProps'

  let {
    profile,
    world,
    onCycleDouble,
    onCycleOwl,
    onCycleEye,
    onCastHand,
  }: Pick<
    Props,
    'profile' | 'world' | 'onCycleDouble' | 'onCycleOwl' | 'onCycleEye' | 'onCastHand'
  > = $props()
</script>

<!-- The double's orders. Shown while the guardian is up rather than only once
       she has been posted, because the watch she will be posted under is a
       choice the visitor can make before the cast as well as after it. -->
{#if profile.kind === 'guardian'}
  <button
    type="button"
    onclick={onCycleDouble}
    class="mt-3 flex w-full items-center justify-between rounded border border-[#444] px-2 py-1 text-[11px] text-[#FFFFF0]/80 transition-colors hover:border-[#FFD700]/60 hover:text-[#FFFFF0]"
  >
    <span>{$t.tour.hatsu.double.watch} · {$t.tour.hatsu.double[world.doubleMode ?? 'follow']}</span>
    <kbd class="text-[10px] text-[#FFD700]/70">H 2</kbd>
  </button>
{/if}

{#if profile.kind === 'melody'}
  <p class="mt-3 text-[10px] uppercase tracking-widest text-[#FFFFF0]/45">
    {$t.tour.hatsu.tunes.title}
  </p>
  <p class="text-[10px] leading-snug text-[#FFFFF0]/35">{$t.tour.hatsu.tunes.hint}</p>
  {#each [{ hand: 'first' as const, air: 'dance' as const, key: 'H' }, { hand: 'second' as const, air: 'bloom' as const, key: 'H 2' }, { hand: 'third' as const, air: 'scatter' as const, key: 'H 3' }] as piece (piece.air)}
    <button
      type="button"
      onclick={() => onCastHand(piece.hand)}
      class="mt-1 flex w-full items-center justify-between rounded border px-2 py-1 text-[11px] transition-colors hover:border-[#FFD700]/60 hover:text-[#FFFFF0] {world
        .body.playing === piece.air
        ? 'border-[#FFD700]/70 text-[#FFD700]'
        : 'border-[#444] text-[#FFFFF0]/80'}"
    >
      <span>{$t.tour.hatsu.tunes[piece.air]}</span>
      <kbd class="text-[10px] text-[#FFD700]/70">{piece.key}</kbd>
    </button>
  {/each}
{/if}

<!-- Which bird Secret Window sends, on the same key and for the same reason:
       the aim only decides where the free one starts, so the visitor has to be
       able to say which of the three it is before they cast. -->
{#if profile.kind === 'surveillance'}
  <button
    type="button"
    onclick={onCycleOwl}
    class="mt-3 flex w-full items-center justify-between rounded border border-[#444] px-2 py-1 text-[11px] text-[#FFFFF0]/80 transition-colors hover:border-[#FFD700]/60 hover:text-[#FFFFF0]"
  >
    <span>{$t.tour.hatsu.owl.watch} · {$t.tour.hatsu.owl[world.owlMode ?? 'wander']}</span>
    <kbd class="text-[10px] text-[#FFD700]/70">H 2</kbd>
  </button>
{/if}

<!-- Little Eye takes the same key and the same button: piloted, scouting, or
       filming, which is the difference between a camera left in a room and the
       roach Kurapika reads a deck with. Shown before the cast as well, because
       what the insect will be doing when it lands is part of where to send it. -->
{#if profile.kind === 'scout'}
  <button
    type="button"
    onclick={onCycleEye}
    class="mt-3 flex w-full items-center justify-between rounded border border-[#444] px-2 py-1 text-[11px] text-[#FFFFF0]/80 transition-colors hover:border-[#FFD700]/60 hover:text-[#FFFFF0]"
  >
    <span>{$t.tour.hatsu.insect.orders} · {$t.tour.hatsu.insect[world.eyeMode ?? 'pilot']}</span>
    <kbd class="text-[10px] text-[#FFD700]/70">H 2</kbd>
  </button>
{/if}
