<script lang="ts">
  import { locale } from '$lib/i18n'
  import { resultShare, sendResult } from '$lib/seo/resultShare'

  let {
    summary,
    path,
    label,
    hint,
  }: { summary: string; path: string; label?: string; hint?: string } = $props()
  const fr = $derived($locale === 'fr')
  let note = $state('')
  let status = $state('')
  let preview: HTMLTextAreaElement
  const payload = $derived(resultShare(summary, path, note))
  async function send(native: boolean) {
    const current = payload
    const action = await sendResult(current, navigator, native)
    if (current !== payload) return
    status = ''
    if (action === 'copied') status = fr ? 'Message copié.' : 'Message copied.'
    if (action === 'manual') {
      preview.focus()
      preview.select()
      status = fr ? 'Copiez le texte sélectionné.' : 'Copy the selected text.'
    }
  }
</script>

<details class="result-share">
  <summary>{label ?? (fr ? 'Partager le résultat' : 'Share result')}</summary>
  {#if hint}<small>{hint}</small>{/if}
  <label
    >{fr ? 'Votre commentaire (facultatif)' : 'Your comment (optional)'}
    <input type="text" maxlength="140" bind:value={note} oninput={() => (status = '')} />
  </label>
  <label
    >{fr ? 'Aperçu du message' : 'Message preview'}
    <textarea readonly rows="4" bind:this={preview} value={payload.message}></textarea>
  </label>
  <div>
    <button type="button" onclick={() => send(true)}>{fr ? 'Partager' : 'Share'}</button>
    <button type="button" onclick={() => send(false)}>{fr ? 'Copier' : 'Copy'}</button>
    <a href={payload.x} target="_blank" rel="noopener noreferrer">X</a>
    <a href={payload.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
  </div>
  <span role="status">{status}</span>
</details>

<style>
  .result-share {
    margin: 0.75rem 0;
    min-width: 0;
    text-align: left;
    font: 0.9rem/1.5 system-ui;
    color: #f6f2e7;
    background: #10141c;
    border: 1px solid #444651;
    border-radius: 0.6rem;
    padding: 0.7rem 1rem;
  }
  summary {
    cursor: pointer;
    color: #ffdc91;
    font-weight: 600;
  }
  label,
  small {
    display: block;
    margin-top: 0.6rem;
  }
  input,
  textarea {
    display: block;
    box-sizing: border-box;
    width: 100%;
    margin-top: 0.2rem;
    background: #090c12;
    color: inherit;
    border: 1px solid #6b7280;
    border-radius: 0.3rem;
    padding: 0.45rem;
    font-size: 1rem;
  }
  div {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.6rem;
  }
  .result-share :is(a, button) {
    cursor: pointer;
    background: #252c39;
    color: inherit;
    padding: 0.6rem 0.85rem;
    border-radius: 0.35rem;
    font: inherit;
  }
  .result-share :is(a, button):hover {
    background: #414b60;
  }
  .result-share :focus-visible {
    outline: 2px solid #ffdc91;
  }
</style>
