<script lang="ts">
  import type { ScreenPoint } from './hatsuInteractions'

  let { center, radius }: { center: ScreenPoint; radius: number } = $props()
</script>

<div
  class="flare"
  aria-hidden="true"
  style:left={`${center.x - radius}px`}
  style:top={`${center.y - radius}px`}
  style:--radius={`${radius}px`}
></div>

<style>
  :global(.world-effect.kind-pain-armour[data-hatsu-ui]),
  :global(.world-effect.kind-sun-flare[data-hatsu-ui]) {
    z-index: 101;
  }

  .flare {
    position: absolute;
    width: calc(2 * var(--radius));
    aspect-ratio: 1;
    border-radius: 50%;
    pointer-events: none;
    background: radial-gradient(
      circle,
      #fff5c3 0%,
      #ffc04a 9%,
      #ff8b38a0 22%,
      #cc351e30 43%,
      transparent 69%
    );
    animation: release 1.65s ease-out both;
  }

  @keyframes release {
    0% {
      opacity: 0;
      scale: 0.16;
    }
    20% {
      opacity: 0.9;
      scale: 0.62;
    }
    42% {
      opacity: 0.74;
      scale: 1;
    }
    100% {
      opacity: 0;
      scale: 1.08;
    }
  }

  @keyframes fade {
    from {
      opacity: 0.64;
    }
    to {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .flare {
      animation: fade 1.65s both;
      scale: 0.8;
    }
  }
</style>
