<script lang="ts">
  import CreatorLinks from '$lib/components/CreatorLinks.svelte'
  import { publicText } from '$lib/i18n/publicText'
  import { page } from '$app/stores'
  import { goto } from '$app/navigation'
  import { tick } from 'svelte'
  import { t, link } from '$lib/i18n'
  import { aliasLabel, displayName } from '$lib/utils/displayNames'
  import { isApproximatePortrait } from '$lib/photos'
  import { activeHatsu } from '$lib/nen/hatsuState'
  import { sectionOf, sectionNames, type Profile } from './directory'
  import { useDirectory } from './directoryState.svelte'
  import { latestPosition } from './locations'
  import Icon from './Icon.svelte'
  import Portrait from './Portrait.svelte'
  import ModelViewer from './model/ModelViewer.svelte'
  import Favorite from './Favorite.svelte'
  import Overview from './Overview.svelte'
  import Relations from './Relations.svelte'
  import Powers from './Powers.svelte'
  import ActivePower from './ActivePower.svelte'
  import Journey from './Journey.svelte'
  import Archives from './Archives.svelte'

  let { profile, direct }: { profile: Profile; direct: boolean } = $props()
  const s = useDirectory()
  const p = $derived(profile.character)
  const name = $derived(displayName(p.canonicalName, s.lang))
  const tabs = $derived(
    s.fr
      ? ['Aperçu', 'Relations', 'Capacités', 'Parcours', 'Archives']
      : ['Overview', 'Relations', 'Abilities', 'Journey', 'Archives'],
  )
  const hash = $derived($page.url.hash)
  const active = $derived(sectionOf(hash))
  const powered = $derived(p.abilities.some((a) => a.id === $activeHatsu?.id))
  let map = $state(false)
  let modelOpen = $state(false)
  let chapter = $state(0)
  let subject = $state('')
  const point = $derived(
    latestPosition(
      profile.chapterTrajectory,
      active === 3 ? subject : '',
      active === 3 && chapter ? chapter : Infinity,
    ),
  )
  const places = $derived([...new Set(point?.visits.map((v) => v.location))])
  const allowFallback = $derived(active !== 3 || (!chapter && !subject))
  const deck = $derived(
    places
      .map((label) => profile.decks[label])
      .filter(Boolean)
      .at(-1) ?? (!point && allowFallback ? p.shipLocation?.tier : 0),
  )
  const location = $derived(
    places.map((place) => publicText(place, s.lang, $page.data.localizedContent)).join(' → ') ||
      [deck && s.floor(String(deck)), allowFallback && p.shipLocation?.room]
        .filter(Boolean)
        .join(' · ') ||
      $t.characterDetail.unknownLocation,
  )
  const shipChapter = $derived(active === 3 && chapter ? chapter : s.limit)
  const ship = $derived(
    '/ship?target=character%3A' +
      encodeURIComponent(p.id) +
      '&follow=' +
      (active === 3 && subject === 'consciousness' ? 'consciousness' : 'body') +
      (shipChapter == null ? '' : '&chapter=' + shipChapter),
  )
  const openMap = () => (map = !map)
  function select(i: number) {
    map = false
    void goto('#' + sectionNames[i], { noScroll: true, keepFocus: true, replaceState: true })
  }
  function switchKey(event: KeyboardEvent) {
    const keys: Record<string, number> = {
      ArrowLeft: (active + 4) % 5,
      ArrowRight: (active + 1) % 5,
      Home: 0,
      End: 4,
    }
    const i = keys[event.key]
    if (i === undefined) return
    event.preventDefault()
    select(i)
    document.getElementById('tab-' + i)?.focus()
  }
  function journeyAt(n: number) {
    chapter = n
    subject = ''
    select(3)
  }
  $effect(() => {
    const id = hash.slice(1)
    if (!id || sectionNames.includes(id)) return
    void tick().then(() => {
      const target = document.getElementById(id)
      if (!target) return
      if (target instanceof HTMLDetailsElement) target.open = true
      target.parentElement?.closest('details')?.setAttribute('open', '')
      target.scrollIntoView({ block: 'start' })
    })
  })
</script>

