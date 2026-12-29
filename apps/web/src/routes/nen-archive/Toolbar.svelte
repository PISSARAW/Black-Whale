<script lang="ts">
  import { tick, onDestroy } from 'svelte'
  import { locale } from '$lib/i18n'
  import { localizePath } from '$lib/i18n/config'
  import { page } from '$app/stores'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import { catalogue, categories, filters, type Category } from './catalogue'
  import Icon from './Icon.svelte'

  export let filter: Category
  export let query: string
  export let studio: boolean
  export let lightMenus: boolean
  export let expanded: boolean
  export let grid: boolean
  export let empty: boolean
  export let selectedId: string
  export let toggleGrid: () => void
  export let run: (text: string) => void
  export let notify: (message: string) => void

  let panel: 'menu' | 'voice' | null = null
  let help = false
  let shell: HTMLDivElement
  let field: HTMLInputElement
  let search: HTMLInputElement
  let menuButton: HTMLButtonElement
  let command = ''
  let width = 0
  type Dictation = {
    processLocally: boolean
    lang: string
    start: () => void
    abort: () => void
    onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
    onend: () => void
    onerror: () => void
  }
  let speech: Dictation | null = null
  $: fr = $locale === 'fr'
  $: short = width < 438 || (width > 655 && width < 832)
  $: otherLanguage =
    localizePath('/nen-archive', fr ? 'en' : 'fr') +
    ($page.data.spoilerFilter?.limit == null ? '?entry=' + encodeURIComponent(selectedId) : '')
  function dismiss() {
    panel = null
    help = false
    const recognition = speech
    speech = null
    recognition?.abort()
  }
  async function commands() {
    if (panel === 'voice') {
      dismiss()
      return
    }
    panel = 'voice'
    await tick()
    field?.focus({ preventScroll: true })
  }
  function submit() {
    if (!command.trim()) return
    const text = command
    command = ''
    dismiss()
    run(text)
  }
  function dictate() {
    if (speech) {
      speech.abort()
      return
    }
    const fallback = () => {
      field?.focus({ preventScroll: true })
      notify(
        fr
          ? 'Utilisez le micro du clavier, puis envoyez la commande.'
          : 'Use keyboard dictation, then send the command.',
      )
    }
    const api = window as Window & {
      SpeechRecognition?: new () => Dictation
      webkitSpeechRecognition?: new () => Dictation
    }
    const Recognition = api.SpeechRecognition ?? api.webkitSpeechRecognition
    if (!Recognition || !('processLocally' in Recognition.prototype)) return fallback()
    try {
      const local = new Recognition()
      local.lang = fr ? 'fr-FR' : 'en-US'
      local.processLocally = true
      local.onresult = (event) => {
        if (speech !== local) return
        command = event.results[0][0].transcript
        submit()
      }
      local.onend = () => {
        if (speech === local) speech = null
      }
      local.onerror = () => {
        if (speech === local) fallback()
      }
      speech = local
      local.start()
    } catch {
      speech = null
      fallback()
    }
  }
  function outside(event: Event) {
    if (panel && event.target instanceof Node && !shell.contains(event.target)) dismiss()
  }
  function typing(target: EventTarget | null) {
    return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
  }
  function key(event: KeyboardEvent) {
    if (event.defaultPrevented) return
    if (event.key === 'Escape') {
      if (panel) {
        dismiss()
        menuButton.focus()
        event.preventDefault()
      } else if (expanded) expanded = false
      else if (grid) toggleGrid()
    }
    if (event.key === '/' && !event.metaKey && !event.ctrlKey && !typing(event.target)) {
      event.preventDefault()
      dismiss()
      search.focus()
    }
  }
  onDestroy(dismiss)
</script>

