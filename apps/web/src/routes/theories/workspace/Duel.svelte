<script lang="ts">
  import { goto } from '$app/navigation'
  import { theoryLabel } from './labels'
  import { locale, link, theoryEdition } from '$lib/i18n'
  import type { PageData } from '../arena/$types'
  import type { Panel } from './panels'
  import Workspace from './Workspace.svelte'
  import Cover from './Cover.svelte'
  import Portrait from './Portrait.svelte'
  import Icon from './Icon.svelte'
  import { chooseGroup, duelPath, nextPair, voteKey, actorName } from './library'
  import { settings, update, vote } from './preferences'
  import './duel.css'

  type Match = NonNullable<PageData['match']>
  type Side = Match['sides'][number]
  let { data, match, panel }: { data: PageData; match: Match; panel: Panel } = $props()
  const fr = $derived($locale === 'fr')
  const ids = $derived(match.sides.map((s) => s.id))
  const group = $derived(chooseGroup(data.dossiers, ids))
  const available = $derived(data.dossiers.filter((g) => g.ids.length > 1))
  const current = $derived(
    data.feature?.[$locale] ??
      group?.question[$locale] ??
      (fr ? 'Comparer deux pistes' : 'Compare two theories'),
  )
  const options = $derived.by(() => {
    const members = new Set(group?.ids)
    return [...data.choices].sort((a, b) => Number(members.has(b.id)) - Number(members.has(a.id)))
  })
  const path = (pair: string[]) => $link(duelPath(pair, data.chapter))
  const next = $derived(
    nextPair(
      available,
      ids,
      options.map((o) => o.id),
    ),
  )
  const key = $derived(voteKey(data.chapter, match.sides))
  const picked = $derived(match.sides.find((side) => side.id === $settings.votes[key]))
  const activePath = $derived(
    data.feature ? data.feature.path + '?chapter=' + data.chapter : duelPath(ids, data.chapter),
  )
  $effect(() => {
    const pair = ids
    update(() => ({ pair }))
  })
  function swap(index: number, id: string) {
    const pair = ids.slice()
    pair[index] = id
    void goto(path(pair))
  }
  function openGroup(slug: string) {
    const next = available.find((g) => g.slug === slug)
    if (next) void goto(path(next.ids.slice(0, 2)))
  }
  function subject(side: Side) {
    const actor = side.current.hypotheses[0].actors[0]
    if (!actor) return undefined
    const name = actorName(actor)
    const localized = $theoryLabel(name)
    return side.current.title[$locale].includes(localized) ? localized : undefined
  }
  function clue(side: Side) {
    const evidence = side.assessment.claims.flatMap((claim) => claim.evidence)
    const support = evidence.find((e) => e.effect === 'support' || e.effect === 'confirm')
    const objection = evidence.find((e) => e.effect === 'objection' || e.effect === 'refute')
    const point = side.points[0]
    const review = point?.review
    return {
      reason: support?.reason ?? review?.reason,
      support: !!support,
      objection: objection?.reason ?? review?.objection,
      test: point?.test ?? side.current.hypotheses[0].test,
    }
  }
</script>

