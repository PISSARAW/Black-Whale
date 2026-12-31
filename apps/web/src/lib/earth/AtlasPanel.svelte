<script lang="ts">
  import type { Atlas, Pose } from './types'
  import type { Bundle } from './journey/bundle.server'
  import type { LayerMode } from './nature/client'
  import type { Viewer } from './viewer'
  import type { Entry } from './urban/powers.server'
  export let atlas: Atlas
  export let pose: Pose
  export let journey: Bundle
  export let viewer: Viewer | undefined
  export let unavailable: boolean
  export let locate: (id: string) => void
  export let enter: (entry: Entry) => void
  export let cap: number | null
  export let canExplore: boolean
  export let faunaLimit: number
  export let exploreFauna: () => void
  export let storyOpen: boolean
  export let plansOpen: boolean
  export let panel: HTMLDivElement
  export let menu: boolean
  export let layer: LayerMode
  const fr = atlas.fr
  const tr = (en: string, french: string) => (fr ? french : en)
  $: paths = journey.trails ?? []
  import { earthTheoryLink } from '../earthTheory'
  import Model from './Model.svelte'
  import Stories from './history/Stories.svelte'
  import Explorer from './journey/Explorer.svelte'
  import { panelFocus } from './access/focus'
  import Tools from './access/Tools.svelte'
  $: theoryLink = earthTheoryLink(fr, cap)
</script>

<div class="panel" bind:this={panel} hidden={!menu} use:panelFocus={menu} id="earth-panel">
  <div class="bar">
    <h1>
      {storyOpen
        ? tr('Journeys and arcs', 'Parcours et arcs')
        : plansOpen
          ? tr('Local maps', 'Plans locaux')
          : 'Hunter Earth'}
    </h1>
    <button aria-label={tr('Close panel', 'Fermer le panneau')} on:click={() => (menu = false)}>
      ×
    </button>
    <a href={(fr ? '/fr' : '') + '/earth/guide'}>{tr('Atlas guide', 'Guide de l’atlas')} ↗</a>
  </div>
  {#if canExplore && !storyOpen && !plansOpen}
    <button class="earth-theory" on:click={exploreFauna}>
      {tr('Megafauna', 'Mégafaune')} · {faunaLimit >= 359 &&
      journey.sectors.some((s) => s.id === 'sea')
        ? tr('From the Black Whale resupply point', 'Depuis le ravitaillement du Black Whale')
        : 'Mobius'}
    </button>
  {/if}
  {#if !storyOpen && !plansOpen}<Model {atlas} {pose} {cap} />{/if}
  {#if theoryLink && !storyOpen && !plansOpen}
    <a class="earth-theory" data-sveltekit-reload href={theoryLink}>
      {tr('How we reconstructed the world', 'Sur quoi repose la reconstruction du monde ?')} ↗
    </a>
  {/if}
  {#if storyOpen}
    <Stories {paths} {viewer} {atlas} active={menu} {cap} {journey} />
  {:else if plansOpen}
    <Explorer plansOnly {atlas} data={journey} {viewer} {locate} openCity={enter} />
  {:else}<Tools
      active={menu}
      props={{
        atlas,
        journey,
        viewer,
        unavailable,
        locate,
        enter,
        closePanel: () => (menu = false),
      }}
      bind:layer
    />
  {/if}
</div>

<style>
  .earth-theory {
    display: block;
    margin: 0.4rem 1rem 0.85rem;
    color: inherit;
    font-size: 0.875rem;
    text-underline-offset: 0.2em;
  }
</style>
