<script lang="ts">
  import { page } from '$app/stores'
  import { locale } from '$lib/i18n'
  import { changes } from './chart'
  import { savedName, word, nameOf, type Lab, type Snapshot, type Saved } from './model'
  import Vessel from './Vessel.svelte'
  let {
    data,
    deck,
    changeDeck,
    chooseVersion,
    saved,
  }: {
    data: Lab
    deck: string
    changeDeck: (d: string) => void
    chooseVersion: (id: string) => void
    saved: Saved[]
  } = $props()
  let fr = $derived($locale === 'fr')
  let point = $state(1)
  let focus = $state('')
  let versions = $derived(
    saved.filter((s) => s.id !== data.branch.branch.id && s.fork === data.history.fork),
  )
  let views = $derived(
    data.compare
      ? [
          { title: 'Canon', view: data.compare.canon },
          { title: 'Version A', view: data },
          ...(data.compare.other ? [{ title: 'Version B', view: data.compare.other }] : []),
        ]
      : [],
  )
  function diff(view: Snapshot) {
    return changes(data.compare!.canon, view)
  }
</script>

{#if data.compare}
  <section class="compare">
    <div class="head">
      <strong
        >{fr ? 'Comparaison avec le point de départ' : 'Compared with the starting point'}</strong
      >
      {#if !data.history.shared}
        <select
          aria-label="Version B"
          onchange={(e) => {
            point = e.currentTarget.value ? 2 : 1
            chooseVersion(e.currentTarget.value)
          }}
        >
          <option value="">{fr ? 'Ajouter la version B' : 'Add version B'}</option>
          {#each versions as savedVersion (savedVersion.id)}
            <option
              value={savedVersion.id}
              selected={$page.url.searchParams.get('compare') === savedVersion.id}
              >{savedName(savedVersion, fr)}</option
            >
          {/each}
        </select>
      {/if}
    </div>
    {#if !versions.length && !data.history.shared}<p>
        {fr
          ? 'Crée une variante au même point de départ pour ajouter une version B.'
          : 'Create a variant at the same starting point to add version B.'}
      </p>{/if}
    {#if data.compare.missing}<p role="alert">
        {fr ? 'Cette version n’est plus disponible.' : 'This version is no longer available.'}
      </p>{/if}
    {#if focus}<button class="focus" onclick={() => (focus = '')}>{focus} ×</button>{/if}
    <div class="tabs">
      {#each views as item, i (item.title)}<button
          aria-pressed={i === Math.min(point, views.length - 1)}
          onclick={() => (point = i)}>{item.title}</button
        >{/each}
    </div>
    <div class="panes">
      {#each views as item, i (item.title)}
        {@const delta = diff(item.view)}
        <article class:show={i === Math.min(point, views.length - 1)}>
          <div class="map">
            <Vessel
              {data}
              view={item.view}
              {deck}
              {changeDeck}
              choose={(markers) =>
                (focus = markers.map((m) => m.label.replace(/ Body$/, '')).join(', '))}
              mini
            />
          </div>
          <div class="diff">
            <h3>{item.title}</h3>
            <p>
              {item.view.markers.length}
              positions · {item.view.effects.filter((e) => e.state === 'ACTIVE').length}
              {fr ? 'effets actifs' : 'active effects'}
            </p>
            {#if i}
              {#each delta.moves as m (m.id)}
                {@const from = data.compare.canon.markers.find((c) => c.id === m.id)}
                <div>
                  <strong>{m.label.replace(/ Body$/, '')}</strong><br />{from?.locationLabel ?? '—'} →
                  {m.locationLabel ?? '—'}
                </div>
              {/each}
              {#each delta.removed as m (m.id)}<div>− {m.label.replace(/ Body$/, '')}</div>{/each}
              {#each delta.effects as effect (effect)}
                <div>
                  + {word(effect.kind, fr)} · {word(effect.state, fr)}<br />{nameOf(
                    data,
                    effect.source,
                  )} → {effect.targets.map((id) => nameOf(data, id)).join(', ') || '—'}
                </div>
              {/each}
              {#each delta.lost as effect (effect)}
                <div>− {word(effect.kind, fr)} · {word(effect.state, fr)}</div>
              {/each}
              {#if !(delta.moves.length + delta.effects.length + delta.removed.length + delta.lost.length)}
                <p>{fr ? 'Positions et effets inchangés.' : 'Positions and effects unchanged.'}</p>
              {/if}
            {:else}
              <div>{data.events.find((e) => e.id === data.history.fork)?.title}</div>
            {/if}
          </div>
        </article>
      {/each}
    </div>
  </section>
{/if}

<style>
  .compare {
    display: flex;
    flex-direction: column;
    min-height: 0;
    grid-column: 1/-1;
    background: var(--paper);
  }
  .head,
  .tabs {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
  }
  .focus {
    font-size: 0.84rem;
    text-align: left;
    padding: 8px 16px;
    max-height: 90px;
    overflow: auto;
    color: var(--gold);
  }
  .compare .head select {
    max-width: 260px;
  }
  .head strong {
    font-weight: 500;
    font-size: 0.95rem;
  }
  .panes {
    display: flex;
    gap: 1px;
    background: var(--seam);
    flex: 1;
    min-height: 0;
  }
  article {
    display: grid;
    grid-template-rows: minmax(160px, 62%) 1fr;
    min-width: 0;
    flex: 1;
    background: var(--paper);
  }
  .map {
    position: relative;
  }
  .diff {
    overflow: auto;
    padding: 16px;
    font-size: 0.86rem;
  }
  .diff div {
    border-top: 1px solid var(--seam);
    padding-block: 8px;
    line-height: 1.55;
  }
  p {
    color: var(--quiet);
    margin-bottom: 8px;
    font-size: 0.8rem;
  }
  .compare > p {
    padding-inline: 16px;
  }
  h3 {
    margin-bottom: 6px;
    color: var(--gold);
    font-size: 1rem;
  }
  .tabs {
    display: none;
  }
  @media (max-width: 850px) {
    article:not(.show) {
      display: none;
    }
    .tabs {
      display: flex;
      padding-block: 0;
      gap: 0;
    }
    .tabs button {
      flex: 1;
      min-height: 44px;
      font-size: 13px;
      border-bottom: 2px solid transparent;
    }
    .tabs button[aria-pressed='true'] {
      color: var(--gold);
      border-color: currentColor;
    }
    .head {
      padding-bottom: 4px;
    }
    .head strong {
      display: none;
    }
    .compare .head select {
      max-width: none;
    }
    article {
      grid-template-rows: minmax(135px, 55%) 1fr;
    }
  }
</style>
