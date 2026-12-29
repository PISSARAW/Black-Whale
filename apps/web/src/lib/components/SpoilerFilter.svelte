<script lang="ts">
  import { page } from '$app/stores'
  import { locale, t } from '$lib/i18n'
  import VoyageIcon from './home/VoyageIcon.svelte'

  let {
    limit,
    chapters,
    compact = false,
  }: {
    limit: number | null
    chapters: { first: number; last: number } | null
    compact?: boolean
  } = $props()

  // A plain form posting to /spoiler-limit: the cap is a cookie every loader
  // reads on the server, so it has to be set by a request, and doing it this way
  // keeps the control working with JavaScript off. The action is deliberately
  // unprefixed — it is an endpoint, not a localized page — and the locale rides
  // back on `redirectTo`.
  let redirectTo = $derived(`${$page.url.pathname}${$page.url.search}`)

  let details: HTMLDetailsElement
  let open = $state(false)
  const fr = $derived($locale === 'fr')
  const filterIcon = $derived(limit === null ? 'shield' : 'protected')
  function closePanel() {
    open = false
    details.querySelector('summary')?.focus()
  }

  $effect(() => {
    if (!open) {
      details.querySelector('form')?.reset()
      return
    }
    function dismiss(event: Event) {
      if (!details.contains(event.target as Node)) open = false
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      closePanel()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  })
</script>

<details bind:this={details} bind:open class="spoiler-filter" class:compact>
  <summary title={$t.layout.spoiler.intro}>
    <VoyageIcon name={filterIcon} />
    <span class="filter-label">
      {$locale === 'fr' ? 'Anti-spoilers' : 'Spoiler filter'}
      <span class="filter-state" class:inactive={limit === null}
        >{limit === null ? ($locale === 'fr' ? 'Désactivé' : 'Off') : `Ch. ${limit}`}</span
      >
    </span>
  </summary>

  <form class="panel" method="POST" action="/spoiler-limit">
    <input type="hidden" name="redirectTo" value={redirectTo} />

    <header>
      <strong><VoyageIcon name={filterIcon} />{fr ? 'Anti-spoilers' : 'Spoiler filter'}</strong>
      <button type="button" class="dismiss" aria-label={$t.common.close} onclick={closePanel}
        >×</button
      >
    </header>
    <p class="intro">
      {limit === null
        ? fr
          ? 'Le filtre est désactivé. Choisissez le dernier chapitre lu pour masquer la suite.'
          : 'The filter is off. Choose the last chapter you read to hide later events.'
        : fr
          ? `Les événements après le chapitre ${limit} sont masqués.`
          : `Events after chapter ${limit} are hidden.`}
    </p>
    <label>
      <span>{$t.layout.spoiler.chapterField}</span>
      <input
        type="number"
        name="chapter"
        inputmode="numeric"
        step="1"
        required
        min={chapters?.first ?? 0}
        max={chapters?.last}
        defaultValue={limit ?? ''}
        placeholder={fr ? 'N° de chapitre' : 'Chapter number'}
      />
    </label>

    {#if chapters}
      <small>{$t.layout.spoiler.rangeHint(chapters.first, chapters.last)}</small>
    {/if}

    <div class="actions">
      <button type="submit" name="intent" value="apply">{$t.layout.spoiler.apply}</button>
      {#if limit !== null}
        <button type="submit" name="intent" value="clear" formnovalidate class="ghost">
          {fr ? 'Désactiver' : 'Turn off'}
        </button>
      {/if}
    </div>
  </form>
</details>

<style>
  summary::-webkit-details-marker {
    display: none;
  }
  summary {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    cursor: pointer;
    list-style: none;
    white-space: nowrap;
    min-height: 44px;
    padding: 0.25rem 0.65rem;
    border-radius: 2rem;
    color: var(--text-primary);
    font: inherit;
    text-transform: none;
  }
  summary:is(:hover, :focus-visible),
  details[open] summary {
    color: #f8fafd;
    background: #ffffff20;
  }
  .filter-label {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
  }
  .filter-state {
    color: #78ebc4;
    font-size: 0.74rem;
    font-weight: 500;
  }
  .filter-state.inactive {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .compact .panel {
    position: static;
    width: auto;
    margin-top: 0.5rem;
    box-shadow: none;
  }
  .compact summary {
    border: 1px solid var(--line-subtle);
  }
  .panel {
    display: grid;
    position: fixed;
    z-index: 90;
    inset: calc(var(--header-height) + 0.4rem) 1rem auto auto;
    width: min(22rem, calc(100vw - 2rem));
    max-height: calc(100dvh - var(--header-height) - 1.25rem);
    overflow: auto;
    overscroll-behavior: contain;
    gap: 0.8rem;
    padding: 0.65rem 1.25rem 1.25rem;
    background: #f8fafd;
    color-scheme: light;
    color: #202d40;
    border: none;
    border-radius: 1.5rem;
    font: 400 0.9rem/1.45 system-ui;
    box-shadow:
      0 6px 26px #0005,
      0 1px 5px #0003;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-right: -0.55rem;
  }
  strong {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.15rem;
    font-weight: 600;
  }
  .dismiss {
    font: 400 1.45rem system-ui;
    cursor: pointer;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: none;
    color: #354353;
    border: 0;
  }
  .dismiss:hover {
    background: #e3ebf7;
  }
  label {
    display: grid;
    gap: 0.3rem;
  }
  .actions {
    display: flex;
    gap: 0.4rem;
  }
  .intro {
    margin: -0.45rem 0 0;
    color: #4c5a6e;
    font: inherit;
  }
  label span,
  small,
  .actions button {
    font: 500 0.875rem/1.4 system-ui;
    letter-spacing: normal;
    text-transform: none;
    color: inherit;
  }
  small {
    color: #546274;
    font-size: 0.8rem;
    margin-top: -0.45rem;
    font-weight: 400;
  }
  input[type='number'] {
    width: 100%;
    min-width: 0;
    min-height: 46px;
    background: white;
    border: 1px solid #8997aa;
    border-radius: 0.65rem;
    color: inherit;
    font: 400 1rem system-ui;
    padding-inline: 0.8rem;
  }
  input::placeholder {
    color: #687485;
  }
  .actions button {
    flex: 1;
    cursor: pointer;
    min-height: 44px;
    border: none;
    border-radius: 2rem;
    background: #1259af;
    color: white;
  }
  .actions .ghost {
    background: #e0ebfc;
    color: #104da4;
  }
  .actions button:hover {
    filter: brightness(0.92);
  }
  .panel :focus-visible {
    outline: 2px solid #175abc;
    outline-offset: 2px;
  }
  @media (max-height: 380px) {
    .panel {
      top: 0.5rem;
      max-height: calc(100dvh - 1rem);
      padding-block: 0.35rem 0.8rem;
      gap: 0.6rem;
    }
  }
  @media (scripting: none) {
    .dismiss {
      display: none;
    }
  }
  @media (max-width: 800px) {
    summary {
      padding-inline: 0.5rem;
      font-size: 0.8125rem;
    }
    .filter-label {
      flex-direction: column;
      gap: 0;
    }
    .filter-state {
      font-size: 0.7rem;
    }
  }
</style>