<article class="dossier-page" class:powered style:--power={$activeHatsu?.color} aria-label={name}>
  <div class="bw-cover">
    <div class="bw-cover-actions">
      <button type="button" class="locate" aria-haspopup="dialog" onclick={() => (modelOpen = true)}
        ><Icon name="box" />{s.fr ? 'Modèle 3D' : '3D model'}</button
      >
      <button type="button" class="locate" aria-expanded={map} onclick={openMap}
        ><Icon name="pin" />{s.fr ? 'Localiser' : 'Locate'}</button
      >
    </div>
  </div>
  {#if modelOpen}
    <ModelViewer
      id={p.id}
      {name}
      role={p.shipLocation?.role}
      restricted={!s.wide}
      fr={s.fr}
      close={() => (modelOpen = false)}
    />
  {/if}
  <div class="bw-profile-id">
    <Portrait id={p.id} {name} primary />
    <div class="bw-name">
      <h2 class:longname={name.length > 18}>{name}</h2>
      <p>
        {p.shipLocation?.role ||
          profile.roleHistory.at(-1)?.label ||
          $t.characterDetail.noConfirmedRole}
      </p>
      {#if p.aliases.length}<p class="alias">
          {$t.registry.aka} · {p.aliases.map((v) => aliasLabel(v, s.lang)).join(' / ')}
        </p>{/if}
      {#if isApproximatePortrait(p.id)}<p class="alias">
          {s.fr ? 'Apparence indicative' : 'Approximate likeness'}
        </p>{/if}
    </div>
    <Favorite id={p.id} {name} />
  </div>
  <div
    class="bw-tabs"
    role="tablist"
    aria-label={s.fr ? 'Rubriques de la fiche' : 'Profile sections'}
  >
    {#each tabs as tab, i (i)}
      <button
        role="tab"
        id={'tab-' + i}
        type="button"
        aria-selected={i === active}
        tabindex={i === active ? 0 : -1}
        aria-controls={'panel-' + i}
        onclick={() => select(i)}
        onkeydown={switchKey}>{tab}</button
      >
    {/each}
  </div>
  <div class="bw-bio">
    {#if map}
      <div class="bw-ship">
        <div class="bw-split">
          <span
            >{s.fr ? 'Dernière position connue' : 'Last known position'}{point
              ? ' · Ch. ' + point.chapter
              : ''}</span
          >
          <button type="button" class="bw-circle" aria-label={$t.common.close} onclick={openMap}
            ><Icon name="x" /></button
          >
        </div>
        <b>{location}</b>
        {#each [57, 72, 97, 93, 76] as width, i (i)}
          <div class="bw-deck" class:here={deck === i + 1} style:width={width + '%'}>
            {deck === i + 1 ? '● ' : ''}{s.floor(String(i + 1))}
          </div>
        {/each}
        {#if !deck}<span>{s.fr ? 'Niveau non confirmé' : 'Unconfirmed tier'}</span>{/if}
        <div>
          <a href={$link(ship)}>{$t.characterDetail.locateOnShip}<Icon name="upRight" /></a>
        </div>
      </div>
    {/if}
    {#if powered && s.wide}<ActivePower {p} />{/if}
    <div role="tabpanel" id="panel-0" aria-labelledby="tab-0" hidden={active !== 0}>
      <Overview {p} {location} {openMap} {select} {ship} />
      <CreatorLinks items={profile.relatedTheories} limit={4} />
    </div>
    <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" hidden={active !== 1}>
      <Relations {profile} />
    </div>
    <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden={active !== 2}>
      <Powers {p} answers={profile.answers} />
    </div>
    <div role="tabpanel" id="panel-3" aria-labelledby="tab-3" hidden={active !== 3}>
      <Journey {profile} bind:chapter bind:subject {openMap} />
    </div>
    <div role="tabpanel" id="panel-4" aria-labelledby="tab-4" hidden={active !== 4}>
      <Archives {profile} {journeyAt} {direct} />
    </div>
    <div class="footlink">
      {#if direct}<a href={s.href()}><Icon name="back" />{$t.characterDetail.registryLink}</a>
      {:else}<a href={s.href(p.id) + '#' + sectionNames[active]}
          >{s.fr ? 'Fiche complète' : 'Full profile'}<Icon name="upRight" /></a
        >{/if}
      {#if active !== 4}<button type="button" class="bw-textbtn" onclick={() => select(4)}
          >Sources<Icon name="right" /></button
        >{/if}
    </div>
  </div>
</article>
