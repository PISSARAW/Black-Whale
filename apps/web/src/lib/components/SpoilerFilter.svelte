<script lang="ts">
  import { page } from '$app/stores'
  import { locale, t } from '$lib/i18n'
  import VoyageIcon from './home/VoyageIcon.svelte'

  let {
    limit,
    chapters,
    compact = false,
    featured = false,
  }: {
    limit: number | null
    chapters: { first: number; last: number } | null
    compact?: boolean
    featured?: boolean
  } = $props()

  // A plain form posting to /spoiler-limit: the cap is a cookie every loader
  // reads on the server, so it has to be set by a request, and doing it this way
  // keeps the control working with JavaScript off. The action is deliberately
  // unprefixed — it is an endpoint, not a localized page — and the locale rides
  // back on `redirectTo`.
  let redirectTo = $derived(`${$page.url.pathname}${$page.url.search}`)

  let summary = $derived(
    limit === null ? $t.layout.spoiler.summaryFull : $t.layout.spoiler.summaryLimited(limit),
  )
  let details: HTMLDetailsElement
  let open = $state(false)
  const fr = $derived($locale === 'fr')
  const filterIcon = $derived(limit === null ? 'shield' : 'protected')
  function closePanel() {
    open = false
    details.querySelector('summary')?.focus()
  }

  $effect(() => {
    if (!featured) return
    if (!open) {
      details.querySelector('form')?.reset()
      return
    }
    function dismiss(event: Event) {
      if (!details.contains(event.target as Node)) open = false
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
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

<details bind:this={details} bind:open class="spoiler-filter" class:compact class:featured>
  <summary
    aria-label={featured ? undefined : $t.layout.spoiler.label}
    title={$t.layout.spoiler.intro}
  >
    {#if featured}
      <VoyageIcon name={filterIcon} />
      <span class="filter-label">
        {$locale === 'fr' ? 'Anti-spoilers' : 'Spoiler filter'}
        <span class="filter-state" class:inactive={limit === null}
          >{limit === null ? ($locale === 'fr' ? 'Désactivé' : 'Off') : `Ch. ${limit}`}</span
        >
      </span>
    {:else}
      <i class="dot" class:capped={limit !== null} aria-hidden="true"></i>
      <span>{summary}</span>
    {/if}
  </summary>

  <form class="panel" method="POST" action="/spoiler-limit">
    <input type="hidden" name="redirectTo" value={redirectTo} />

    {#if featured}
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
    {:else}
      <p class="intro">{$t.layout.spoiler.intro}</p>
    {/if}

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
        placeholder={featured
          ? fr
            ? 'N° de chapitre'
            : 'Chapter number'
          : String(chapters?.last ?? '')}
      />
    </label>

    {#if chapters}
      <small>{$t.layout.spoiler.rangeHint(chapters.first, chapters.last)}</small>
    {/if}

    <div class="actions">
      <button type="submit" name="intent" value="apply">{$t.layout.spoiler.apply}</button>
      {#if !featured || limit !== null}
        <button
          type="submit"
          name="intent"
          value="clear"
          formnovalidate
          class="ghost"
          disabled={limit === null}
        >
          {featured ? (fr ? 'Désactiver' : 'Turn off') : $t.layout.spoiler.clear}
        </button>
      {/if}
    </div>
  </form>
</details>

<style>
  .spoiler-filter {
    position: relative;
  }

  summary {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.45rem;
    border-radius: 0.3rem;
    color: var(--text-faint);
    cursor: pointer;
    font: inherit;
    letter-spacing: inherit;
    list-style: none;
    text-transform: uppercase;
    white-space: nowrap;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover,
  details[open] summary {
    background: rgba(255, 255, 255, 0.04);
    color: var(--text-primary);
  }

  .dot {
    width: 0.35rem;
    height: 0.35rem;
    flex: none;
    border: 1px solid currentColor;
    border-radius: 50%;
  }

  .dot.capped {
    border-color: var(--accent-gold);
    background: var(--accent-gold);
    box-shadow: 0 0 8px var(--accent-gold-glow);
  }

  .panel {
    position: absolute;
    z-index: 90;
    top: calc(100% + 0.45rem);
    right: 0;
    display: grid;
    width: 17rem;
    gap: 0.6rem;
    border: 1px solid var(--line-default);
    border-radius: var(--radius-sm);
    background: linear-gradient(150deg, rgba(19, 30, 40, 0.98), rgba(7, 10, 12, 0.99));
    box-shadow: 0 22px 50px rgba(0, 0, 0, 0.45);
    padding: 0.85rem 0.9rem;
    text-transform: none;
  }

  .intro {
    margin: 0;
    color: var(--text-muted);
    font-family: var(--font-body, inherit);
    font-size: 0.72rem;
    letter-spacing: 0;
    line-height: 1.45;
  }

  label {
    display: grid;
    gap: 0.3rem;
  }

  label span {
    color: var(--accent-gold);
    font-size: 0.52rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  input[type='number'] {
    min-height: 2.25rem;
    padding: 0 0.55rem;
    border: 1px solid var(--line-default);
    border-radius: var(--radius-sm);
    background: rgba(0, 0, 0, 0.35);
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 0.85rem;
    letter-spacing: 0.04em;
  }

  small {
    color: var(--text-faint);
    font-size: 0.52rem;
    letter-spacing: 0.12em;
  }

  .actions {
    display: flex;
    gap: 0.4rem;
  }

  .actions button {
    flex: 1;
    min-height: 2.25rem;
    border: 1px solid var(--line-default);
    border-radius: var(--radius-sm);
    background: var(--accent-gold-glow);
    color: var(--accent-gold-bright);
    cursor: pointer;
    font-family: var(--font-mono);
    font-size: 0.56rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .actions button:hover {
    border-color: var(--line-strong);
    color: var(--text-primary);
  }

  .actions .ghost {
    background: transparent;
    color: var(--text-muted);
  }

  .actions .ghost:disabled {
    color: var(--text-faint);
    cursor: default;
    opacity: 0.5;
  }

  /* In the mobile drawer and on the map toolbar the panel has no header row to
     hang from, so it opens inline instead of over the page. */
  .compact .panel {
    position: static;
    width: auto;
    box-shadow: none;
  }

  .compact summary {
    min-height: 2.75rem;
    padding-inline: 0.6rem;
    border: 1px solid var(--line-subtle);
  }

  .featured summary {
    min-height: 44px;
    padding: 0.25rem 0.65rem;
    border-radius: 2rem;
    color: var(--text-primary);
    font: inherit;
    text-transform: none;
  }
  .featured summary:is(:hover, :focus-visible),
  .featured[open] summary {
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
  .featured .panel {
    position: fixed;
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
  .featured header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-right: -0.55rem;
  }
  .featured strong {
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
  .featured .intro {
    margin-top: -0.45rem;
    color: #4c5a6e;
    font: inherit;
  }
  .featured label span,
  .featured small,
  .featured .actions button {
    font: 500 0.875rem/1.4 system-ui;
    letter-spacing: normal;
    text-transform: none;
    color: inherit;
  }
  .featured small {
    color: #546274;
    font-size: 0.8rem;
    margin-top: -0.45rem;
    font-weight: 400;
  }
  .featured input[type='number'] {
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
  .featured input::placeholder {
    color: #687485;
  }
  .featured .actions button {
    min-height: 44px;
    border: none;
    border-radius: 2rem;
    background: #1259af;
    color: white;
  }
  .featured .actions .ghost {
    background: #e0ebfc;
    color: #104da4;
  }
  .featured .actions button:hover {
    filter: brightness(0.92);
  }
  .featured .panel :focus-visible {
    outline: 2px solid #175abc;
    outline-offset: 2px;
  }
  @media (max-height: 380px) {
    .featured .panel {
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
    .featured summary {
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
