<script lang="ts">
  import { invite } from './storage'
  import { messages } from './labels'
  import type { Editor } from './editor.svelte'
  let { edit: e, fr }: { edit: Editor; fr: boolean } = $props()
  let dialog: HTMLDialogElement
  let copied = $state('')
  let confirmStop = $state(false)
  const access = $derived(e.active?.access)
  const urls = $derived(
    access?.role === 'owner' && e.doc
      ? [
          {
            label: fr ? 'Lecture seule' : 'Read only',
            url: invite(access, 'viewer', e.doc.chapter),
          },
          { label: fr ? 'Modification' : 'Can edit', url: invite(access, 'editor', e.doc.chapter) },
        ]
      : [],
  )
  export function open() {
    confirmStop = false
    copied = ''
    dialog.showModal()
  }
  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      copied = url
    } catch {
      window.prompt(fr ? 'Copier le lien' : 'Copy link', url)
    }
  }
</script>

<dialog bind:this={dialog} class="studio-pop">
  <h2>{fr ? 'Partager le tableau' : 'Share board'}</h2>
  <p>{e.doc?.name} · Ch. {e.doc?.chapter}</p>
  {#if access?.role === 'owner'}
    <p>
      {fr
        ? 'Toute personne disposant du lien peut ouvrir ce tableau. Les modifications se synchronisent entre les appareils. Les participants voient les sélections des éditeurs.'
        : 'Anyone with the link can open this board. Changes sync across devices. Participants see editors’ selections.'}
    </p>
    {#each urls as row (row.url)}
      <label
        >{row.label}<input
          aria-label={row.label}
          readonly
          value={row.url}
          onclick={(ev) => ev.currentTarget.select()}
        /></label
      >
      <button class="copy-link" onclick={() => copy(row.url)}
        >{copied === row.url
          ? fr
            ? 'Copié'
            : 'Copied'
          : fr
            ? 'Copier le lien'
            : 'Copy link'}</button
      >
    {/each}
    <div class="actions">
      <button
        class="danger"
        disabled={e.busy}
        onclick={() => {
          if (confirmStop) void e.publish(true)
          else confirmStop = true
        }}
        >{confirmStop
          ? fr
            ? 'Confirmer la révocation'
            : 'Confirm revocation'
          : fr
            ? 'Révoquer les liens'
            : 'Revoke links'}</button
      >
      <button onclick={() => dialog.close()}>{fr ? 'Fermer' : 'Close'}</button>
    </div>
  {:else if !access}
    <p>
      {fr
        ? 'Le tableau reste privé sur cet appareil. Activer le partage enregistre une copie synchronisée sur ce serveur, pièces jointes comprises. Deux liens distincts permettent de lire ou de modifier le tableau.'
        : 'The board is private to this device. Sharing stores a synced copy on this server, including attachments. Separate links allow reading and editing.'}
    </p>
    <div class="actions">
      <button onclick={() => dialog.close()}>{fr ? 'Fermer' : 'Close'}</button><button
        class="primary"
        disabled={e.busy || e.readOnly}
        onclick={() => e.publish()}>{fr ? 'Activer le partage' : 'Enable sharing'}</button
      >
    </div>
  {/if}
  {#if e.status !== 'ready'}<p role="status">{messages[fr ? 'fr' : 'en'][e.status]}</p>{/if}
</dialog>
