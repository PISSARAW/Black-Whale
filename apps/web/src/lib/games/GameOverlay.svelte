<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/stores'
  import { link, locale, t } from '$lib/i18n'
  import { readLibrary, saveLibrary, type GameId } from './library'
  import { achievementsVisible, badgeFor, badges, type Stamp } from './badges'
  import { localBook } from './journal'
  import { catalogue } from './catalog'
  import { controller, controls } from './gamepad'
  import Icon from '../../routes/tour/modes/Icon.svelte'
  let { game }: { game: GameId | undefined } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(
    catalogue($t.tour.modes, $locale, $page.data.spoilerFilter?.limit ?? null).find(
      (g) => g.id === game,
    )?.title,
  )
  let panel: HTMLDialogElement
  let message = $state('')
  let route = $state('')
  let mail = $state({ messages: 0, friends: 0, invitations: 0 })
  let favorite = $state(false)
  let book = $state(localBook())
  let timeout: ReturnType<typeof setTimeout>
  const count = $derived(mail.messages + mail.friends + mail.invitations)
  const path = '/tour/modes?view='
  const earned = $derived(book.awards.filter((s) => s.game === game))
  const next = $derived(
    badges.find((item) => item.game === game && !earned.some((s) => s.badge === item.key)),
  )
  function show(text: string, url: string) {
    message = text
    route = url
    clearTimeout(timeout)
    timeout = setTimeout(() => (message = ''), 4800)
  }
  function award(event: Event) {
    const item = badgeFor((event as CustomEvent<Stamp>).detail.badge)
    if (!item || item.game !== game) return
    book = localBook()
    show(
      (fr ? 'Succès débloqué · ' : 'Achievement unlocked · ') + item[$locale],
      path + 'achievements&game=' + game,
    )
  }
  function received(event: Event) {
    const data = (event as CustomEvent<typeof mail>).detail
    if (data.invitations > mail.invitations)
      show(fr ? 'Invitation à un duel' : 'Duel invitation', path + 'community')
    else if (data.messages > mail.messages)
      show(fr ? 'Nouveau message' : 'New message', path + 'community&tab=chat')
    else if (data.friends > mail.friends)
      show(fr ? 'Demande d’ami' : 'Friend request', path + 'community&tab=friends')
    mail = data
  }
  function toggle() {
    if (panel.open) return panel.close()
    if (!game || document.querySelector('dialog[open]')) return
    favorite = readLibrary().favorites.includes(game)
    book = localBook()
    panel.showModal()
  }
  function bookmark() {
    if (!game) return
    const library = readLibrary()
    library.favorites = favorite
      ? library.favorites.filter((item) => item !== game)
      : [...new Set([game, ...library.favorites])]
    saveLibrary(library)
    favorite = !favorite
  }
  function shortcut(e: KeyboardEvent) {
    if (e.altKey && e.code === 'KeyG' && !e.repeat) {
      e.preventDefault()
      e.stopPropagation()
      toggle()
    }
  }
  onMount(() => {
    const stop = controller((key) => {
      window.dispatchEvent(new Event('bw:pad'))
      if (key === 8) return toggle()
      if (!panel.open) return
      if (key === 1) panel.close()
      else controls(panel, key)
    })
    window.addEventListener('keydown', shortcut, true)
    window.addEventListener('bw:achievement', award)
    window.addEventListener('bw:mail', received)
    return () => {
      stop()
      clearTimeout(timeout)
      window.removeEventListener('keydown', shortcut, true)
      window.removeEventListener('bw:achievement', award)
      window.removeEventListener('bw:mail', received)
    }
  })
</script>

