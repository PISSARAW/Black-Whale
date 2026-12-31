<script lang="ts">
  import { combatPattern } from '@black-whale/clash/combatPatterns'
  import { fightTouchBindings } from '$lib/fighting/fightTouchHints'
  import { useFightBindings } from '$lib/fighting/fightControlHints'
  import { controlKeyLabel } from '$lib/fighting/fightInputBindings'
  import { moveForSlot } from '@black-whale/clash/movesets'
  import type { FighterId, FightSide, MoveSlot } from '@black-whale/clash/types'

  export let fighter: FighterId
  export let side: FightSide = 'player'
  export let touch = false
  export let language: 'fr' | 'en'
  const bindings = useFightBindings()
  const finish = {
    air: ['Projection en l’air', 'Launch'],
    close: ['Au corps à corps', 'Stay close'],
    carry: ['Repousse l’adversaire', 'Push back'],
    ground: ['Mise au sol', 'Knockdown'],
  }
  const step = {
    press: [
      'Avance après la frappe pour garder la pression.',
      'Steps in after contact to keep up pressure.',
    ],
    plant: [
      'Encaisse le recul sur la jambe arrière et reprend sa place.',
      'Absorbs recoil on the rear leg and holds ground.',
    ],
    slip: ['Se dégage dès que le coup touche.', 'Steps out as soon as the strike connects.'],
    spring: [
      'Bondit en retrait puis revient à mi-distance.',
      'Springs away and comes halfway back.',
    ],
    check: ['Avance d’un demi-pas, puis se retire.', 'Takes a half-step in, then pulls back.'],
  }
  function moveName(id: FighterId, slot: MoveSlot, lang: 'fr' | 'en') {
    const move = moveForSlot(id, slot)
    return lang === 'fr' ? move?.nameFr : move?.nameEn
  }
  $: pattern = combatPattern(fighter)
  $: fr = language === 'fr'
  $: hints = touch ? fightTouchBindings(language) : $bindings
  $: light = controlKeyLabel(
    hints[touch || side === 'player' ? 'playerLight' : 'opponentLight'],
    language,
  )
  $: heavy = controlKeyLabel(
    hints[touch || side === 'player' ? 'playerHeavy' : 'opponentHeavy'],
    language,
  )
</script>

{#if pattern}
  <section class="pattern" aria-label={fr ? 'Enchaînements sans direction' : 'Neutral strings'}>
    <h3>{fr ? 'Enchaînements sans direction' : 'Neutral strings'}</h3>
    <div class="line">
      <kbd>{light} × 3</kbd>
      <span
        >{moveName(fighter, pattern.link, language)} <i>›</i>
        {finish[pattern.light][fr ? 0 : 1]}</span
      >
    </div>
    <div class="line">
      <kbd>{heavy} × 2</kbd>
      <span
        >{moveName(fighter, 'standingHeavy', language)} <i>›</i>
        {finish[pattern.heavy][fr ? 0 : 1]}</span
      >
    </div>
    <p>{step[pattern.footwork][fr ? 0 : 1]}</p>
    <p>
      {fr
        ? 'Appuie à chaque impact. Pour changer la fin du combo, choisis une direction au troisième coup léger.'
        : 'Press again on each hit. Choose a direction on the third light to change the finish.'}
    </p>
    <p class="directions">
      {fr
        ? '↓ Balayage · ↑ Projection en l’air · Avant pour repousser · Arrière pour rester au contact'
        : '↓ Sweep · ↑ Launch · Forward to push away · Back to stay close'}
    </p>
  </section>
{/if}

<style>
  .pattern {
    border-block: 1px solid var(--line);
    padding-block: 0.9rem;
  }
  .pattern h3 {
    margin: 0 0 0.6rem;
    color: var(--gold);
    font: italic 700 1.15rem/1.1 var(--rush);
    text-transform: uppercase;
  }
  .line {
    display: grid;
    grid-template-columns: 5.4rem 1fr;
    align-items: baseline;
    gap: 0.6rem;
    margin-top: 0.3rem;
    font-size: 0.88rem;
    line-height: 1.4;
  }
  .directions {
    color: var(--paper);
    line-height: 1.5;
  }
  kbd {
    font: 700 0.88rem/1.4 monospace;
    overflow-wrap: anywhere;
  }
  i {
    color: var(--gold);
    margin-inline: 0.12rem;
  }
  p {
    margin: 0.65rem 0 0;
    color: #b6cbd7;
    font-size: 0.84rem;
  }
</style>
