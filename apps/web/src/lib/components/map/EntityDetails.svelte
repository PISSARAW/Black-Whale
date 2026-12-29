<script lang="ts">
  import { passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import { goto } from '$app/navigation'
  import { positionCopy } from './projection/worldFilter'
  import { link, t, locale } from '$lib/i18n'
  import type { ExplainTarget } from '$lib/state/mapState.svelte'

  let {
    target,
    onClose,
    onplace,
  }: { target: ExplainTarget; onClose: () => void; onplace: (slug: string) => void } = $props()
  const portrait = $derived(
    target.kind === 'character' && target.profileSlug && !isApproximatePortrait(target.profileSlug)
      ? passengerPhoto(target.profileSlug)
      : undefined,
  )
  let status = $derived(target.kind === 'character' ? target.certainty : target.freshness)
  let objectLabel = $derived($locale === 'fr' ? 'Objet suivi' : 'Tracked object')
  let certainty = $derived(
    status === 'POSSIBLE'
      ? positionCopy[$locale].labels.POSSIBLE
      : ($t.mapUi.certainty as Record<string, string>)[status] || $t.mapUi.certainty.UNKNOWN,
  )
  function showTrail() {
    if (target.kind !== 'character' || !target.bodyId) return
    const url = new URL(window.location.href)
    url.searchParams.set('trail', target.bodyId)
    url.searchParams.delete('location')
    url.searchParams.delete('markers')
    if (url.searchParams.get('positions') === '0') url.searchParams.delete('positions')
    onClose()
    void goto(url, { noScroll: true })
  }
</script>

<aside
  class="character-card"
  aria-label={target.kind === 'character' ? $t.mapUi.characterDetails : objectLabel}
>
  <header>
    {#if portrait}<img src={portrait} width="54" height="54" alt="" />{/if}
    <div>
      <span>{target.kind === 'character' ? $t.mapUi.presenceRecord : objectLabel}</span>
      <h2>{target.subject}</h2>
    </div>
    <button type="button" aria-label={$t.common.close} onclick={onClose}>×</button>
  </header>
  <dl>
    <div>
      <dt>{$t.mapUi.location}</dt>
      <dd>
        {#if target.kind === 'character'}{target.location} · {target.tier}{:else}{target.value}{/if}
      </dd>
    </div>
    <div>
      <dt>{$t.mapUi.certaintyLabel}</dt>
      <dd>{certainty}</dd>
    </div>
    <div>
      <dt>{$t.mapUi.temporalStatus}</dt>
      <dd>{target.kind === 'character' ? target.temporalLabel : target.observedAt}</dd>
    </div>
  </dl>
  {#if target.kind === 'object'}
    {@const slug = target.locationSlug}
    {#if slug}
      <button class="trace" onclick={() => onplace(slug)}
        >{$locale === 'fr' ? 'Voir le lieu' : 'Show place'}</button
      >
    {/if}
  {:else if target.bodyId}
    <button class="trace" onclick={showTrail}>
      {$locale === 'fr' ? 'Voir les déplacements' : 'Show movements'}
    </button>
  {/if}
  {#if target.kind === 'character' && target.profileSlug}
    <a href={$link(`/characters/${target.profileSlug}`)}>{$t.mapUi.openCharacterProfile} →</a>
  {/if}
  <details open={target.kind === 'object'}>
    <summary>{$t.mapUi.provenance}</summary>
    <p>{target.source}</p>
    {#if target.kind === 'character'}<small>{target.observedAt}</small>{/if}
  </details>
</aside>

<style>
  .character-card {
    position: absolute;
    box-sizing: border-box;
    z-index: 45;
    top: 1rem;
    right: 1rem;
    width: min(22rem, calc(100% - 2rem));
    border: none;
    border-radius: 0.65rem;
    padding: 1.15rem;
    background: color-mix(in srgb, var(--surface-panel) 94%, transparent);
    color: var(--text-primary);
    box-shadow: 0 1rem 2.4rem rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(12px);
  }
  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }
  header img {
    border-radius: 50%;
    object-fit: cover;
  }
  header div {
    flex: 1;
  }
  header span,
  dt {
    color: var(--text-muted);
    font: 0.8rem var(--font-sans);
  }
  h2 {
    margin: 0.2rem 0 0;
    color: var(--accent-gold-bright);
    font:
      500 1.5rem/1.1 Georgia,
      serif;
  }
  header button {
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    border-radius: 0.35rem;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
  }
  dl {
    display: grid;
    gap: 0.5rem;
    margin: 0.9rem 0;
  }
  dl div {
    display: grid;
    grid-template-columns: 6.5rem 1fr;
    gap: 0.6rem;
  }
  dd {
    margin: 0;
    color: var(--text-secondary);
    font-size: 0.85rem;
  }
  .trace {
    width: 100%;
    margin-bottom: 0.5rem;
    cursor: pointer;
    background: #c9a04e15;
  }
  a,
  .trace {
    display: block;
    border: none;
    border-radius: 0.35rem;
    padding: 0.65rem;
    color: var(--accent-gold-bright);
    text-align: center;
    text-decoration: none;
    font-size: 0.85rem;
  }
  details {
    margin-top: 0.65rem;
    border-top: 1px solid var(--line);
    padding-top: 0.65rem;
  }
  summary {
    color: var(--text-muted);
    font-size: 0.8rem;
    cursor: pointer;
  }
  p,
  small {
    color: var(--text-muted);
    font-size: 0.78rem;
    line-height: 1.5;
  }
  @media (max-width: 760px) {
    .character-card {
      top: auto;
      right: 0;
      bottom: 0;
      width: 100%;
      border-radius: 0.65rem 0.65rem 0 0;
    }
  }
</style>
