<script lang="ts">
  import type { FightState } from '@black-whale/clash/types'
  import { duelImage } from '$lib/fighting/duelStill'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import { fighterAuraColour } from '@black-whale/clash/auraColours'
  import FaceOff from './FaceOff.svelte'
  export let state: FightState
  export let language: 'fr' | 'en'
  function mountFrame(node: HTMLDivElement) {
    const frame = duelImage(state)
    if (frame) node.append(frame)
  }
</script>

<div
  class="matchup"
  style:--left={fighterAuraColour(state.player.id)}
  style:--right={fighterAuraColour(state.opponent.id)}
>
  <div class="still" use:mountFrame></div>
  <FaceOff confirmed />
  <div class="sides">
    <strong>{fighterDefinition(state.player.id).name}</strong>
    <strong>{fighterDefinition(state.opponent.id).name}</strong>
  </div>
  <p role="status">{language === 'fr' ? 'Entrée en scène…' : 'Entering the arena…'}</p>
</div>

<style>
  .matchup {
    position: absolute;
    inset: 36px 0 52px;
    isolation: isolate;
    overflow: hidden;
    background: linear-gradient(104deg, var(--left), #0f2338 48%, var(--right));
  }
  .still,
  .still :global(canvas) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .still:after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(0deg, #061321 0%, transparent 34%),
      repeating-conic-gradient(
        from 6deg at 50% 50%,
        transparent 0deg 5deg,
        #fff1ad32 5.2deg,
        transparent 5.4deg 8deg
      );
    mask-image: radial-gradient(ellipse, transparent 16%, black 78%);
  }
  .sides {
    position: absolute;
    inset: auto 0 13%;
    display: flex;
    justify-content: space-between;
    color: #fffae5;
    transform: rotate(-3deg);
    text-align: center;
  }
  .sides strong {
    width: 47%;
    text-transform: uppercase;
    font:
      italic 700 clamp(1.35rem, 5vw, 7.5rem)/1 'Barlow Condensed',
      sans-serif;
    paint-order: stroke;
    -webkit-text-stroke: 0.09em #04101e;
    text-shadow: 0.05em 0.06em #040711;
  }
  .matchup p {
    position: absolute;
    inset: auto 0 1.5%;
    text-align: center;
    font-size: 0.88rem;
    text-shadow: 0 2px 3px #020711;
  }
  .matchup :global(.face-off.confirmed .versus) {
    width: min(27%, 43vh);
  }
</style>
