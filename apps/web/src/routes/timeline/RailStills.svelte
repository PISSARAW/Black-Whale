<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { highlights } from './railHighlights'
  import { markTitle, type Mark } from './voyageScale'

  let {
    frames,
    choose,
    inspect,
  }: {
    frames: ReturnType<typeof highlights>
    choose: (mark: Mark) => void
    inspect: (mark: Mark) => void
  } = $props()
</script>

{#each frames as frame (frame.mark.scene.event.id)}
  <button
    class="rail-still"
    class:face={frame.face}
    style:left={frame.center + 'px'}
    aria-label={markTitle(frame.mark, $locale)}
    onpointermove={(e) => {
      if (e.pointerType === 'mouse') inspect(frame.mark)
    }}
    onfocus={(e) => {
      if (e.currentTarget.matches(':focus-visible')) inspect(frame.mark)
    }}
    onclick={() => choose(frame.mark)}
  >
    <img src={frame.src} alt="" width="48" height="31" />
  </button>
{/each}

<style>
  .rail-still {
    position: absolute;
    top: 0;
    height: 38px;
    width: 52px;
    transform: translateX(-50%);
    padding: 0;
    background: transparent;
    border: 0;
    cursor: pointer;
    display: grid;
    place-items: center;
    z-index: 3;
  }
  .rail-still::after {
    content: '';
    position: absolute;
    bottom: -5px;
    width: 1px;
    height: 8px;
    background: var(--accent-gold);
  }
  img {
    width: 48px;
    height: 31px;
    object-fit: cover;
    border-radius: 0.23rem;
    border: 1px solid #948358;
  }
  .face img {
    width: 31px;
    border-radius: 50%;
    object-position: center 25%;
  }
  button:hover img,
  button:focus-visible img {
    outline: 2px solid var(--accent-gold-bright);
    outline-offset: 1px;
  }
</style>
