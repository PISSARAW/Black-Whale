<script lang="ts">
  import { onMount } from 'svelte'
  import { names, type Profile } from './model'
  export let fr: boolean
  export let profile: Profile
  let canvas: HTMLCanvasElement
  let type = -1,
    guess = -1,
    angle = 0
  let draw: ((type: number, angle: number) => void) | undefined
  $: effects = fr
    ? [
        'Le volume augmente',
        'Le goût devient sucré',
        'Des impuretés apparaissent',
        'Une autre réaction, ici des anneaux lumineux',
        'La feuille se déplace',
        'La couleur change',
      ]
    : [
        'Volume rises',
        'Taste becomes sweet',
        'Particles appear',
        'Another reaction, here luminous rings',
        'The leaf moves',
        'Colour changes',
      ]
  onMount(() => {
    let disposed = false,
      cleanup = () => {}
    import('./glass')
      .then(({ glass }) => {
        if (disposed) return
        const scene = glass(canvas)
        draw = scene.draw
        cleanup = scene.dispose
      })
      .catch(() => (canvas.hidden = true))
    return () => {
      disposed = true
      cleanup()
    }
  })
  $: draw?.(type, angle)
</script>

<section id="divination">
  <small>{fr ? 'Divination de l’eau' : 'Water divination'}</small>
  <h2>{fr ? 'Lis la réaction' : 'Read the reaction'}</h2>
  <canvas
    bind:this={canvas}
    width="520"
    height="300"
    aria-label={fr ? 'Verre et feuille' : 'Glass and leaf'}
  ></canvas>
  <label
    >{fr ? 'Rotation' : 'Rotate'}<input
      type="range"
      min="-180"
      max="180"
      bind:value={angle}
    /></label
  >
  <button
    on:click={() => {
      type = (type + 1 + Math.floor(Math.random() * (type < 0 ? 6 : 5))) % 6
      guess = -1
    }}>{fr ? 'Simuler Ren' : 'Simulate Ren'}</button
  >
  {#if type >= 0}<p>{effects[type]}</p>
    <label
      >{fr ? 'Quelle catégorie ?' : 'Which type?'}<select bind:value={guess}
        ><option value={-1}>—</option>{#each names(fr) as name, i (name)}<option value={i}
            >{name}</option
          >{/each}</select
      ></label
    >
    {#if guess === type}<button
        on:click={() => {
          profile.native = type
          profile.lean = 0
        }}>{fr ? 'Correct · Appliquer au profil' : 'Correct · Apply to profile'}</button
      >
    {:else if guess >= 0}<p>
        {fr
          ? 'Réessaie. Pour ce choix, tu observerais plutôt'
          : 'Try again. For that type you would observe'} · {effects[guess]}
      </p>{/if}{/if}
</section>

<style>
  #divination {
    scroll-margin-top: calc(var(--header-height) + var(--bar) + 10px);
  }
  canvas {
    width: 100%;
  }
</style>