{#if game && title}
  <button
    class="toggle-games"
    aria-label={fr ? 'Menu de jeu' : 'Game menu'}
    aria-keyshortcuts="Alt+g"
    title={fr ? 'Menu de jeu · Alt + G' : 'Game menu · Alt + G'}
    onclick={toggle}
  >
    <Icon name="gamepad" size={20} />{#if count}<b>{count}</b>{/if}
  </button>
  <div role="status" class="unlock">
    {#if message}<a href={$link(route)}>{message} →</a>{/if}
  </div>
{/if}
<dialog bind:this={panel} aria-label={fr ? 'Menu de jeu' : 'Game menu'}>
  <header>
    <img src={'/games/art/' + game + '.svg'} width="58" height="70" alt="" />
    <div>
      <small>Black Whale · Alt + G</small>
      <h2>{title}</h2>
    </div>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => panel.close()}>×</button>
  </header>
  {#if game}
    <div class="status">
      <small
        >{fr ? 'Sur cet appareil' : 'On this device'} · {Math.floor(
          (book.totals[game]?.seconds ?? 0) / 60,
        )} min</small
      >
      {#if achievementsVisible(game, $page.data.spoilerFilter?.limit ?? null)}
        <a href={$link(path + 'achievements&game=' + game)}
          >{fr ? 'Succès' : 'Achievements'} · {earned.length} / 10 <span>→</span></a
        >
        {#if next}<small>{fr ? 'À suivre' : 'Up next'} · {next[$locale]}</small>{/if}
      {/if}
    </div>
    <button aria-pressed={favorite} onclick={bookmark}
      ><Icon name="heart" size={16} filled={favorite} />{favorite
        ? fr
          ? 'Retirer des favoris'
          : 'Remove from favorites'
        : fr
          ? 'Ajouter aux favoris'
          : 'Add to favorites'}</button
    >
    <a href={$link(path + 'library')}>{fr ? 'Bibliothèque' : 'Library'}</a>
    <a href={$link(path + 'community&tab=chat')}>Messages {mail.messages || ''}</a>
    <a href={$link(path + 'community&tab=friends')}
      >{fr ? 'Amis et invitations' : 'Friends and invitations'}
      {mail.friends + mail.invitations || ''}</a
    >
    <small
      >{fr
        ? 'Les parties en cours continuent pendant la consultation du menu.'
        : 'Games keep running while the menu is open.'}</small
    >
  {/if}
</dialog>

<style>
  .toggle-games,
  .unlock,
  dialog {
    font: 500 0.92rem/1.45 var(--font-sans, sans-serif);
    color: #faf8ea;
    background: #101d29;
    box-shadow: 0 6px 26px #0005;
    border: 1px solid #ffffff35;
  }
  .toggle-games {
    position: fixed;
    z-index: 65;
    left: calc(env(safe-area-inset-left) + 10px);
    bottom: calc(env(safe-area-inset-bottom) + 10px);
    border-radius: 50%;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    opacity: 0.76;
    cursor: pointer;
  }
  .toggle-games:hover,
  .toggle-games:focus-visible {
    opacity: 1;
    color: #ffdc91;
  }
  b {
    position: absolute;
    top: -4px;
    right: -5px;
    color: #0c1a21;
    background: #ffd684;
    border-radius: 20px;
    padding: 0 5px;
  }
  .unlock {
    position: fixed;
    bottom: calc(env(safe-area-inset-bottom) + 1rem);
    left: 3.8rem;
    max-width: calc(100vw - 5rem);
    z-index: 96;
    border-radius: 5px;
  }
  .unlock:empty {
    display: none;
  }
  .unlock a {
    display: block;
    color: #ffdb90;
    padding: 0.75rem 1rem;
  }
  dialog {
    width: min(92vw, 24rem);
    max-height: 88dvh;
    overflow: auto;
    margin: auto;
    padding: 1.35rem;
    border-radius: 10px;
  }
  dialog::backdrop {
    background: #010810b8;
  }
  header,
  dialog a,
  dialog button {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }
  img {
    object-fit: cover;
    border-radius: 4px;
  }
  h2 {
    color: #fff;
    font-size: 1.35rem;
    line-height: 1.15;
    margin: 0;
  }
  small {
    display: block;
    color: #bac8d4;
    font-size: 0.81rem;
  }
  .status {
    border-block: 1px solid #ffffff26;
    margin: 1rem 0 0.4rem;
    padding: 1rem 0;
  }
  .status a {
    color: #ffdc91;
  }
  dialog a,
  dialog button {
    color: inherit;
    text-decoration: none;
    background: none;
    border: 0;
    cursor: pointer;
    padding: 0.55rem 0;
    font: inherit;
    width: 100%;
  }
  header button {
    margin-left: auto;
    width: auto;
    font-size: 1.6rem;
  }
  dialog :is(a, button):hover {
    color: #ffdc91;
  }
  dialog :is(a, button):focus {
    outline: 2px solid #ffdc91;
    outline-offset: 2px;
  }
  dialog > small {
    margin-top: 1rem;
  }
</style>
