<script lang="ts">
  import type { Marker } from '$lib/voyage/hatsu/bayPicking'

  let {
    markers,
    label,
    hovered,
    use,
    showRings = true,
  }: {
    markers: Marker<string>[]
    label: (id: string) => string
    hovered?: string
    showRings?: boolean
    use: (id: string) => void
  } = $props()
</script>

{#each markers as marker (marker.id)}
  <button
    class:always={showRings}
    class:pointed={marker.id === hovered}
    style:left={`${marker.x}%`}
    style:top={`${marker.y}%`}
    type="button"
    data-scene-target={marker.id}
    aria-label={label(marker.id)}
    onclick={() => use(marker.id)}
  >
    <span class="ring" aria-hidden="true"></span>
    <span class="hint" aria-hidden="true">{label(marker.id)}</span>
  </button>
{/each}

<style>
  button {
    pointer-events: none;
    position: absolute;
    z-index: 1;
    width: 44px;
    height: 44px;
    transform: translate(-50%, -50%);
    display: grid;
    place-items: center;
    background: transparent;
    border: 0;
    padding: 0;
    color: #ffe2af;
  }
  .ring {
    visibility: hidden;
    width: 18px;
    height: 18px;
    border: 1px solid currentColor;
    border-radius: 50%;
    box-shadow:
      0 0 0 3px #101c20a6,
      inset 0 0 0 2px #101c2080;
  }
  button.pointed,
  button:focus-visible {
    color: #fff;
    z-index: 2;
  }
  button.always .ring,
  button.pointed .ring,
  button:focus-visible .ring {
    visibility: visible;
  }
  button.pointed .ring,
  button:focus-visible .ring {
    box-shadow: 0 0 0 3px #27585d;
    background: #d3fff345;
  }
  .hint {
    display: none;
    position: absolute;
    top: calc(100% - 5px);
    left: 50%;
    transform: translateX(-50%);
    padding: 0.35rem 0.55rem;
    color: #e8dfd3;
    background: #081519f2;
    width: max-content;
    max-width: min(15rem, 55vw);
    text-wrap: balance;
    font: 0.78rem/1.2 sans-serif;
  }
  button.pointed .hint,
  button:focus-visible .hint {
    display: block;
  }
</style>
