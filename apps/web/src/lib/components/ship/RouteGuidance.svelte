<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { Journey } from './shipSession.svelte'
  import { directions, deckName, instruction } from '../map/guidance'
  import ShipIcon from './ShipIcon.svelte'

  let { journey, go }: { journey: Journey; go: (index: number) => void } = $props()
  let card: HTMLElement
  $effect(() => {
    void journey
    const sheet = card?.closest('.ship-panel-content')
    if (sheet) sheet.scrollTop = 0
  })
  let fr = $derived($locale === 'fr')
  let guide = $derived(directions(journey))
  let step = $derived(journey.step)
  let current = $derived(instruction(journey, guide, fr))
  let stops = $derived(
    guide.stops.includes(step) ? guide.stops : [...guide.stops, step].sort((a, b) => a - b),
  )
  let index = $derived(stops.indexOf(step))
  let estimated = $derived(journey.reconstructed?.slice(step, stops[index + 1]).some(Boolean))
  const icons = {
    start: 'M4 20 12 3 20 20 12 16Z',
    arrive: 'M5 21V4 M5 5Q8 2 13 5T21 5V15Q17 17 13 15T5 15',
    left: 'M18 21V11Q18 7 14 7H4M9 2 4 7 9 12',
    right: 'M6 21V11Q6 7 10 7H20M15 2 20 7 15 12',
    through: 'M12 21V3 M5 10 12 3 19 10',
    straight: 'M12 21V3 M5 10 12 3 19 10',
    back: 'M19 21V9A6 6 0 0 0 7 9V17 M2 12 7 17 12 12',
    stairs: 'M2 20H7V15H12V10H17V5H22',
    deck: 'M3 9 12 4 21 9 12 14Z M3 15 12 20 21 15',
  }
</script>

<section bind:this={card} class="guidance" aria-label={fr ? 'Guidage' : 'Guidance'}>
  <div class="cue" aria-live="polite" aria-atomic="true">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[current.action]} /></svg>
    <div><strong>{current.title}</strong><span>{current.detail}</span></div>
  </div>
  <div class="steps">
    <button
      disabled={!index}
      aria-label={fr ? 'Étape précédente' : 'Previous step'}
      onclick={() => go(stops[index - 1])}><ShipIcon name="arrow" /></button
    >
    <small
      >{deckName(journey.path[step].deck, fr)} · {index + 1} / {stops.length}{#if estimated}<em>
          · {fr ? 'Reconstitué' : 'Reconstructed'}</em
        >{/if}</small
    >
    <button
      disabled={index === stops.length - 1}
      aria-label={fr ? 'Étape suivante' : 'Next step'}
      onclick={() => go(stops[index + 1])}><ShipIcon name="arrow" /></button
    >
  </div>
  <div class="progress" style:width={(100 * index) / Math.max(1, stops.length - 1) + '%'}></div>
</section>

<style>
  .guidance {
    color: #ebfff8;
    background: #103a37;
    border-radius: 0.72rem;
    overflow: hidden;
  }
  .cue {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.8rem 0.85rem 0.35rem;
    line-height: 1.28;
  }
  .cue svg {
    width: 29px;
    height: 29px;
    stroke: #80f5d1;
    stroke-width: 2;
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex: none;
  }
  strong,
  span {
    display: block;
  }
  strong {
    font-weight: 620;
    font-size: 1.02rem;
  }
  span {
    margin-top: 0.2rem;
    color: #c0e8df;
    font-size: 0.86rem;
  }
  .steps {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  button {
    display: grid;
    place-items: center;
    min-height: 44px;
    width: 54px;
    background: none;
    border: 0;
    color: inherit;
    cursor: pointer;
  }
  button:first-child {
    transform: rotate(180deg);
  }
  button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  small {
    font-size: 0.77rem;
    color: #b9dcd5;
    font-variant-numeric: tabular-nums;
  }
  em {
    margin-left: 0.25em;
    font-style: normal;
    color: #ffdc95;
  }
  .progress {
    height: 3px;
    background: #71edce;
  }
</style>
