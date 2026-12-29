<script lang="ts">
  import { maxPhoto, safeLink } from './details'
  import type { Editor } from './editor.svelte'
  import ToolIcon from './ToolIcon.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  const pin = $derived(editor.pin)
  let error = $state('')
  let busy = $state(false)
  let picker: HTMLInputElement = $state()!
  function link(value: string) {
    error = ''
    const url = safeLink(value.trim())
    if (value.trim() && !url)
      error = fr ? 'Utilise une adresse HTTPS valide.' : 'Enter a valid HTTPS address.'
    else editor.update({ url })
  }
  async function compress(file: File) {
    if (file.size > 10000000 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
      throw Error('file')
    const bitmap = await createImageBitmap(file)
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { alpha: false })!
      let ratio = Math.min(560 / bitmap.width, 340 / bitmap.height, 1)
      for (let i = 0; i < 6; i++) {
        canvas.width = Math.max(1, Math.round(bitmap.width * ratio))
        canvas.height = Math.max(1, Math.round(bitmap.height * ratio))
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        const image = canvas.toDataURL('image/jpeg', 0.82)
        if (image.length <= maxPhoto) return image
        ratio *= 0.77
      }
      throw Error('size')
    } finally {
      bitmap.close()
    }
  }
  async function add() {
    const file = picker.files?.[0]
    if (!file) return
    picker.value = ''
    const target = pin
    busy = true
    error = ''
    try {
      const photo = await compress(file)
      if (editor.pin !== target || editor.viewing) return
      const others = editor.plan.layers
        .flatMap((l) => l.pins)
        .reduce((sum, p) => sum + (p === target ? 0 : (p.photo?.length ?? 0)), 0)
      if (others + photo.length > 320000)
        error = fr
          ? 'Limite d’images de cette carte atteinte.'
          : 'Image limit for this map reached.'
      else editor.update({ photo })
    } catch {
      error = fr
        ? 'Choisis un fichier JPG, PNG ou WebP de 10 Mo maximum.'
        : 'Choose a JPG, PNG or WebP up to 10 MB.'
    } finally {
      busy = false
    }
  }
</script>

{#if pin.photo}<img
    src={pin.photo}
    alt={pin.label || (fr ? 'Illustration du repère' : 'Pin illustration')}
  />{/if}
{#if pin.url}<a href={pin.url} rel="noreferrer noopener" target="_blank"
    >{new URL(pin.url).hostname} ↗</a
  >{/if}
{#if !editor.viewing}
  <div>
    <input
      hidden
      type="file"
      accept="image/png,image/jpeg,image/webp"
      bind:this={picker}
      onchange={add}
    />
    <button disabled={busy} onclick={() => picker.click()}
      ><ToolIcon name="photo" />{fr ? 'Illustration' : 'Image'}</button
    >
    {#if pin.photo}<button
        aria-label={fr ? 'Retirer l’illustration' : 'Remove image'}
        onclick={() => editor.update({ photo: undefined })}><ToolIcon name="delete" /></button
      >{/if}
    <input
      type="url"
      aria-label={fr ? 'Lien externe' : 'External link'}
      placeholder="https://…"
      maxlength="512"
      value={pin.url ?? ''}
      onchange={(e) => link(e.currentTarget.value)}
    />
  </div>
  {#if error}<small role="alert">{error}</small>{/if}
{/if}

<style>
  img {
    display: block;
    width: 100%;
    max-height: 160px;
    object-fit: contain;
    background: #091921;
    border-radius: 6px;
    margin-block: 6px;
  }
  div {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 6px 0;
  }
  a {
    display: block;
    font-size: 0.84rem;
    overflow-wrap: anywhere;
    color: var(--gold);
  }
  button {
    font-size: 0.77rem;
    gap: 5px;
    min-height: 40px;
    padding-inline: 4px;
  }
  input[type='url'] {
    min-width: 0;
    flex: 1;
    background: #091b23;
    border: 1px solid #385360;
    border-radius: 6px;
    color: white;
    font: inherit;
    font-size: 0.85rem;
    padding: 8px;
  }
  small {
    color: #ffb1ad;
  }
</style>
