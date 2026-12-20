<script lang="ts">
  import {
    copyCitation,
    formats as keys,
    recordOpening,
    type CitationFormat,
  } from '../analytics/citations'
  import { locale } from '$lib/i18n'
  import { citation, type Reference } from './citation'
  let { reference }: { reference: Reference } = $props()
  const fr = $derived($locale === 'fr')
  const formats = $derived(citation(reference, $locale, true))
  let copied = $state('')
  let failed = $state(false)

  async function copy(key: CitationFormat, value: string) {
    failed = false
    copied = ''
    try {
      await copyCitation(reference.path, key, value)
      copied = value
    } catch {
      failed = true
    }
  }
</script>

<details
  class="citation"
  ontoggle={(event) => recordOpening(reference.path, event.currentTarget.open)}
>
  <summary>{fr ? 'Citer cette référence' : 'Cite this source'}</summary>
  {#each keys as key (key)}
    {@const value = formats[key]}
    <div>
      <strong
        >{key === 'text'
          ? fr
            ? 'Texte · YouTube'
            : 'Text · YouTube'
          : key === 'wiki'
            ? 'MediaWiki'
            : key === 'html'
              ? 'HTML'
              : 'Markdown'}</strong
      >
      <button type="button" onclick={() => copy(key, value)}
        >{copied === value ? (fr ? 'Copié' : 'Copied') : fr ? 'Copier' : 'Copy'}</button
      >
    </div>
    <pre dir="auto">{value}</pre>
  {/each}
  <span role="status"
    >{failed
      ? fr
        ? 'Sélectionnez le texte pour le copier.'
        : 'Select the text to copy it.'
      : ''}</span
  >
</details>

<style>
  .citation {
    margin-block: 1rem;
    font:
      1rem/1.5 system-ui,
      sans-serif;
  }
  summary {
    color: var(--accent-gold-bright);
    cursor: pointer;
    width: fit-content;
    padding: 0.35rem 0;
  }
  .citation div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 0.7rem;
    gap: 0.5rem;
  }
  pre {
    margin: 0.35rem 0;
    padding: 0.85rem 1rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    user-select: all;
    line-height: 1.55;
    font-size: 0.88rem;
    background: color-mix(in srgb, currentColor 6%, transparent);
    border-inline-start: 2px solid var(--accent-gold-bright);
  }
  button {
    font: inherit;
    background: transparent;
    color: inherit;
    border: 1px solid currentColor;
    border-radius: 0.3rem;
    cursor: pointer;
    padding: 0.3rem 0.8rem;
  }
  button:hover {
    color: var(--accent-gold-bright);
  }
</style>
