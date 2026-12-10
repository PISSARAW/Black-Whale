<script lang="ts">
  import type { Control } from './three/exploration'
  let {
    press,
    release,
  }: {
    press: (event: PointerEvent & { currentTarget: HTMLButtonElement }, control: Control) => void
    release: (event: PointerEvent) => void
  } = $props()

  const pad: { control: Control; symbol: string; label: string }[] = [
    { control: 'forward', symbol: '↑', label: 'Avancer' },
    { control: 'left', symbol: '←', label: 'Marcher à gauche' },
    { control: 'back', symbol: '↓', label: 'Reculer' },
    { control: 'right', symbol: '→', label: 'Marcher à droite' },
  ]
</script>

<div class="direction-pad" role="group" aria-label="Déplacement tactile">
  {#each pad as button (button.control)}
    <button
      type="button"
      class={button.control}
      aria-label={button.label}
      onpointerdown={(event) => press(event, button.control)}
      onpointerup={release}
      onpointercancel={release}
      onlostpointercapture={release}>{button.symbol}</button
    >
  {/each}
</div>
