<script lang="ts">
  import { locale } from '$lib/i18n'
  import { page } from '$app/state'
  import { goto } from '$app/navigation'
  import { tick } from 'svelte'
  import { panelTabs, type Panel, type WorkspaceKey } from './panels'
  import Icon from './Icon.svelte'
  import './panel.css'

  let {
    reference,
    active,
    back,
    content,
    title,
  }: {
    reference: WorkspaceKey
    active: string
    back: string
    content: Panel
    title: string
  } = $props()
  const tabs = $derived(panelTabs(reference))
  const fr = $derived($locale === 'fr')
  const label = $derived(tabs.find((tab) => tab.id === active)?.[$locale] ?? title)
  const backLabel = $derived(
    reference === 'register'
      ? fr
        ? 'Retour aux dossiers'
        : 'Back to topics'
      : reference === 'dossier-sources'
        ? fr
          ? 'Retour au carnet'
          : 'Back to notebook'
        : fr
          ? 'Retour à l’arène'
          : 'Back to arena',
  )
  let body: HTMLDivElement
  let bar: HTMLElement
  let navigation: HTMLElement
  async function position(hash: string) {
    await tick()
    if (!body?.isConnected) return
    const target = document.getElementById(hash)
    const tab = navigation?.querySelector<HTMLElement>('[aria-current="page"]')
    if (tab) navigation.scrollLeft = tab.offsetLeft - (navigation.clientWidth - tab.offsetWidth) / 2
    body.scrollTop = 0
    if (target && body.contains(target) && hash !== active) {
      body.scrollTop = target.getBoundingClientRect().top - body.getBoundingClientRect().top
    }
    if (!bar.contains(document.activeElement)) body.focus({ preventScroll: true })
  }
  $effect(() => {
    void position(page.url.hash.slice(1))
  })
</script>

<section class="bw-panel bw-sheet" aria-label={title}>
  <header class="bw-bar" bind:this={bar}>
    <a
      class="bw-small"
      aria-label={backLabel}
      title={backLabel}
      href={back}
      data-sveltekit-noscroll
    >
      <Icon name="back" size={19} />
    </a>
    <h1>{title}</h1>
    <nav bind:this={navigation} aria-label={title}>
      {#each tabs as tab (tab.id)}
        <a
          href={'#' + tab.id}
          aria-current={tab.id === active ? 'page' : undefined}
          data-sveltekit-noscroll>{tab[$locale]}</a
        >
      {/each}
    </nav>
    <label class="bw-switch">
      <span>{label}</span>
      {#if tabs.length > 1}
        <Icon name="down" size={16} />
        <select
          aria-label="Section"
          value={active}
          onchange={(e) =>
            void goto('#' + e.currentTarget.value, { noScroll: true, keepFocus: true })}
        >
          {#each tabs as tab (tab.id)}
            <option value={tab.id}>{tab[$locale]}</option>
          {/each}
        </select>
      {/if}
    </label>
  </header>
  <div class="bw-detail" role="region" aria-label={label} tabindex="-1" bind:this={body}>
    {@render content(active)}
  </div>
</section>
