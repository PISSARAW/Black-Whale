<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { goto } from '$app/navigation'
  import { club } from '$lib/games/client.svelte'
  import type { Game } from '$lib/games/catalog'
  import { level, type Dashboard } from '$lib/games/platform'
  import { pvpSessionKey as arenaKey, type ArenaPvpSession } from '$lib/arena/pvp/transport'
  import { pvpSessionKey as clashKey, type PvpSession } from '$lib/fighting/pvp/types'
  let { data, games, chat }: { data: Dashboard; games: Game[]; chat: (code: string) => void } =
    $props()
  const fr = $derived($locale === 'fr')
  const model = club()
  let code = $state('')
  let copied = $state(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(data.me.code)
      copied = true
    } catch {
      copied = false
    }
  }
  async function add(event: SubmitEvent) {
    event.preventDefault()
    if (await model.run({ action: 'request', peer: code.trim() })) code = ''
  }
  async function challenge(peer: string, game: string) {
    const session = await model.run<ArenaPvpSession | PvpSession>({ action: 'invite', peer, game })
    if (!session) return
    try {
      if ('playerToken' in session)
        sessionStorage.setItem(arenaKey(session.matchId), session.playerToken)
      else {
        sessionStorage.setItem(clashKey(session.matchId), session.token)
        if (session.watchHref)
          sessionStorage.setItem('clash:watch:' + session.matchId, session.watchHref)
      }
      await goto($link(session.inviteHref))
    } catch (e) {
      model.fail(e)
    }
  }
  function remove(peer: string, action: string) {
    if (confirm(fr ? 'Confirmer cette action ?' : 'Confirm this action?'))
      void model.run({ action, peer })
  }
</script>

<div class="line">
  <h2>{fr ? 'Amis' : 'Friends'}</h2>
  <div class="line">
    <small>{fr ? 'Mon code ami' : 'My friend code'}</small><code>{data.me.code}</code>
    <button class="text-action" onclick={copy}
      >{copied ? (fr ? 'Copié' : 'Copied') : fr ? 'Copier' : 'Copy'}</button
    >
  </div>
</div>
<form class="line" onsubmit={add}>
  <input
    type="text"
    aria-label={fr ? 'Code ami' : 'Friend code'}
    placeholder={fr ? 'Code ami à 12 caractères' : '12-character friend code'}
    autocomplete="off"
    required
    maxlength="12"
    pattern="[a-fA-F0-9]{12}"
    bind:value={code}
  />
  <button class="action primary" disabled={model.busy}
    >{fr ? 'Ajouter un ami' : 'Add friend'}</button
  >
</form>
{#each data.friends as friend (friend.code)}
  {@const peer = friend.code}
  <div class="record wrap">
    <div class="grow">
      <strong>{friend.alias}</strong> <small>· {fr ? 'Niv.' : 'Lv.'} {level(friend.xp)}</small>
      <p>
        <small class:online={friend.online}>
          {#if friend.state === 'friend'}
            {friend.online
              ? (games.find((g) => g.id === friend.playing)?.title ?? (fr ? 'En ligne' : 'Online'))
              : fr
                ? 'Hors ligne'
                : 'Offline'}
          {:else if friend.state === 'sent'}{fr ? 'Demande envoyée' : 'Request sent'}
          {:else if friend.state === 'received'}{fr ? 'Demande reçue' : 'Incoming request'}
          {:else}{fr ? 'Bloqué' : 'Blocked'}{/if}
        </small>
      </p>
    </div>
    {#if friend.state === 'friend'}
      <button class="text-action" onclick={() => chat(peer)}>Message {friend.unread || ''}</button>
      <button class="action" disabled={model.busy} onclick={() => challenge(peer, 'clash')}
        >{fr ? 'Défier · Clash' : 'Invite · Clash'}</button
      >
      <button class="action" disabled={model.busy} onclick={() => challenge(peer, 'arena')}
        >{fr ? 'Défier · Arène' : 'Invite · Arena'}</button
      >
    {:else if friend.state === 'received'}
      <button class="action primary" onclick={() => model.run({ action: 'accept', peer })}
        >{fr ? 'Accepter' : 'Accept'}</button
      >
    {/if}
    <button class="quiet" onclick={() => remove(peer, 'remove')}>
      {#if friend.state === 'blocked'}{fr ? 'Débloquer' : 'Unblock'}
      {:else if friend.state === 'received'}{fr ? 'Refuser' : 'Decline'}
      {:else if friend.state === 'sent'}{fr ? 'Annuler' : 'Cancel'}
      {:else}{fr ? 'Retirer' : 'Remove'}{/if}
    </button>
    {#if friend.state !== 'blocked'}<button class="quiet" onclick={() => remove(peer, 'block')}
        >{fr ? 'Bloquer' : 'Block'}</button
      >{/if}
  </div>
{:else}
  <p class="empty">
    {fr
      ? 'Partage ton code ami pour discuter ou lancer un duel privé. Garde ta clé Hunter ID secrète.'
      : 'Share your friend code to chat or start a private duel. Keep your Hunter ID key secret.'}
  </p>
{/each}
