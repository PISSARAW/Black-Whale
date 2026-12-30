<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { citation } from '$lib/reading/citation'
  import {
    copyCitation,
    recordOpening,
    formats,
    type CitationFormat,
  } from '$lib/analytics/citations'
  import type { Row } from '../model'
  import type { Notebook } from '../notebook.svelte'
  import Icon from '../Icon.svelte'
  import Panel from '../Panel.svelte'
  let { row, notebook }: { row: Row; notebook: Notebook } = $props()
  const fr = $derived($locale === 'fr')
  const path = $derived($link(row.href))
  const saved = $derived(notebook.book.stars.includes(row.href))
  const vote = $derived(notebook.book.votes[row.href])
  const content = $derived(
    citation({ title: row.question, path, chapters: row.chapters }, $locale, true),
  )
  const labels = $derived({
    text: fr ? 'Texte' : 'Text',
    markdown: 'Markdown',
    wiki: 'Wiki',
    html: 'HTML',
  })
  let format = $state<CitationFormat>('text')
  let mode = $state<'link' | 'citation' | null>(null)
  let status = $state('')
  let url = $state('')
  const copied = $derived(fr ? 'Copié' : 'Copied')
  const manual = $derived(
    fr ? 'Sélectionne le texte pour le copier.' : 'Select the text to copy it.',
  )
  function cite() {
    mode = 'citation'
    status = ''
    recordOpening(path, true)
  }
  async function copy() {
    status = ''
    try {
      if (mode === 'citation') await copyCitation(path, format, content[format])
      else await navigator.clipboard.writeText(url)
      status = copied
    } catch {
      status = manual
      mode ??= 'link'
    }
  }
  async function share(native: boolean) {
    url = new URL(path, location.origin).href
    status = ''
    if (native && navigator.share) {
      try {
        await navigator.share({ title: row.question, url })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    if (native) {
      mode = 'link'
      return
    }
    await copy()
  }
</script>

<div class="actions">
  <button aria-pressed={saved} onclick={() => notebook.favorite(row.href)}
    ><Icon name="star" fill={saved} />{fr ? 'Favori' : 'Bookmark'}</button
  >
  <button onclick={() => share(false)}
    ><Icon name="link" />{fr ? 'Copier le lien' : 'Copy link'}</button
  >
  <button onclick={() => share(true)}><Icon name="share" />{fr ? 'Partager' : 'Share'}</button>
  <button onclick={cite}><Icon name="cite" />{fr ? 'Citer' : 'Cite'}</button>
  {#if !mode}<span role="status">{status}</span>{/if}
</div>
<div class="vote">
  <span>{fr ? 'Cette réponse t’a aidé ?' : 'Was this helpful?'}</span>
  <button aria-pressed={vote === true} onclick={() => notebook.vote(row.href, true)}
    >{fr ? 'Oui' : 'Yes'}</button
  >
  <button aria-pressed={vote === false} onclick={() => notebook.vote(row.href, false)}
    >{fr ? 'Non' : 'No'}</button
  >
  <span role="status">{vote !== undefined ? (fr ? 'Merci !' : 'Thanks!') : ''}</span>
</div>
{#if mode}
  <Panel
    title={mode === 'citation'
      ? fr
        ? 'Citer la réponse'
        : 'Cite this answer'
      : fr
        ? 'Partager la réponse'
        : 'Share this answer'}
    close={() => {
      mode = null
      status = ''
    }}
  >
    {#if mode === 'citation'}
      <div class="formats">
        {#each formats as key (key)}
          <button
            aria-pressed={format === key}
            onclick={() => {
              format = key
              status = ''
            }}>{labels[key]}</button
          >
        {/each}
      </div>
    {/if}
    <pre>{mode === 'citation' ? content[format] : url}</pre>
    <button class="aq-action filled" onclick={copy}
      ><Icon name="copy" />{fr ? 'Copier' : 'Copy'}</button
    >
    <span role="status">{status}</span>
  </Panel>
{/if}

<style>
  .actions,
  .vote,
  .formats,
  button {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .actions {
    gap: 0 23px;
    margin-top: 8px;
  }
  button,
  .vote,
  .actions {
    font-size: 14px;
    font-weight: 600;
  }
  button {
    min-height: 44px;
  }
  .vote {
    color: var(--aq-muted);
    font-weight: 500;
    gap: 1px 5px;
  }
  .vote button,
  .formats button {
    min-width: 44px;
    justify-content: center;
    padding-inline: 6px;
    border-radius: 6px;
  }
  button[aria-pressed='true']:not(.actions button) {
    background: #ffc85312;
  }
  [role='status'] {
    color: var(--aq-gold);
    font-size: 14px;
  }
  pre {
    border: 1px solid var(--aq-line);
    padding: 16px;
    border-radius: 6px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    user-select: all;
    font: 14px/1.65 var(--font-mono);
    margin: 14px 0;
  }
  @media (max-width: 600px) {
    .actions {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0 8px;
    }
    .actions button {
      font-size: 13px;
    }
    .vote {
      font-size: 13px;
      gap: 1px;
    }
    .formats {
      gap: 3px;
    }
  }
</style>
