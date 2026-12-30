<script lang="ts">
  import ResultShare from '$lib/components/ResultShare.svelte'

  import { locale } from '$lib/i18n'
  import type { shareKit } from '$lib/seo/share'
  let {
    kit,
    result,
    preview,
  }: { result?: string; kit: ReturnType<typeof shareKit>; preview?: string } = $props()
  let card: HTMLImageElement
  function download(event: MouseEvent) {
    if (!preview || !card.naturalWidth) return
    // Keep the downloadable PNG even on installations without a server-side rasterizer.
    const surface = document.createElement('canvas')
    surface.width = 1200
    surface.height = 630
    const ctx = surface.getContext('2d')
    if (!ctx) return
    ctx.drawImage(card, 0, 0, surface.width, surface.height)
    const link = document.createElement('a')
    link.href = surface.toDataURL('image/png')
    link.download = 'black-whale.png'
    event.preventDefault()
    link.click()
  }
  const fr = $derived($locale === 'fr')
  let format = $state<'signature' | 'html' | 'markdown'>('signature')
  let feedback = $state('')
  let box: HTMLTextAreaElement
  const formats = ['signature', 'html', 'markdown'] as const
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      feedback = fr ? 'Copié.' : 'Copied.'
    } catch {
      box.focus()
      box.select()
      feedback = fr ? 'Copiez le texte sélectionné.' : 'Copy the selected text.'
    }
  }
</script>

<details class="share">
  <summary
    >{fr ? 'Partager · Carte, badge et signature' : 'Share · Card, badge and signature'}</summary
  >
  <div class="tools">
    <div>
      <img
        bind:this={card}
        class="card"
        loading="lazy"
        src={preview ?? kit.card}
        alt={kit.alt}
        width="1200"
        height="630"
      />
      <ResultShare
        path={kit.shareUrl}
        summary={result ? kit.alt + ' · ' + result : kit.alt}
        label={fr ? 'Personnaliser le partage' : 'Customize share'}
      />
      <a href={kit.card} download="black-whale.png" onclick={download}
        >{fr ? 'Télécharger la carte' : 'Download card'} ↓</a
      >
    </div>
    <div>
      <img loading="lazy" src={kit.badge} alt={kit.alt} width="360" height="84" />
      <label
        >{fr ? 'Format à copier' : 'Copy format'}
        <select bind:value={format} onchange={() => (feedback = '')}>
          {#each formats as option (option)}
            <option value={option}
              >{option === 'signature'
                ? 'Signature'
                : option === 'html'
                  ? 'Badge HTML'
                  : 'Badge Markdown'}</option
            >
          {/each}
        </select>
      </label>
      <textarea
        bind:this={box}
        readonly
        rows="4"
        aria-label={fr ? 'Texte à copier' : 'Text to copy'}
        value={kit[format]}></textarea>
      <button type="button" onclick={() => copy(kit[format])}>{fr ? 'Copier' : 'Copy'}</button>
      <small role="status">{feedback}</small>
    </div>
  </div>
</details>

<style>
  .share {
    margin: 1.4rem 0;
    padding: 1rem;
    border: 1px solid var(--line-subtle);
    border-radius: 0.8rem;
  }
  summary,
  a {
    color: var(--accent-gold-bright);
    cursor: pointer;
  }
  .tools {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 1.2rem;
    margin-top: 1rem;
  }
  img {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: 0.5rem;
    margin-bottom: 0.8rem;
  }
  .card {
    width: 100%;
  }
  button,
  select,
  textarea {
    font: inherit;
    background: var(--surface-void);
    color: inherit;
    border: 1px solid var(--text-muted);
    border-radius: 0.4rem;
    padding: 0.45rem;
  }
  button,
  select {
    cursor: pointer;
    margin: 0.4rem;
  }
  textarea {
    display: block;
    box-sizing: border-box;
    width: 100%;
    font: 0.84rem/1.45 monospace;
    resize: vertical;
  }
</style>
