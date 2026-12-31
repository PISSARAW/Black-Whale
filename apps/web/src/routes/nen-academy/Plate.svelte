<script lang="ts">
  import { link } from '$lib/i18n'
  import type { PageData } from './$types'
  import Mark from './Mark.svelte'
  export let index: number
  export let fr: boolean
  export let groups: PageData['lessons'][number]['groups']
  import Model from './Model.svelte'
  export let pick: (i: number) => void
  let selected = [1, 2][index] ?? 0
  let actor = 0
  let interactive = false,
    visible = false,
    split = false
  export function compare() {
    split = true
    zoom.showModal()
  }
  function toggle() {
    interactive = !interactive
    visible = false
  }
  let zoom: HTMLDialogElement
  $: options = groups[actor]
  $: current = options[selected]
  $: title = fr ? 'Agrandir la vue' : 'Enlarge view'
  $: portraits = index === 3 && !!current.id
  $: ship = index === 7 || index === 8
  $: description = portraits
    ? current.fighter + ' · ' + current.note
    : [current.fighter, current.label, current.note].filter(Boolean).join(' · ')
</script>

<figure class="plate" class:ship>
  {#if current.src}
    <div class="stage" class:perimeter={current.pose === 'en'}>
      <img
        hidden={visible}
        class="drawing"
        src={current.src}
        alt={description}
        fetchpriority="high"
      />
    </div>
    {#if interactive && current.id}
      <Model bind:visible id={current.id} pose={current.pose} {fr} />
    {/if}
    {#if groups.length > 1}
      <label class="picker">
        <span>{current.fighter}</span><Mark name="down" size={16} />
        <select bind:value={actor} aria-label={fr ? 'Combattant de Clash' : 'Clash fighter'}>
          {#each groups as group, i (group[0].id)}
            <option value={i}>{group[0].fighter}</option>
          {/each}
        </select>
      </label>
    {:else}
      <span class="credit">{current.fighter}</span>
    {/if}
    <button class="expand dimension" aria-pressed={interactive} on:click={toggle}>3D</button>
    <button
      class="expand"
      aria-label={title}
      {title}
      aria-haspopup="dialog"
      on:click={() => {
        split = false
        zoom.showModal()
      }}
    >
      <Mark name="enlarge" size={18} />
    </button>
  {:else}
    <div class="symbol"><Mark name="affinity" size={90} /></div>
  {/if}
  <figcaption>
    {#if options.length > 1 || index === 3 || index === 7 || index === 9}
      <div role="group" class:portraits aria-label={fr ? 'Comparer' : 'Compare'}>
        {#each options as option, i (option.label)}
          <button
            aria-pressed={i === selected}
            title={option.label}
            on:click={() => {
              selected = i
              pick(i)
            }}
          >
            {#if portraits}<img src={option.thumb} alt={option.label} />{:else}{option.label}{/if}
          </button>
        {/each}
      </div>
    {/if}
    <span aria-live="polite">{current.note}</span>
  </figcaption>
</figure>
<dialog
  class="lightbox"
  class:ship
  class:paired={split}
  aria-label={split ? 'Ten / Ren' : current.fighter + ' · ' + current.label}
  bind:this={zoom}
>
  {#if split}
    {#if groups.length > 1}
      <label class="picker">
        <span>{current.fighter}</span><Mark name="down" size={16} />
        <select bind:value={actor} aria-label={fr ? 'Comparer un combattant' : 'Compare a fighter'}>
          {#each groups as group, i (group[0].id)}
            <option value={i}>{group[0].fighter}</option>
          {/each}
        </select>
      </label>
    {/if}
    <div class="comparison">
      {#each options.slice(1, 3) as pose (pose.label)}
        <section>
          <strong>{pose.fighter} · {pose.label}</strong>
          <img src={pose.src} alt={pose.label} />
          <p>{pose.note}</p>
        </section>
      {/each}
    </div>
  {:else if current.src}
    <div class="stage" class:perimeter={current.pose === 'en'}>
      <img src={current.src} alt={description} />
    </div>
    {#if index === 0}<button class="compare" on:click={() => (split = true)}>Ten / Ren</button>{/if}
    <div class="caption">
      <strong>{current.fighter}{portraits ? '' : ' · ' + current.label}</strong>
      {#if current.id !== 'gon'}<a href={$link('/clash/' + current.id)}
          >{fr ? 'Fiche Clash' : 'Clash guide'} →</a
        >{/if}
    </div>
  {/if}
  <button class="expand" aria-label={fr ? 'Fermer' : 'Close'} on:click={() => zoom.close()}
    ><Mark name="close" /></button
  >
</dialog>

<style>
  .plate,
  .lightbox {
    --scenery: url('/nen-academy/clash/arena.webp');
    position: relative;
    isolation: isolate;
    min-width: 0;
    overflow: hidden;
    background: #101923;
  }
  .ship {
    --scenery: url('/photos/timeline/vvip-corridor.webp');
  }
  .plate::before,
  .lightbox::before {
    content: '';
    position: absolute;
    inset: -10px;
    z-index: -2;
    background: var(--scenery) center 44% / cover;
    filter: blur(4px) brightness(0.46) saturate(0.6);
  }
  .plate::after,
  .lightbox::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: -1;
    background:
      linear-gradient(0deg, #070a0c 0%, #070a0cde 9%, transparent 34%),
      linear-gradient(to left, #070a0c, transparent 11%),
      linear-gradient(160deg, #080b0f66, transparent 38%);
  }
  .symbol,
  .stage {
    display: grid;
    place-items: center;
    position: absolute;
    inset: 0;
    z-index: -1;
    color: var(--gold);
    background: radial-gradient(ellipse at 50% 48%, #6695b633, transparent 68%);
  }
  .stage {
    container-type: size;
  }
  .stage img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: contain;
    mask-image: linear-gradient(to right, transparent, #000 9% 91%, transparent);
  }
  .stage .drawing {
    width: min(125cqh, 115%);
    max-width: none;
    height: 100%;
    object-fit: cover;
    object-position: 50% 14%;
    mask-image: linear-gradient(to right, transparent, #000 16% 84%, transparent);
  }
  .perimeter::before,
  .perimeter::after {
    content: '';
    position: absolute;
    width: 86%;
    height: 88%;
    border: 1px solid #7ae4ff;
    border-radius: 50%;
    box-shadow:
      inset 0 0 42px #58c8ff99,
      0 0 18px #4ab6f477;
    background: #3091bd33;
  }
  .perimeter::after {
    height: 28%;
    border-width: 2px;
    top: 56%;
    background: none;
  }
  .picker,
  .credit,
  .expand {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    position: absolute;
    top: 16px;
    left: 20px;
    color: white;
    min-height: 44px;
    font: 600 0.94rem var(--font-sans);
    text-shadow: 0 1px 5px #000;
  }
  .expand,
  .picker {
    border: 1px solid #ffffff47;
    background: #070a0caa;
    border-radius: 5px;
  }
  .picker {
    padding: 0 14px;
  }
  .picker select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
    font-size: 16px;
  }
  .picker:focus-within {
    outline: 2px solid var(--gold);
    outline-offset: 3px;
  }
  .expand {
    left: auto;
    right: 20px;
    width: 44px;
  }
  .expand:hover,
  .picker:hover {
    background: #12191f;
  }
  figcaption {
    position: absolute;
    bottom: clamp(18px, 3.8vh, 48px);
    left: 0;
    right: 0;
    display: grid;
    justify-items: center;
    gap: 12px;
    padding: 0 12px;
    color: white;
    text-align: center;
  }
  figcaption div {
    display: flex;
    max-width: 100%;
    background: #090c0ff5;
    box-shadow: 0 2px 14px #0008;
    border: 1px solid #ffffff4d;
    border-radius: 4px;
    padding: 3px;
  }
  figcaption button {
    flex: 1 1 auto;
    padding: 0 clamp(14px, 1.9vw, 36px);
    min-height: 40px;
    font-weight: 700;
    font-size: 0.94rem;
    border-radius: 2px;
    color: #e1e2de;
  }
  .portraits button {
    padding: 0;
    width: clamp(42px, 5vw, 62px);
  }
  .portraits img {
    width: 100%;
    height: clamp(40px, 6vh, 52px);
    object-fit: cover;
    object-position: 50% 14%;
  }
  figcaption button:hover {
    color: var(--gold);
  }
  figcaption button[aria-pressed='true'] {
    background: var(--surface-paper);
    color: #110f0b;
  }
  figcaption span {
    font-size: 0.92rem;
    font-weight: 600;
    line-height: 1.45;
    text-shadow: 0 1px 5px #000;
    text-wrap: balance;
  }
  dialog.lightbox {
    position: fixed;
    padding: 0;
    width: min(96vw, 94dvh);
    max-height: 94dvh;
    height: min(96vw, 94dvh);
    border: none;
  }
  /* Keep the image frame in flow so WebKit can size the dialog from its content. */
  .lightbox .stage {
    position: relative;
    aspect-ratio: 1;
  }
  .lightbox::after {
    background: linear-gradient(0deg, #070a0c, transparent 22%);
  }
  .caption {
    position: absolute;
    bottom: 16px;
    left: 16px;
    right: 16px;
    display: flex;
    justify-content: space-between;
    font-size: clamp(0.8rem, 2vw, 1.06rem);
  }
  .caption a {
    color: var(--gold);
  }
  @media (max-width: 850px) {
    .plate {
      height: clamp(196px, min(33svh, 100svh - 580px), 350px);
    }
    .plate::after {
      background: linear-gradient(0deg, #070a0c 0%, #070a0cba 13%, transparent 46%);
    }
    .expand,
    .picker,
    .credit {
      top: 10px;
      left: 12px;
      min-height: 40px;
      font-size: 0.81rem;
      gap: 4px;
    }
    .picker {
      padding: 0 9px;
    }
    .expand {
      left: auto;
      right: 12px;
      width: 40px;
    }
    figcaption {
      bottom: 6px;
      gap: 7px;
      padding: 0 10px;
    }
    figcaption div {
      padding: 2px;
    }
    figcaption button {
      font-size: 0.85rem;
      padding: 0 clamp(9px, 3.3vw, 24px);
      min-height: 38px;
    }
    figcaption span {
      font-size: 0.8rem;
    }
    .stage .drawing {
      width: min(106cqh, 115%);
    }
  }
  @media (min-width: 540px) and (max-width: 850px) {
    .plate {
      height: clamp(260px, 45svh, 510px);
    }
  }
  @media (max-width: 360px) {
    .picker {
      padding: 0 6px;
      left: 8px;
      font-size: 0.755rem;
    }
  }
  @media (max-width: 540px) and (max-height: 700px), (max-width: 539px) and (max-height: 740px) {
    .plate {
      height: clamp(166px, 26svh, 181px);
    }
    figcaption {
      gap: 4px;
    }
    figcaption span {
      font-size: 0.75rem;
      line-height: 1.22;
    }
  }

  .expand.dimension {
    right: 74px;
  }
  .dimension[aria-pressed='true'] {
    color: var(--gold);
    border-color: currentColor;
  }
  dialog.lightbox.paired {
    width: min(96vw, 1100px);
    height: auto;
    overflow-y: auto;
  }
  .comparison {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    text-align: center;
  }
  .comparison section {
    padding: 72px 0 16px;
  }
  .comparison section + section {
    border-left: 1px solid #fff3;
  }
  .comparison img {
    display: block;
    width: 100%;
    height: min(55dvh, 52vw);
    object-fit: contain;
  }
  .comparison p {
    font-size: clamp(0.85rem, 1.3vw, 1.1rem);
    padding: 0 12px;
    text-wrap: balance;
  }
  .comparison strong {
    color: var(--gold);
  }
  .compare {
    position: absolute;
    top: 12px;
    left: 12px;
    min-height: 44px;
    background: #070a0caa;
    border: 1px solid #fff4;
    padding: 0 12px;
  }
  @media (max-width: 850px) {
    .expand.dimension {
      right: 60px;
    }
  }
</style>
