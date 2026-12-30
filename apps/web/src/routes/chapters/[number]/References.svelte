<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { citation, type Reference } from '$lib/reading/citation'
  import {
    copyCitation,
    formats,
    recordOpening,
    type CitationFormat,
  } from '$lib/analytics/citations'
  import Cite from '$lib/reading/Cite.svelte'
  import Icon from '../../questions/Icon.svelte'
  import Bookmark from '../Bookmark.svelte'

  let {
    reference,
    markdown,
    bookmark = true,
  }: {
    reference: Reference
    markdown?: string
    bookmark?: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const labels = $derived({
    text: fr ? 'Texte · YouTube' : 'Text · YouTube',
    markdown: 'Markdown',
    html: 'HTML',
    wiki: 'MediaWiki',
  })
  let ready = $state(false)
  let open = $state(false)
  let format = $state<CitationFormat>('text')
  let status = $state('')
  let field = $state<HTMLTextAreaElement>()
  const text = $derived(citation(reference, $locale, true)[format])

  onMount(() => {
    ready = true
  })
  function toggle() {
    open = !open
    status = ''
    recordOpening(reference.path, open)
  }
  async function copy() {
    status = ''
    try {
      await copyCitation(reference.path, format, text)
      status = fr ? 'Copié' : 'Copied'
    } catch {
      field?.focus()
      field?.select()
      status = fr ? 'Texte sélectionné' : 'Text selected'
    }
  }
</script>

<div class="cp-refs">
  <button
    type="button"
    class="cp-text"
    disabled={!ready}
    aria-expanded={open}
    aria-controls="cp-citation"
    onclick={toggle}
  >
    <Icon name="cite" />{fr ? 'Citer' : 'Cite'}
  </button>
  <a href={$link('/cite')}
    ><Icon name="book" />{fr
      ? 'Dossiers et index des scènes'
      : 'Research briefs and scene index'}</a
  >
  {#if markdown}
    <a href={markdown} data-sveltekit-reload>
      <Icon name="link" />{fr ? 'Fiche Markdown' : 'Markdown source'}
    </a>
  {/if}
  {#if bookmark}<Bookmark {ready} number={reference.chapters[0]} />{/if}
</div>
{#if open}
  <div id="cp-citation" class="cp-citation">
    <div>
      <select
        aria-label={fr ? 'Format de la référence' : 'Citation format'}
        bind:value={format}
        onchange={() => (status = '')}
      >
        {#each formats as key (key)}
          <option value={key}>{labels[key]}</option>
        {/each}
      </select>
      <button class="cp-text" type="button" aria-live="polite" onclick={copy}>
        <Icon name="copy" />{status || (fr ? 'Copier' : 'Copy')}
      </button>
    </div>
    <textarea
      aria-label={fr ? 'Référence' : 'Citation'}
      bind:this={field}
      readonly
      rows="4"
      value={text}></textarea>
  </div>
{:else if !ready}
  <div class="cp-static"><Cite {reference} /></div>
{/if}

<style>
  @media (scripting: enabled) {
    .cp-static {
      display: none;
    }
  }
  @media (scripting: none) {
    .cp-refs button {
      display: none;
    }
  }
</style>
