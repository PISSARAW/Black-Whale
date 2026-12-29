<script lang="ts">
  import { afterNavigate } from '$app/navigation'
  import type { Snippet } from 'svelte'
  import { link } from '$lib/i18n'
  import { recapPath } from '$lib/reading/storylines'
  import Icon from '../../theories/workspace/Icon.svelte'
  import Portrait from '../../theories/workspace/Portrait.svelte'
  import type { Entry } from './entries'

  let {
    fr,
    chapter,
    focus,
    previous,
    previousUrl,
    collapse,
    children,
  }: {
    fr: boolean
    chapter: number
    focus?: Entry
    previous?: Entry
    previousUrl?: string
    collapse: () => void
    children: Snippet
  } = $props()

  const menuLabel = $derived(fr ? 'Autres repères' : 'More references')
  let open = $state(false)
  let more = $state<HTMLButtonElement>()
  let menu = $state<HTMLDivElement>()
  function outside(event: Event) {
    if (event.target instanceof Node && !menu?.contains(event.target)) open = false
  }
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      open = false
      more?.focus()
    }
  }
  afterNavigate(() => {
    open = false
  })
</script>

<svelte:window onkeydown={escape} onpointerdown={outside} onfocusin={outside} />
<aside class="bw-panel references" aria-label={fr ? 'Repères de l’intrigue' : 'Story references'}>
  <div class="panehead">
    <h2>{fr ? 'Repères' : 'References'}</h2>
    {#if focus}
      <a class="thread" href={$link(recapPath(focus.story, chapter))}>{focus.thread}</a>
    {/if}
    <div class="reference-menu" bind:this={menu}>
      <button
        class="bw-small"
        aria-label={menuLabel}
        title={menuLabel}
        aria-expanded={open}
        bind:this={more}
        onclick={() => (open = !open)}><Icon name="more" size={21} /></button
      >
      {#if open}
        <div class="popover guides">{@render children()}</div>
      {/if}
    </div>
    <button
      class="bw-small"
      aria-label={fr ? 'Masquer les repères' : 'Hide references'}
      onclick={collapse}><Icon name="collapseRight" size={17} /></button
    >
  </div>
  {#if focus}
    {@const info = focus.journal}
    <div class="person">
      {#if info.actor}<Portrait actor={info.actor} size={38} />{/if}
      <div class="identity">
        <div class="reference-name">
          <strong>{info.person || focus.title}</strong><small>Ch. {focus.number}</small>
        </div>
        {#if info.role}<small>{info.role}</small>{/if}
      </div>
    </div>
    {#if info.place}
      <div class="where"><Icon name="pin" size={16} />{info.place}</div>
    {/if}
    {#if previous && previousUrl}
      <a class="previous" href={previousUrl}>
        <span>Ch. {previous.number}</span><strong>{previous.journal.reference}</strong><Icon
          name="right"
          size={15}
        />
      </a>
    {/if}
  {:else}
    <p>
      {fr
        ? 'Ouvrez une entrée du journal pour retrouver ses repères.'
        : 'Open a log entry to see its references.'}
    </p>
  {/if}
</aside>
