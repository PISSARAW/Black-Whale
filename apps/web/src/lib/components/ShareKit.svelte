<script lang="ts">
  import { tick } from 'svelte'
  import { locale } from '$lib/i18n'
  import type { shareKit } from '$lib/seo/share'
  let { kit }: { kit: ReturnType<typeof shareKit> } = $props()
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
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: kit.title, text: kit.title, url: kit.url })
        return
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
      }
    }
    format = 'signature'
    await tick()
    await copy(kit.signature)
  }
</script>

<details class="share">
  <summary
    >{fr ? 'Partager · Carte, badge et signature' : 'Share · Card, badge and signature'}</summary
  >
  <div class="tools">
    <div>
      <img class="card" loading="lazy" src={kit.card} alt={kit.alt} width="1200" height="630" />
      <button type="button" onclick={share}>{fr ? 'Partager' : 'Share'}</button>
      <a href={kit.card} download="black-whale.png"
        >{fr ? 'Télécharger la carte' : 'Download card'} ↓</a
      >
    </div>
    <div>
      <img loading="lazy" src={kit.badge} alt={kit.alt} width="360" height="84" />
      <label
        >{fr ? 'Format à copier' : 'Copy format'}
        <select bind:value={format} onchange={() => (feedback = '')}>
          {#each formats as option}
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
        value={kit[format]}
      ></textarea>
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
