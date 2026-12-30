<script lang="ts">
  import { locale } from '$lib/i18n'
  import { eventTitle } from '$lib/utils/displayNames'
  import {
    neutral,
    subjects,
    type Frame,
    type Venue,
    type Camera,
  } from '$lib/reconstruction/film/model'
  import type { Player, Panel } from '$lib/reconstruction/film/player.svelte'
  import { feeds } from '$lib/reconstruction/film/feeds'
  import Studio from './Studio.svelte'
  import Branch from './Branch.svelte'
  import Causes from './Causes.svelte'
  import './panels.css'
  let {
    player: p,
    frame,
    venues,
    links,
    fr,
    close,
    open,
    fallback,
  }: {
    player: Player
    frame: Frame
    venues: Venue[]
    links: { eventId: string; bodyId: string }[]
    fr: boolean
    close: () => void
    open: (key: Panel) => void
    fallback: boolean
  } = $props()
  const cast = $derived(frame.actors.filter((a) => a.shown))
  const targets = $derived(subjects(frame.actors, p.picks, p.views))
  const lead = $derived(
    cast.find((a) => a.entityId === p.picks[0]) ?? feeds(p, frame)[0]?.actor ?? cast[0],
  )
  const multi = $derived(p.mode === 'multi')
  const options = $derived({
    director: fr ? 'Réalisation automatique' : 'Automatic direction',
    eyes: fr ? 'Première personne' : 'First person',
    shoulder: fr ? 'Troisième personne' : 'Third person',
    portrait: fr ? 'Gros plan' : 'Close-up',
    free: fr ? 'Caméra libre' : 'Free camera',
  })
  function camera(key: Camera) {
    const target = lead
    p.show(multi ? 'multi' : 'scene')
    p.camera = key
    if (key === 'eyes' && target?.character) {
      p.observer = target.character
      p.picks = [target.entityId]
    }
    if (key === 'director' && !multi) p.picks = []
    if (['shoulder', 'portrait'].includes(key) && !multi && target) p.picks = [target.entityId]
  }
  function assign(id: string, slot = 0) {
    p.stopEdit()
    if (!id) {
      p.picks = []
      return
    }
    p.pick(frame, id, slot)
    if (!multi) {
      p.mode = 'scene'
      if (p.camera === 'eyes')
        p.observer = cast.find((a) => a.entityId === id)?.character ?? p.observer
    }
  }
  function bound(first: boolean, index: number) {
    if (first) {
      p.first = index
      p.last = Math.max(index, p.last)
    } else {
      p.last = index
      p.first = Math.min(index, p.first)
    }
  }
</script>

