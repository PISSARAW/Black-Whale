<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { tourStick } from './tourStick.svelte'
  import { STICK_RADIUS, STICK_RIM } from '$lib/tour/navigation'
  let { joystick, label }: { joystick: ReturnType<typeof tourStick>; label: string } = $props()
  const stick = $derived(joystick.stick)
  onDestroy(() => {
    if (joystick.finger !== null) joystick.reset()
  })
</script>

<div
  bind:this={joystick.base}
  role="application"
  aria-label={label}
  ontouchstart={joystick.gripStick}
  ontouchmove={joystick.dragStick}
  ontouchend={joystick.dropStick}
  ontouchcancel={joystick.dropStick}
  class="absolute bottom-4 left-4 h-28 w-28 touch-none rounded-full border bg-[#050505]/40 transition-colors"
  style:border-color={joystick.push > STICK_RIM ? 'rgb(255 215 0 / 0.9)' : 'rgb(255 215 0 / 0.35)'}
>
  <span
    class="pointer-events-none absolute block h-11 w-11 rounded-full border border-[#FFD700]/70 bg-[#FFD700]/25"
    style:left={`calc(50% + ${(stick?.[0] ?? 0) * STICK_RADIUS - 22}px)`}
    style:top={`calc(50% + ${-(stick?.[1] ?? 0) * STICK_RADIUS - 22}px)`}
  ></span>
</div>
