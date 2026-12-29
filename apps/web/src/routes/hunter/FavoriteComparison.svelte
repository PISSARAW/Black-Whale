<script lang="ts">
  import { link } from '$lib/i18n'
  import type { BackupStatus } from './backup'
  import Icon from './Icon.svelte'

  export let status: BackupStatus
  export let fr: boolean
  export let restore: () => void

  async function loadTitles(path: string, limit: number) {
    const titles = new Map<string, string>()
    if (limit === 0) return titles
    const suffix = Number.isFinite(limit) ? '?chapter=' + limit : ''
    try {
      const response = await fetch(path + suffix, {
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      })
      if (response.ok) return new Map<string, string>(await response.json())
    } catch {
      // The comparison and merge still work without catalogue titles.
    }
    return titles
  }

  $: chapter = status.titleLimit
  $: catalogue = loadTitles($link('/hunter/titles'), chapter)
  $: lists = status.lists
  $: groups = [
    { label: fr ? 'En commun' : 'In common', ids: lists.common },
    { label: fr ? 'Sur cet appareil seulement' : 'Only on this device', ids: lists.deviceOnly },
    { label: fr ? 'Sur Hunter ID seulement' : 'Only on Hunter ID', ids: lists.accountOnly },
  ].filter((group) => group.ids.length)

  function unavailable(total: number, fr: boolean) {
    if (total === 1) return fr ? 'Théorie masquée ou indisponible' : 'Hidden or unavailable theory'
    return fr
      ? `${total} théories masquées ou indisponibles`
      : `${total} hidden or unavailable theories`
  }

  function summary({ rows, lists, sameSizeMismatch }: BackupStatus, fr: boolean) {
    const common = lists.common.length
    if (!sameSizeMismatch)
      return fr
        ? `${rows[0].favorites} sur cet appareil, ${rows[1].total} sur Hunter ID.`
        : `${rows[0].favorites} on this device, ${rows[1].total} on Hunter ID.`
    const total = rows[0].total
    if (!common) return fr ? 'Aucun favori en commun.' : 'No favorites in common.'
    if (fr)
      return `${total === 2 ? 'Deux' : total} favoris par liste, dont ${common === 1 ? 'un' : common} en commun.`
    return `${total === 2 ? 'Two' : total} favorites in each list, ${common === 1 ? 'one' : common} in common.`
  }

  function warning(ids: string[], titles: Map<string, string>, fr: boolean) {
    if (ids.length > 1)
      return fr
        ? `Les ${ids.length} favoris présents uniquement sur Hunter ID seront retirés de ta sauvegarde.`
        : `The ${ids.length} favorites only on Hunter ID will be removed from your backup.`
    const title = titles.get(ids[0])
    if (!title)
      return fr
        ? 'Un favori masqué ou indisponible sera retiré de ta sauvegarde.'
        : 'One hidden or unavailable favorite will be removed from your backup.'
    return fr
      ? `« ${title} » sera retiré de ta sauvegarde.`
      : `“${title}” will be removed from your backup.`
  }
</script>

