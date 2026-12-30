<script lang="ts">
  import type { Snippet } from 'svelte'
  import { locale } from '$lib/i18n'
  import Icon from './Icon.svelte'
  import Landscape from './Landscape.svelte'
  import DisplayOptions from './DisplayOptions.svelte'
  import { settings } from './preferences'
  import './workspace.css'

  let {
    view,
    href,
    children,
  }: {
    view: 'mysteries' | 'backtest'
    href: string
    children: Snippet
  } = $props()
  const earth = $derived($settings.scene === 'earth')
</script>

<div class="bw-workspace" data-archive-view={view} class:night={$settings.night} class:earth>
  <Landscape {earth} />
  <div class="bw-width">
    <div class="bw-tools">
      <a class="bw-pill bw-more" {href}
        ><Icon name="back" />{$locale === 'fr' ? 'Théories de fans' : 'Fan theories'}</a
      >
      <DisplayOptions />
    </div>
    <div class="bw-content bw-detail">{@render children()}</div>
  </div>
</div>

<style>
  .bw-workspace :global(.bw-landscape) {
    position: fixed;
    top: var(--header-height);
  }
  .bw-width {
    max-width: 1160px;
  }
  [data-archive-view='backtest'] .bw-width {
    max-width: 1000px;
  }
  .bw-workspace .bw-tools {
    display: flex;
    justify-content: space-between;
  }
  .bw-detail {
    font: 400 16px/1.58 var(--font-sans);
    overflow-wrap: anywhere;
  }
  .bw-detail :global(h1) {
    font: 710 clamp(29px, 3.8vw, 46px)/1.12 var(--font-sans);
    letter-spacing: -0.04em;
    margin: 8px 0 12px;
    color: var(--ink);
    text-wrap: balance;
  }
  .bw-detail :global(p) {
    color: var(--copy);
    margin: 0;
  }
</style>
