<script lang="ts">
  export let fr: boolean
  export let width: number
  export let finder: HTMLInputElement
  export let query: string
  export let searching: boolean
  export let menu: boolean
  export let storyOpen: boolean
  export let plansOpen: boolean
  export let hasSelection: boolean
  export let dismiss: () => void
  export let first: () => void
  export let submit: () => void
  const tr = (en: string, french: string) => (fr ? french : en)
</script>

<div class="finder">
  <button
    aria-label={tr('Atlas menu', 'Menu de l’atlas')}
    aria-expanded={menu}
    aria-controls="earth-panel"
    on:click={() => {
      menu = !menu
      storyOpen = plansOpen = false
      searching = false
    }}
    title={tr('Atlas menu', 'Menu de l’atlas')}
  >
    <span class="atlas-menu"></span>
  </button>
  <input
    bind:this={finder}
    type="search"
    aria-controls={searching ? 'earth-results' : undefined}
    bind:value={query}
    on:focus={() => {
      searching = true
      menu = false
    }}
    on:input={() => (searching = true)}
    on:keydown={(e) => {
      if (e.isComposing) return
      if (e.key === 'ArrowDown' && searching) {
        e.preventDefault()
        first()
      }
      if (e.key === 'Enter') {
        submit()
      }
    }}
    placeholder={width < 380
      ? tr('Search', 'Chercher')
      : tr('Search Hunter Earth', 'Rechercher un lieu')}
    aria-label={tr('Find a place', 'Rechercher un lieu')}
  />
  {#if searching || hasSelection}<button aria-label={tr('Close', 'Fermer')} on:click={dismiss}>
      ×
    </button>{/if}
</div>