<div class="film-panel">
  {#if p.panel === 'studio'}<Studio player={p} {frame} {fr} {close} {fallback} />
  {:else if p.panel === 'causes'}<Causes player={p} {frame} {links} {fr} {close} {open} />
  {:else if p.panel === 'branch'}<Branch player={p} {frame} {venues} {fr} {fallback} />
  {:else if p.panel === 'playback'}
    <h3>{fr ? 'De quel événement à quel événement ?' : 'Which events should play?'}</h3>
    {#each [true, false] as start (start)}
      <label
        >{start ? (fr ? 'Entrée' : 'In') : fr ? 'Sortie' : 'Out'}
        <select
          value={start ? p.first : p.last}
          onchange={(e) => bound(start, Number(e.currentTarget.value))}
        >
          {#each p.entries as row, i (row.event.id)}<option value={i}
              >{i + 1} · Ch. {row.chapter.number}{#if !frame.subjective}
                — {eventTitle(row.event.title, $locale)}{/if}</option
            >{/each}
        </select></label
      >
      <button onclick={() => bound(start, p.index)}
        >{fr ? 'Utiliser l’événement actuel' : 'Use current event'} ({p.index + 1})</button
      >
    {/each}
    <label class="inline"
      ><input type="checkbox" bind:checked={p.loop} />{fr
        ? 'Répéter la plage'
        : 'Repeat range'}</label
    >
    <div class="row">
      <button
        onclick={() => {
          p.first = 0
          p.last = p.entries.length - 1
          p.loop = false
        }}>{fr ? 'Tout le voyage' : 'Full journey'}</button
      >
      <button
        class="primary"
        onclick={() => {
          p.choose(p.direction === 1 ? p.first : p.last)
          p.toggle()
          close()
        }}>{fr ? 'Lire la plage' : 'Play range'}</button
      >
    </div>
  {:else if p.panel === 'views'}
    {#if !fallback}
      {#if multi}
        <div class="row">
          {#each [2, 3, 4] as n (n)}<button
              aria-pressed={p.views === n}
              onclick={() => {
                p.stopEdit()
                p.views = n
                p.picks = subjects(frame.actors, p.picks, n)
              }}>{n} {fr ? 'vues' : 'views'}</button
            >{/each}
        </div>
        {#each Array(p.views) as _, i (i)}<label
            >{fr ? 'Caméra' : 'Camera'}
            {i + 1}<select
              value={targets[i] ?? ''}
              onchange={(e) => assign(e.currentTarget.value, i)}
            >
              {#if !frame.actors.some((a) => a.entityId === targets[i])}<option value="">—</option
                >{/if}
              {#each frame.actors as a (a.entityId)}<option value={a.entityId}
                  >{a.name} · {a.locationLabel ?? '—'}</option
                >{/each}</select
            ></label
          >{/each}
        <button
          onclick={() => {
            p.stopEdit()
            p.picks = subjects(frame.actors, [], p.views)
          }}>{fr ? 'Choix automatique des personnages' : 'Choose subjects automatically'}</button
        >
      {:else}
        <label
          >{fr ? 'Personnage à cadrer' : 'Camera subject'}<select
            value={p.picks[0] ?? ''}
            onchange={(e) => assign(e.currentTarget.value)}
          >
            <option value="">{fr ? 'Selon l’événement' : 'Follow event'}</option>
            {#each cast as a (a.entityId)}<option value={a.entityId}
                >{a.name} · {a.locationLabel}</option
              >{/each}</select
          ></label
        >
      {/if}
      <div class="stack">
        {#each Object.entries(options) as [key, title] (key)}
          {#if !multi || key !== 'eyes'}<button
              disabled={key === 'eyes' && !lead?.character}
              aria-pressed={p.camera === key && p.film}
              onclick={() => camera(key as Camera)}>{title}</button
            >{/if}
        {/each}
      </div>
      <label class="row"
        ><input type="checkbox" bind:checked={p.life} />{fr
          ? 'Vie à bord hors lecture'
          : 'Ambient movement between takes'}</label
      >
      {#if !multi && lead}<p>
          {fr
            ? 'En première personne, vous voyez uniquement les présences connues de'
            : 'In first person, visibility is restricted to what is known by'}
          {lead.name}.
        </p>{/if}
      <p>
        {fr
          ? 'Glissez pour pivoter. Utilisez la molette ou pincez pour zoomer. Maj + glisser déplace la caméra.'
          : 'Drag to orbit. Scroll or pinch to zoom. Shift-drag to pan.'}
      </p>
      <div class="row">
        <button onclick={() => p.setAngle(neutral())}>{fr ? 'Recentrer' : 'Recenter'}</button
        ><button onclick={close}>{fr ? 'Revenir au plan' : 'Close'}</button>
      </div>
      {#if !frame.subjective}<button onclick={() => p.show('walk')}
          >{fr ? 'Explorer à pied' : 'Walk the decks'} →</button
        >{/if}
    {:else}<p>
        {fr ? 'La vue en coupe reste disponible sans WebGL.' : 'The cutaway works without WebGL.'}
      </p>{/if}
  {/if}
</div>
