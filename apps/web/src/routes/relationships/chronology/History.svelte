<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { Archive, Faction, Select, Period } from '../model'
  import { changes } from './changes'
  import Crest from '../Crest.svelte'
  let {
    data,
    active,
    select,
    period,
  }: { data: Archive; active: Faction; select: Select; period: Period } = $props()
  const dates = $derived(data.chapters.filter((n) => n < data.chapter))
  const fr = $derived($locale === 'fr')
  const requested = $derived(period.start)
  const chapter = $derived(
    requested && dates.includes(requested)
      ? requested
      : (dates.find((d) => d <= data.chapter - 10) ?? dates.at(-1)),
  )
  let before = $state.raw<{ chapter: number; faction?: Faction }>()
  let error = $state(false)
  const diff = $derived(changes(active, before?.faction))
  $effect(() => {
    const abort = new AbortController()
    before = undefined
    error = false
    if (!chapter) return
    const url = $link('/relationships/chronology?chapter=' + chapter + '&faction=' + active.id)
    void fetch(url, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((b) => {
        if (!abort.signal.aborted) before = b
      })
      .catch(() => {
        if (!abort.signal.aborted) error = true
      })
    return () => abort.abort()
  })
</script>

<div class="dates">
  <label
    >{fr ? 'Depuis le chapitre' : 'Since chapter'}
    <select
      value={chapter}
      onchange={(e) => period.change(e.currentTarget.value)}
      aria-label={fr ? 'Chapitre de départ' : 'Starting chapter'}
    >
      {#each dates as n (n)}<option value={n}>{n}</option>{/each}
    </select></label
  >
  <span>→ {fr ? 'chapitre' : 'chapter'} {data.chapter}</span>
</div>
{#if !chapter}<p>{fr ? 'Premier chapitre disponible.' : 'First available chapter.'}</p>
{:else if error}<p>{fr ? 'Archives indisponibles.' : 'Archive unavailable.'}</p>
{:else if before}
  <h3>
    {before.faction?.members.length ?? 0} → {active.members.length}
    {fr ? 'membres' : 'members'}
  </h3>
  {#each diff as row (row.id)}
    {@const old = row.previous}
    {@const now = row.current}
    <a
      class="record"
      href={$link(
        '/relationships?view=org&faction=' +
          active.id +
          '&person=' +
          row.id +
          '&chapter=' +
          (now ? data.chapter : before.chapter),
      )}
      onclick={(ev) => {
        if (now) {
          ev.preventDefault()
          select(active.id, row.id)
        }
      }}
    >
      <Crest faction={active} person={(now ?? old)?.member} size={34} />
      <div>
        <b>{row.name}</b>
        <p>
          {#if !old}{fr ? 'Arrivée' : 'Joined'} · {now?.member.role}
          {:else if !now}{fr ? 'Départ' : 'Left'} · {old.member.role}
          {:else if old.managers === now.managers}{old.member.role} → {now.member.role}
          {:else}{old.managers || old.member.role} → {now.managers || now.member.role}{/if}
        </p>
      </div>
    </a>
  {:else}<p>
      {fr ? 'Aucun changement de rattachement documenté.' : 'No documented reporting changes.'}
    </p>{/each}
  <h3>{fr ? 'Événements de la période' : 'Events in this period'}</h3>
  {#each data.postings.filter((p) => p.chapter > before!.chapter && (p.target === 'f:' + active.id || active.members.some((m) => m.id === p.id))) as event (event)}
    <a
      class="record"
      href={$link(
        '/relationships?view=org&chapter=' +
          event.chapter +
          '&faction=' +
          active.id +
          '&person=' +
          event.id,
      )}><b>Ch. {event.chapter}</b><span>{event.text}</span></a
    >
  {:else}<p>{fr ? 'Aucun événement répertorié.' : 'No recorded events.'}</p>{/each}
{:else}<p>…</p>{/if}

<style>
  .dates,
  .dates label {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  select {
    background: #edf1f6;
    padding: 6px;
    border-radius: 6px;
    font: inherit;
    color: inherit;
  }
</style>