<Workspace chapter={data.chapter} arena arenaPath={activePath} reference="analysis" {panel}>
  {#snippet notice()}
    {#if picked}
      <span class="bw-pill decision" role="status"
        ><Icon name="check" size={16} />{fr ? 'Mon choix' : 'My pick'} · {subject(picked) ??
          (fr ? 'Piste ' : $theoryLabel('Theory') + ' ') + (ids[0] === picked.id ? 'A' : 'B')}
        <button onclick={() => vote(key, picked.id)}>{fr ? 'Annuler' : 'Undo'}</button>
      </span>
    {/if}
  {/snippet}
  <div class="bw-arena">
    <header class="bw-panel">
      {#if group}<span class="seal"><Cover slug={group.slug} /></span>{/if}
      <div class="heading">
        <p><Icon name="swords" size={16} />{fr ? 'Arène des théories' : 'Theory Arena'}</p>
        <h1>
          {current}
          {#if available.length}
            <Icon name="down" />
            <select
              aria-label={fr ? 'Changer de dossier' : $theoryLabel('Switch topic')}
              value={group?.slug ?? ''}
              onchange={(event) => openGroup(event.currentTarget.value)}
            >
              <option value="" disabled>{fr ? 'Dossiers' : 'Topics'}</option>
              {#each available as g (g.slug)}<option value={g.slug}>{g.question[$locale]}</option
                >{/each}
            </select>
          {/if}
        </h1>
      </div>
      {#if group}
        <a
          class="notebook-link"
          aria-label={fr ? 'Carnet' : $theoryLabel('Notebook')}
          href={$link(group.path + '?chapter=' + data.chapter + '&track=' + ids[0])}
          ><Icon name="book" size={16} /><span>{fr ? 'Carnet' : 'Notebook'}</span></a
        >
      {/if}
      <a
        class="bw-soft next"
        aria-label={fr ? 'Duel suivant' : $theoryLabel('Next duel')}
        href={path(next)}
      >
        <Icon name="shuffle" size={16} /><span>{fr ? 'Duel suivant' : 'Next duel'}</span>
      </a>
    </header>
    <div class="duel">
      {#each match.sides as side, i (side.id)}
        {@const actor = side.current.hypotheses[0].actors[0]}
        {@const name = subject(side)}
        {@const info = clue(side)}
        {@const sidePath = $link(side.path + '?chapter=' + data.chapter)}
        {@const mine = picked?.id === side.id}
        <article class="bw-panel" class:rightside={i === 1}>
          <div class="challenger">
            <Portrait {actor} size={56} />
            <div>
              <h3><a href={sidePath}>{name ?? side.current.title[$locale]}</a></h3>
              <p>
                {name
                  ? ($theoryEdition
                      ? side.current.title
                      : (side.brief.subtitle ?? side.current.title))[$locale]
                  : side.current.sources[0].author}
              </p>
            </div>
            <label class="picker">
              <Icon name="down" />
              <select
                aria-label={(fr ? 'Changer la piste ' : $theoryLabel('Change theory') + ' ') +
                  (i ? 'B' : 'A')}
                value={side.id}
                onchange={(event) => swap(i, event.currentTarget.value)}
              >
                {#each options as option (option.id)}
                  {#if option.id !== ids[1 - i]}<option value={option.id}
                      >{option.title[$locale]} · {option.author}</option
                    >{/if}
                {/each}
              </select>
            </label>
          </div>
          <p class="lead">{($theoryEdition ? side.current.summary : side.brief.lead)[$locale]}</p>
          {#if info.reason}
            <section>
              <h4>
                <Icon name="clue" size={17} />{info.support
                  ? fr
                    ? 'Indice'
                    : 'Evidence'
                  : fr
                    ? 'Analyse'
                    : 'Review'}
              </h4>
              <p>{info.reason[$locale]}</p>
            </section>
          {/if}
          <section>
            <h4>
              <Icon name="scale" size={17} />{info.objection
                ? 'Objection'
                : fr
                  ? 'À vérifier'
                  : 'To check'}
            </h4>
            <p>{(info.objection ?? info.test)[$locale]}</p>
          </section>
          <div class="choice">
            <button
              class="vote"
              aria-pressed={mine}
              title={fr
                ? 'Choix privé sur cet appareil'
                : $theoryLabel('Private choice on this device')}
              onclick={() => vote(key, side.id)}
            >
              <Icon name={mine ? 'check' : 'vote'} />{mine
                ? fr
                  ? 'Mon choix'
                  : 'My pick'
                : fr
                  ? 'Voter pour cette piste'
                  : 'Vote for this theory'}
            </button>
            <a
              class="bw-small"
              href={sidePath}
              aria-label={(fr ? 'Lire la piste' : $theoryLabel('Read theory')) +
                ' · ' +
                side.current.title[$locale]}><Icon name="book" /></a
            >
          </div>
        </article>
      {/each}
      <span class="versus" aria-hidden="true"></span>
    </div>
  </div>
</Workspace>
