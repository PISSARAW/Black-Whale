<script lang="ts">
  import { onDestroy } from 'svelte'
  export let fr: boolean
  export let selected: number
  export let range: number
  export let guard: number
  export let cost: number
  export let pool: number
  export let award: (i: number, clean: boolean) => void
  export let art = false
  export let active = true
  let distance = 6,
    charging = false,
    clean = true
  let timeout: ReturnType<typeof setTimeout>
  let result = '',
    hit = false,
    moving = false,
    shot = 0
  $: reach = Math.min(range, [1, range, 3][selected])
  $: position = moving ? distance : 1
  $: name = (fr ? ['Pierre', 'Feuille', 'Ciseaux'] : ['Rock', 'Paper', 'Scissors'])[selected]
  $: reset([range, guard, cost, pool, selected, distance, active])
  function reset(_settings?: (number | boolean)[]) {
    clearTimeout(timeout)
    result = ''
    hit = false
    moving = false
    charging = false
  }
  function launch() {
    reset()
    if (!active || cost > pool || guard === 100) {
      result = fr
        ? 'Vérifie les effets actifs, la réserve et la part d’attaque.'
        : 'Check active effects, reserves and attack share.'
      clean = false
      return
    }
    charging = true
    moving = true
    shot = Math.min(distance, reach)
    timeout = setTimeout(resolve, 700)
  }
  function resolve() {
    charging = false
    hit = reach >= distance
    if (!hit) {
      result = fr
        ? 'Hors de portée. Il manque ' + (distance - reach) + ' m.'
        : 'Out of reach by ' + (distance - reach) + ' m.'
      clean = false
    } else if (distance < 4) {
      result = fr ? 'Touché. Essaie maintenant à 4 m ou plus.' : 'Hit. Now try at least 4 m.'
    } else {
      result = fr ? 'Cible touchée · Mission réussie' : 'Target hit · Mission complete'
      award(6, clean)
    }
  }
  onDestroy(() => clearTimeout(timeout))
</script>

<div class="range">
  <div class="strip" class:moving class:hit>
    {#if art}<img
        src={'/nen-academy/clash/gon-' + ['rock', 'paper', 'scissors'][selected] + '.webp'}
        alt="Gon"
      />{/if}
    <div class="track">
      <i style:width={Math.min(100, reach * 10) + '%'}></i>
      <b style:left={position * 10 + '%'}></b>
      {#if moving && !charging}<span style:width={shot * 10 + '%'}></span>{/if}
    </div>
  </div>
  <div class="reading">
    <strong>{name} · {reach} m</strong><span>{fr ? 'Garde' : 'Guard'} {guard}%</span><span
      >{cost} / {pool}</span
    >
  </div>
  <label
    >{fr ? 'Recul de la cible jusqu’à' : 'Target retreats to'}
    {distance} m
    <input type="range" min="2" max="10" bind:value={distance} />
  </label>
  <button on:click={launch} disabled={charging}
    >{charging
      ? fr
        ? 'En charge…'
        : 'Charging…'
      : fr
        ? 'Charger et frapper'
        : 'Charge and strike'}</button
  >
  <div class="result" role="status">
    {result || (fr ? 'Touche la cible à 4 m ou plus.' : 'Hit the target from at least 4 m.')}
  </div>
</div>

<style>
  .range {
    padding: 10px 0;
    font-size: 0.9rem;
  }
  .strip {
    height: 92px;
    position: relative;
    background: linear-gradient(90deg, #17222d, #101419);
    overflow: hidden;
    border-block: 1px solid #ffffff25;
  }
  img {
    width: 24%;
    height: 100%;
    object-fit: cover;
    object-position: center 25%;
    mask-image: linear-gradient(to right, #000 70%, transparent);
  }
  .track {
    position: absolute;
    inset: 0 6% 0 23%;
    background: repeating-linear-gradient(to right, #ffffff16 0 1px, transparent 1px 10%);
  }
  i,
  b,
  .track span {
    position: absolute;
    top: 50%;
    display: block;
  }
  i {
    height: 2px;
    background: #95e3ff;
    box-shadow: 0 0 10px 2px #41c5fa77;
  }
  b {
    width: 28px;
    height: 28px;
    border: 2px solid #ffca96;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    background: radial-gradient(#ffca96 21%, #15191d 25% 44%, #ffca96 45% 51%, #1118 54%);
  }
  .moving b {
    transition: left 0.6s ease-out;
  }
  .hit b {
    box-shadow: 0 0 16px 6px #9efcff;
  }
  .track span {
    height: 5px;
    background: white;
    box-shadow: 0 0 12px #80f5ff;
    animation: fire 0.24s ease-out;
    transform-origin: left;
  }
  @keyframes fire {
    from {
      transform: scaleX(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .track span {
      animation: none;
    }
    .moving b {
      transition: none;
    }
  }
  .reading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 6px;
    margin-block: 8px;
    font-size: 0.85rem;
  }
  .reading strong,
  .result {
    color: var(--gold);
  }
  .range label {
    display: grid;
    margin: 6px 0;
    gap: 0;
  }
  input {
    width: 100%;
    accent-color: var(--gold);
    min-height: 36px;
  }
  .range button {
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--gold);
    border-radius: 4px;
    color: var(--gold);
    font-weight: 600;
  }
  .result {
    padding-top: 6px;
  }
</style>