<div class="comparison">
  {#if !status.differentLimit}
    <p class="summary">{summary(status, fr)}</p>
  {/if}
  {#await catalogue}
    <p role="status">{fr ? 'Chargement des titres…' : 'Loading titles…'}</p>
  {:then titles}
    <dl>
      {#each groups as group (group.label)}
        {@const visible = group.ids.filter((id) => titles.has(id))}
        {@const hidden = group.ids.length - visible.length}
        <dt>{group.label}{group.ids.length > 1 ? ' · ' + group.ids.length : ''}</dt>
        <dd>
          {#each visible.slice(0, 3) as id (id)}
            <div>{titles.get(id)}</div>
          {/each}
          {#if visible.length > 3}
            <details class="more">
              <summary
                >{fr ? 'Autres titres' : 'More titles'} · {visible.length - 3}
                <Icon name="down" size={16} /></summary
              >
              {#each visible.slice(3) as id (id)}
                <div>{titles.get(id)}</div>
              {/each}
            </details>
          {/if}
          {#if hidden}<div class="unavailable">{unavailable(hidden, fr)}</div>{/if}
        </dd>
      {/each}
    </dl>
    {#if status.missing}
      {#if lists.deviceOnly.length}
        <h3>{fr ? `Garder les ${lists.total} favoris` : `Keep all ${lists.total} favorites`}</h3>
        <p>
          {fr
            ? 'Réunis les favoris sur cet appareil, puis sauvegarde la liste sur Hunter ID.'
            : 'Merge favorites on this device, then save the list to Hunter ID.'}
        </p>
      {:else}
        <h3>{fr ? 'Sur cet appareil' : 'On this device'}</h3>
        <p>
          {fr
            ? 'Ajoute les favoris manquants sans modifier ta sauvegarde.'
            : 'Add missing favorites without changing your backup.'}
        </p>
      {/if}
      <button class="action primary" on:click={restore}>
        {#if status.missing === 1}
          {fr ? 'Ajouter le favori du compte' : 'Add the favorite from your account'}
        {:else}
          {fr
            ? `Ajouter les ${status.missing} favoris du compte`
            : `Add ${status.missing} favorites from your account`}
        {/if}
      </button>
      <details class="replace">
        <summary>
          <span
            >{fr ? 'Remplacer sans fusionner' : 'Replace without merging'}
            <Icon name="down" size={16} /></span
          >
          <span class="risk" id="removal-risk">{warning(lists.accountOnly, titles, fr)}</span>
        </summary>
        <slot />
      </details>
    {/if}
  {/await}
</div>

<style>
  .comparison {
    margin-top: 1.125rem;
    overflow-wrap: anywhere;
  }
  .summary {
    margin: 0 0 1.125rem;
    color: #d2dfec;
    font-size: 1rem;
  }
  dl {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr);
    background: var(--group);
    border-radius: var(--group-radius);
    padding: 2px 1.25rem;
  }
  dt,
  dd {
    display: grid;
    align-content: center;
    gap: 0.5rem;
    min-height: 3.5rem;
    padding-block: 0.75rem;
    border-bottom: 1px solid var(--outline);
  }
  dt {
    color: #b4c6d6;
    font-size: 0.9375rem;
    font-weight: 500;
    padding-right: 1rem;
  }
  dd {
    margin: 0;
    font-weight: 600;
  }
  .unavailable {
    font-weight: 400;
    color: #c9d6e5;
  }
  dt:last-of-type,
  dd:last-of-type {
    border-bottom: none;
  }
  .comparison h3 {
    font-size: 1.25rem;
    margin: 1.75rem 0 0;
  }
  p {
    color: #c9d6e5;
    max-width: 57ch;
    margin-top: 0.5rem;
    line-height: 1.6;
    font-size: 0.9375rem;
  }
  .primary {
    margin-top: 1rem;
  }
  .replace {
    border-top: 1px solid var(--outline);
    margin-top: 1.5rem;
    padding-top: 1rem;
  }
  summary {
    list-style: none;
    color: #ffbbb4;
    font-weight: 600;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary span:first-child,
  .more summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .more summary {
    font-size: 0.875rem;
    color: var(--sky);
    min-height: 2.75rem;
  }
  .more div + div {
    margin-top: 0.5rem;
  }
  details[open] summary :global(svg) {
    transform: rotate(180deg);
  }
  .risk {
    display: block;
    margin-top: 0.375rem;
    font-weight: 400;
    color: #c1d0df;
    font-size: 0.875rem;
  }
  @media (max-width: 700px) {
    .comparison,
    .summary {
      font-size: 0.9375rem;
    }
    .summary {
      margin-bottom: 1rem;
      line-height: 1.5;
    }
    dl {
      display: block;
      padding: 3px 1rem;
    }
    dt,
    dd {
      min-height: 0;
    }
    dt {
      border: 0;
      font-size: 0.8125rem;
      font-weight: 400;
      padding: 0.625rem 0 1px;
      color: #b8cbdc;
    }
    dd {
      font-weight: 550;
      padding: 0 0 0.625rem;
    }
    .comparison h3 {
      font-size: 1.125rem;
      margin-top: 1.375rem;
    }
    p {
      font-size: 0.90625rem;
      line-height: 1.55;
    }
    .primary {
      width: 100%;
    }
    .replace {
      margin-top: 1.375rem;
    }
    .risk {
      font-size: 0.84375rem;
      line-height: 1.45;
    }
  }
</style>
