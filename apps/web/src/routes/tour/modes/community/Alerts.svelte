<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { goto } from '$app/navigation'
  import { club } from '$lib/games/client.svelte'
  const model = club()
  const fr = $derived($locale === 'fr')
  const errors: Record<number, string[]> = {
    400: ['Vérifie les informations saisies.', 'Check the information you entered.'],
    401: ['Session expirée. Reconnecte ton Hunter ID.', 'Session expired. Sign in again.'],
    403: ['Action indisponible pour ce profil.', 'Action unavailable for this profile.'],
    404: ['Code ou invitation introuvable.', 'Code or invitation not found.'],
    409: [
      'Les données ont changé. Actualise avant de réessayer.',
      'Data changed. Refresh and retry.',
    ],
    410: ['Cette invitation a expiré.', 'Invitation expired.'],
    429: [
      'Trop de demandes. Réessaie dans une minute.',
      'Too many requests. Try again in a minute.',
    ],
  }
  let last = -1
  let fresh = $state(false)
  const count = $derived(model.unread - (model.dashboard?.invitations.length ?? 0))
  const messages = $derived(model.dashboard?.friends.some((f) => f.unread > 0))
  $effect(() => {
    if (!model.dashboard) return
    if (last >= 0 && count > last) fresh = true
    if (count === 0) fresh = false
    last = count
  })
  async function join(item: string) {
    const result = await model.run<{ href: string }>({ action: 'join', item })
    if (result?.href) await goto($link(result.href))
  }
</script>

{#if fresh && count > 0}
  <div class="club-ui notification" role="status">
    <a
      class="text-action"
      onclick={() => (fresh = false)}
      href={$link('/tour/modes?view=community&tab=' + (messages ? 'chat' : 'friends'))}
    >
      {messages
        ? fr
          ? 'Nouveau message'
          : 'New message'
        : fr
          ? 'Nouvelle demande d’ami'
          : 'New friend request'} →
    </a>
    <button class="quiet" onclick={() => (fresh = false)}>{fr ? 'Fermer' : 'Dismiss'}</button>
  </div>
{/if}
{#if model.issue}
  <div role="alert" class="club-ui notification">
    {errors[model.issue]?.[fr ? 0 : 1] ??
      (fr ? 'Service du Club indisponible.' : 'Club service unavailable.')}
    <button class="text-action" onclick={() => model.init()}>{fr ? 'Actualiser' : 'Refresh'}</button
    >
    <button class="quiet" onclick={() => (model.issue = 0)}>{fr ? 'Fermer' : 'Dismiss'}</button>
  </div>
{/if}
{#each model.dashboard?.invitations ?? [] as invitation (invitation.id)}
  <div class="club-ui notification">
    <strong>{invitation.alias}</strong>
    {fr ? 'te défie sur' : 'invited you to'}
    {invitation.invite === 'arena' ? (fr ? 'Arène' : 'Arena') : 'Clash'}
    <button class="action primary" onclick={() => join(invitation.id)}
      >{fr ? 'Rejoindre' : 'Join'}</button
    >
    <button class="quiet" onclick={() => model.run({ action: 'decline', item: invitation.id })}
      >{fr ? 'Décliner' : 'Decline'}</button
    >
  </div>
{/each}
