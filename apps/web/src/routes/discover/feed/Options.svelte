<script lang="ts">
  import { onMount } from 'svelte'
  import { enhance } from '$app/forms'
  import { invalidateAll } from '$app/navigation'
  import { link } from '$lib/i18n'
  import { category, reason, labels } from './labels'
  import type { Desk } from './desk.svelte'
  import type { Article } from './feed'
  import Icon from '$lib/components/editorial/Icon.svelte'

  let { desk, item }: { desk: Desk; item: Article } = $props()
  let modal: HTMLDialogElement
  let pending = $state(false)
  let fallback = $state('')
  const fr = $derived(desk.fr)
  const copy = $derived(labels[fr ? 'fr' : 'en'])
  const by = $derived(item.creator && $link('/theories/creators/' + item.creator))
  const hint = $derived(reason(item, fr))
  function close() {
    modal.close()
    desk.active = undefined
  }
  onMount(() => {
    const dialog = modal
    dialog.showModal()
    return () => dialog.close()
  })
  async function share() {
    const url = new URL($link(item.path), location.origin).href
    try {
      if (navigator.share) await navigator.share({ title: item.title, url })
      else {
        await navigator.clipboard.writeText(url)
        desk.notify(fr ? 'Lien copié' : 'Link copied')
      }
      close()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) fallback = url
    }
  }
  async function subscribe(success: boolean) {
    pending = false
    close()
    if (!success) {
      desk.notify(
        fr
          ? 'Abonnement indisponible. Réessaie plus tard.'
          : 'Could not update subscription. Try again later.',
      )
      return
    }
    await invalidateAll()
    desk.notify(fr ? 'Abonnement mis à jour' : 'Subscription updated')
  }
</script>

<dialog
  bind:this={modal}
  class="df-modal"
  aria-labelledby="df-selection"
  onclose={() => (desk.active = undefined)}
  onclick={(e) => {
    if (e.target === modal) close()
  }}
>
  <div class="df-prefs">
    <div class="df-line">
      <small>{category(item, fr)}{item.source ? ' · ' + item.source : ''}</small>
      <button class="df-icon" aria-label={fr ? 'Fermer' : 'Close'} onclick={close}
        ><Icon name="close" /></button
      >
    </div>
    <h2 id="df-selection">{item.title}</h2>
    <p>{item.text}</p>
    {#if hint}<p class="df-why"><Icon name="spark" size={16} />{hint}</p>{/if}
    <a class="df-option" href={$link(item.path)}
      ><Icon name={item.kind} />{fr ? 'Ouvrir' : 'Open'}<Icon name="right" size={16} /></a
    >
    {#if by}
      <a class="df-option" href={by}
        ><Icon name="person" />{item.author}<Icon name="right" size={16} /></a
      >
      <form
        method="POST"
        action={by}
        use:enhance={() => {
          pending = true
          return ({ result }) => subscribe(result.type === 'success')
        }}
      >
        <input type="hidden" name="op" value={item.subscribed ? 'unsubscribe' : 'subscribe'} />
        <button class="df-option" disabled={pending}>
          <Icon name="bell" />{item.subscribed
            ? fr
              ? 'Se désabonner'
              : 'Unfollow creator'
            : fr
              ? 'Suivre ce créateur'
              : 'Follow creator'}
        </button>
      </form>
    {/if}
    <hr />
    <button
      class="df-option"
      onclick={() => {
        desk.bookmark(item)
        close()
      }}
    >
      <Icon name="bookmark" filled={item.favorite} />{item.favorite
        ? fr
          ? 'Retirer des favoris'
          : 'Remove from favorites'
        : fr
          ? 'Ajouter aux favoris'
          : 'Add to favorites'}
    </button>
    <button class="df-option" onclick={share}
      ><Icon name="share" />{fr ? 'Partager' : 'Share'}</button
    >
    {#if fallback}<input
        readonly
        aria-label={fr ? 'Lien à copier' : 'Link to copy'}
        value={fallback}
        onfocus={(e) => e.currentTarget.select()}
      />{/if}
    <button
      class="df-option"
      onclick={() => {
        desk.prefer(item.kind)
        close()
      }}
    >
      <Icon name="tune" />{item.interest
        ? fr
          ? 'Ne plus privilégier'
          : 'Stop prioritizing'
        : fr
          ? 'Voir plus de contenus'
          : 'See more from'} · {copy[item.kind]}
    </button>
    <button
      class="df-option"
      onclick={() => {
        desk.hide(item.path)
        close()
      }}><Icon name="hide" />{fr ? 'Masquer' : 'Hide'}</button
    >
  </div>
</dialog>