<svelte:window onpointerdown={outside} onkeydown={key} />
<div class="catalogue" bind:this={shell} bind:clientWidth={width}>
  <header class="nd-header">
    <div class="nd-search">
      <button
        bind:this={menuButton}
        aria-label={fr ? 'Menu du NenDex' : 'NenDex menu'}
        aria-expanded={panel === 'menu'}
        onclick={() => {
          const open = panel !== 'menu'
          dismiss()
          if (open) panel = 'menu'
        }}><Icon name="menu" /></button
      >
      <input
        bind:this={search}
        id="nd-query"
        type="search"
        autocomplete="off"
        maxlength="120"
        onfocus={dismiss}
        aria-label={fr ? 'Rechercher dans le NenDex' : 'Search NenDex'}
        placeholder={short
          ? fr
            ? 'Rechercher…'
            : 'Search…'
          : fr
            ? 'Rechercher dans NenDex'
            : 'Search NenDex'}
        bind:value={query}
        oninput={() => (expanded = false)}
      />
      {#if query}
        <button
          aria-label={fr ? 'Effacer la recherche' : 'Clear search'}
          onclick={() => {
            query = ''
            search.focus()
          }}><Icon name="close" /></button
        >
      {:else}
        <button
          id="nd-commands"
          aria-label={fr ? 'Commandes vocales et texte' : 'Voice and text commands'}
          aria-expanded={panel === 'voice'}
          onclick={commands}><Icon name="mic" /></button
        >
      {/if}
    </div>
    <nav class="nd-nav" aria-label={fr ? 'Catalogue du Nen' : 'Nen catalogue'}>
      <div id="nd-filters" role="group" aria-label={fr ? 'Filtres' : 'Filters'}>
        {#each categories as category (category)}
          <button
            aria-pressed={filter === category}
            onclick={() => {
              dismiss()
              filter = category
              expanded = false
            }}>{filters[$locale][category]}</button
          >
        {/each}
      </div>
    </nav>
    <div class="nd-switch" role="group" aria-label={fr ? 'Affichage' : 'View'}>
      <button
        aria-label={grid
          ? fr
            ? 'Vue détaillée'
            : 'Detail view'
          : fr
            ? 'Vue en grille'
            : 'Grid view'}
        onclick={() => {
          dismiss()
          toggleGrid()
        }}><Icon name={grid ? 'close' : 'grid'} /></button
      >
      {#if !grid && !empty}
        <button
          aria-label={expanded
            ? fr
              ? 'Réduire la vue'
              : 'Collapse view'
            : fr
              ? 'Agrandir la vue'
              : 'Expand view'}
          onclick={() => {
            dismiss()
            expanded = !expanded
          }}><Icon name={expanded ? 'reduce' : 'expand'} /></button
        >
      {/if}
    </div>
  </header>
  {#if panel === 'menu'}
    <div class="nd-flyout" id="nd-drawer">
      <div class="nd-brand">
        <span class="nd-emblem"><VoyageIcon name="ship" size={33} /></span><strong>NenDex</strong
        ><small>{catalogue.length} {fr ? 'fiches' : 'entries'}</small>
      </div>
      <button
        onclick={() => {
          dismiss()
          query = ''
          filter = 'all'
          if (!grid) toggleGrid()
        }}
        ><Icon name="grid" />{fr
          ? 'Voir les ' + catalogue.length + ' fiches'
          : 'Browse all ' + catalogue.length + ' entries'}</button
      >
      <button onclick={commands}
        ><Icon name="keyboard" />{fr ? 'Commande vocale ou texte' : 'Voice or text command'}</button
      >
      <button
        onclick={() => {
          studio = !studio
          dismiss()
        }}
        ><Icon name={studio ? 'moon' : 'sun'} />{studio
          ? fr
            ? 'Clair de lune'
            : 'Moonlight'
          : fr
            ? 'Fond studio'
            : 'Studio backdrop'}</button
      >
      <button onclick={() => (lightMenus = !lightMenus)}
        ><Icon name={lightMenus ? 'moon' : 'sun'} />{lightMenus
          ? fr
            ? 'Menus sombres'
            : 'Dark menus'
          : fr
            ? 'Menus clairs'
            : 'Light menus'}</button
      >
      <a href={otherLanguage} hreflang={fr ? 'en' : 'fr'}
        ><Icon name="language" />{fr ? 'English' : 'Français'}</a
      >
      <button aria-expanded={help} onclick={() => (help = !help)}
        ><Icon name="help" />{fr ? 'Aide et commandes' : 'Help and commands'}</button
      >
      {#if help}
        <div id="nd-about">
          <strong>{fr ? 'Comment explorer le NenDex ?' : 'How to explore NenDex'}</strong>
          <p>
            {fr
              ? 'Faites glisser le modèle ou utilisez les flèches du clavier pour le tourner. Pincez l’écran ou utilisez + et − pour zoomer. Ouvrez le micro pour saisir ou dicter le nom d’un spécimen, « Suivant », « Précédent », « Fais son cri » ou « Active sa technique ».'
              : 'Drag or use the arrow keys to rotate. Pinch or use + and − to zoom. Open the microphone to type or dictate a name, “Next”, “Previous”, “Play its cry” or “Activate its ability”.'}
          </p>
        </div>
      {/if}
    </div>
  {:else if panel === 'voice'}
    <form
      class="nd-command nd-flyout"
      aria-label={fr ? 'Commande vocale ou texte' : 'Voice or text command'}
      onsubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div>
        <button
          type="button"
          aria-label={fr ? 'Commande vocale' : 'Voice command'}
          aria-pressed={!!speech}
          onclick={dictate}><Icon name="mic" /></button
        >
        <input
          id="nen-command"
          bind:this={field}
          bind:value={command}
          autocomplete="off"
          enterkeyhint="send"
          aria-label={fr ? 'Saisir une commande' : 'Type a command'}
          placeholder={fr ? '« Active sa technique »' : '“Activate its ability”'}
        />
        <button type="submit" id="nd-send" aria-label={fr ? 'Envoyer la commande' : 'Send command'}
          ><Icon name="send" /></button
        >
      </div>
      <small id="nd-examples"
        >{speech
          ? fr
            ? 'À votre écoute…'
            : 'Listening…'
          : fr
            ? '« Suivant », « Fais son cri » ou le nom d’un spécimen.'
            : '“Next”, “Play its cry” or a specimen’s name.'}</small
      >
    </form>
  {/if}
</div>
