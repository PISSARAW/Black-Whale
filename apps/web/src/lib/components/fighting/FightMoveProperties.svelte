<script lang="ts">
  import FightResponse from './FightResponse.svelte'
  import type { FighterId } from '@black-whale/clash/types'
  export let fighterId: FighterId | undefined = undefined
  import { fightTouchBindings } from '$lib/fighting/fightTouchHints'
  import { GUARD_LABELS } from '@black-whale/clash/combatProperties'
  import { moveById } from '@black-whale/clash/movesets'
  import type { FighterMove } from '@black-whale/clash/movesetTypes'
  import { useFightBindings, moveInputHint } from '$lib/fighting/fightControlHints'
  import { formatFrameAdvantage, moveFrameAdvantage } from '@black-whale/clash/moveFrameAdvantage'
  const bindings = useFightBindings()
  export let touch = false
  export let move: FighterMove
  export let language: 'fr' | 'en'
  $: hints = touch ? fightTouchBindings(language) : $bindings
  $: guard = GUARD_LABELS[move.guard][language === 'fr' ? 0 : 1]
  $: blockRoutes = move.cancelOnBlockInto
    .map((id) => {
      const target = moveById(id)
      return language === 'fr' ? target?.nameFr : target?.nameEn
    })
    .join(' → ')
  $: hitRoutes = move.cancelWindow ? move.cancelInto.map((id) => moveById(id)).filter(Boolean) : []
  $: links = (move.linkInto ?? []).map((id) => moveById(id)).filter(Boolean)
  $: frames = moveFrameAdvantage(move)
</script>

{#if move.tuning.damage > 0 || move.category === 'throw'}
  <small class="move-properties">
    {#if !fighterId}{guard}{/if}
    {#if frames}
      {#if !fighterId}
        ·
      {/if}{frames.startup}f · {language === 'fr' ? 'touche' : 'hit'}
      {formatFrameAdvantage(frames.onHit, language)} · {language === 'fr' ? 'garde' : 'block'}
      {formatFrameAdvantage(frames.onBlock, language)}{/if}
    {#if move.canHitDowned}
      · {language === 'fr' ? 'Touche au sol' : 'Hits downed targets'}{/if}
    {#if blockRoutes}
      · {language === 'fr' ? 'Cancel sur garde' : 'Block cancel'} : {blockRoutes}{/if}
    {#if hitRoutes.length}
      · {language === 'fr' ? 'Cancel sur touche' : 'Hit cancel'} :
      {hitRoutes.map((target) => moveInputHint(target!.input, hints)).join(' / ')}
      (F{move.tuning.startup + move.cancelWindow!.start}–{move.tuning.startup +
        move.cancelWindow!.end})
    {/if}
    {#if links.length}
      · {language === 'fr' ? 'Après récupération' : 'After recovery'} :
      {links.map((target) => moveInputHint(target!.input, hints)).join(' / ')}
    {/if}
    {#if move.cancelWindow}
      · {move.auraCost} aura{/if}
  </small>
{/if}

{#if fighterId}<FightResponse {fighterId} {move} {language} />{/if}

<style>
  .move-properties {
    grid-column: 1 / -1;
    color: #a8bac5;
    font-size: 0.72rem;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
</style>
