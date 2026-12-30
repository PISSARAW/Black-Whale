<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { artPath, posePath, type Library } from './model'
  import Icon from './Icon.svelte'
  import type { PageData } from './$types'
  import Panel from './Panel.svelte'
  let { index, plan }: { index: Library; plan: PageData['plan'] } = $props()
  const fr = $derived($locale === 'fr')
  let group = $state('')
  const all = $derived(fr ? 'Tous les dossiers' : 'All topics')
  const title = $derived(index.groups.find((g) => g.id === group)?.title ?? all)
  const folders = $derived(index.folders.filter((f) => group === 'all' || group === f.group.id))
</script>

<div class="aq-heading">
  <h2>{fr ? 'Par thème' : 'Browse by topic'}</h2>
  <button class="aq-inline" onclick={() => (group = 'all')}
    >{all}<Icon name="arrow" size={17} /></button
  >
</div>
<div class="tiles">
  {#each index.groups as g (g.id)}
    <button class="tile" onclick={() => (group = g.id)} aria-haspopup="dialog">
      <img src={artPath(g.art[0])} alt="" />
      {#if g.art[1]}<img src={posePath(g.art[1])} class="pose" alt="" />{/if}
      {#if g.id === 'maps' && plan}
        <svg class="map" aria-hidden="true" viewBox="0 0 800 800" fill="none">
          <path d={plan.fixtures} stroke="#dbba70" stroke-width="2.5" fill="#dbba7015" />
          <path d={plan.walls} stroke="#fff9e6" stroke-width="5" />
        </svg>
      {/if}
      <strong>{g.title}</strong>
    </button>
  {/each}
</div>
{#if group}
  <Panel {title} close={() => (group = '')}>
    {#each folders as folder (folder.slug)}
      <a href={$link(folder.path)}>
        <img alt="" src={artPath(folder.art[0])} loading="lazy" />
        <span
          >{folder.title}<small
            >{folder.rows.length} {folder.rows.length === 1 ? 'question' : 'questions'}</small
          ></span
        ><Icon name="next" />
      </a>
    {/each}
  </Panel>
{/if}

<style>
  .aq-heading {
    margin-top: 28px;
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 12px;
  }
  .tile {
    min-height: 145px;
    aspect-ratio: 1.26;
    position: relative;
    isolation: isolate;
    border-radius: 10px;
    overflow: hidden;
    text-align: left;
    background: #18242d;
    display: flex;
    align-items: end;
    width: 100%;
    padding: 14px;
  }
  .tile img,
  .tile:after {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -3;
  }
  .tile .pose {
    object-fit: contain;
    inset: auto 0 auto auto;
    top: -2%;
    height: 128%;
    width: 100%;
    object-position: center top;
    z-index: -2;
    filter: drop-shadow(1px 3px 6px #0009);
  }
  .tile:after {
    content: '';
    z-index: -1;
    background: linear-gradient(180deg, #0b131921 18%, #050a0e17 38%, #04090fe8 92%);
    box-shadow: inset 0 0 0 1px #ffffff26;
    border-radius: inherit;
  }
  .tile:hover:after {
    box-shadow: inset 0 0 0 1px var(--aq-gold);
  }
  .map {
    position: absolute;
    width: 116%;
    inset: -28% -8% auto;
    transform: rotate(-13deg);
    opacity: 0.88;
    mix-blend-mode: screen;
    z-index: -2;
  }
  strong {
    font: 700 clamp(14px, 1.15vw, 17px)/1.3 var(--font-sans);
    text-shadow: 0 2px 6px #000;
    letter-spacing: -0.02em;
  }
  a {
    display: flex;
    align-items: center;
    gap: 14px;
    border-bottom: 1px solid var(--aq-line);
    padding: 13px 0;
    font-weight: 600;
  }
  a img {
    width: 72px;
    height: 53px;
    object-fit: cover;
    border-radius: 5px;
  }
  span {
    flex: 1;
  }
  small {
    display: block;
    color: var(--aq-muted);
    font-weight: 400;
    margin-top: 3px;
  }
  @media (prefers-reduced-motion: no-preference) {
    .tile img {
      transition: transform 0.32s ease;
    }
    .tile:hover img {
      transform: scale(1.055);
    }
  }
  @media (max-width: 1050px) {
    .tiles {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .tile {
      aspect-ratio: 1.9;
      min-height: 115px;
    }
  }
  @media (max-width: 640px) {
    .aq-heading {
      margin-top: 16px;
    }
    .tiles {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
    }
    .tile {
      aspect-ratio: 1.68;
      min-height: 94px;
      padding: 10px;
    }
    a {
      font-size: 14px;
    }
    a img {
      width: 58px;
    }
  }
</style>
