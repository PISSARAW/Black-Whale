<script lang="ts">
  import { onMount } from 'svelte'
  import { afterNavigate } from '$app/navigation'
  import { locale, link } from '$lib/i18n'
  import Chart from './Chart.svelte'
  import {
    storageKey,
    library,
    decode,
    encode,
    colors,
    decks,
    isDeck,
    deckName,
    maxPins,
    maxPlans,
    swap,
    type Plan,
    type Deck,
  } from './atlas'
  import type { PageData } from './$types'
  import './maps.css'
  export let data: PageData
  let plans: Plan[] = []
  let plan: Plan = { name: '', chapter: 0, route: true, pins: [] }
  let deck: Deck = 'tier-1'
  let index = -1,
    selected = -1
  let moving = false,
    ready = false,
    failed = false,
    dirty = false
  let message = '',
    share = '',
    source: string | null = null
  let imported = false
  $: fr = $locale === 'fr'
  $: last = data.spoilerFilter.chapters?.last ?? 0
  $: cap = Math.min(data.spoilerFilter.limit ?? last, last)
  $: locked = plan.chapter > cap
  $: pin = plan.pins[selected]
  $: prefix = fr ? 'Pont' : 'Deck'
  function reset(next: Plan, slot = -1) {
    plan = structuredClone(next)
    index = slot
    selected = plan.pins.length ? 0 : -1
    deck = plan.pins[0]?.deck ?? 'tier-1'
    dirty = moving = imported = false
    message = share = ''
  }
  function blank() {
    return { name: '', chapter: cap, pins: [], route: true }
  }
  function change() {
    plan.chapter = Math.max(plan.chapter, cap)
    dirty = true
    share = message = ''
  }
  function discard() {
    return !dirty || confirm(fr ? 'Abandonner les modifications ?' : 'Discard changes?')
  }
  function open(slot: number) {
    if (discard()) reset(plans[slot] ?? blank(), slot)
  }
  function loadLink() {
    const hash = location.hash
    if (!hash.startsWith('#map1=')) return
    const shared = decode(hash)
    if (!shared) {
      message = fr ? 'Lien de carte invalide.' : 'Invalid map link.'
      return
    }
    if (!discard()) return
    reset(shared)
    imported = true
  }
  onMount(() => {
    try {
      source = localStorage.getItem(storageKey)
      plans = library(source)
    } catch {
      failed = true
    }
    reset(blank())
    const requested = new URL(location.href).searchParams.get('tier')
    if (isDeck(requested)) deck = requested
    loadLink()
    ready = true
  })
  afterNavigate(({ from, to }) => {
    if (ready && from && from.url.hash !== to?.url.hash) loadLink()
  })
  function write(next: Plan[]) {
    try {
      if (localStorage.getItem(storageKey) !== source) {
        message = fr
          ? 'Les cartes ont changé dans un autre onglet. Recharge la page.'
          : 'Maps changed in another tab. Reload this page.'
        return false
      }
      const raw = JSON.stringify(next)
      localStorage.setItem(storageKey, raw)
      source = raw
      plans = next
      return true
    } catch {
      failed = true
      return false
    }
  }
  function save(copy: boolean) {
    if (locked || failed) return
    const slot = copy || index < 0 ? plans.length : index
    if (slot >= maxPlans) {
      message = fr ? 'Limite de 30 cartes atteinte.' : '30 map limit reached.'
      return
    }
    const next = plans.slice()
    next[slot] = structuredClone(plan)
    if (!write(next)) return
    index = slot
    dirty = imported = false
    message = fr ? 'Carte enregistrée sur cet appareil.' : 'Map saved on this device.'
  }
  function remove() {
    if (
      index < 0 ||
      !confirm(fr ? 'Supprimer cette carte enregistrée ?' : 'Delete this saved map?')
    )
      return
    if (write(plans.filter((_, i) => i !== index))) reset(blank())
  }
  function pick(i: number) {
    selected = i
    deck = plan.pins[i].deck
    moving = false
  }
  function place(x: number, y: number) {
    if (locked) return
    if (moving && pin) {
      plan.pins[selected] = { ...pin, deck, x, y }
      moving = false
    } else {
      if (plan.pins.length >= maxPins) {
        message = fr ? 'Maximum de 40 repères.' : '40 pin limit reached.'
        return
      }
      plan.pins = [
        ...plan.pins,
        { x, y, deck, label: '', note: '', color: plan.pins.length % colors.length },
      ]
      selected = plan.pins.length - 1
    }
    change()
  }
  function shift(delta: number) {
    plan.pins = swap(plan.pins, selected, delta)
    pick(selected + delta)
    change()
  }
  function erase() {
    plan.pins = plan.pins.filter((_, i) => i !== selected)
    moving = false
    selected = -1
    change()
  }
  function shareMap() {
    if (locked) return
    share = location.origin + $link('/my-maps') + encode(plan)
    message = ''
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(share)
      message = fr ? 'Lien copié.' : 'Link copied.'
    } catch {
      message = fr ? 'Sélectionne le lien pour le copier.' : 'Select the link to copy it.'
    }
  }
</script>

<svelte:head
  ><title>Hunter My Maps · Explore Black Whale</title><meta
    name="robots"
    content="noindex,nofollow"
  /></svelte:head
>
<main class="my-maps">
  <a href={$link('/ship?tier=' + deck)}>← {fr ? 'Explorer le navire' : 'Explore the ship'}</a>
  <h1>Hunter My Maps</h1>
  {#if ready}
    <div class="controls">
      <button on:click={() => open(-1)}>＋ {fr ? 'Nouvelle carte' : 'New map'}</button>
      {#each plans as entry, i (i)}
        <button disabled={entry.chapter > cap} aria-pressed={i === index} on:click={() => open(i)}
          >{entry.chapter > cap ? 'Ch. ' + entry.chapter : entry.name || '#' + (i + 1)}</button
        >
      {/each}
    </div>
    {#if failed}<p role="alert">
        {fr
          ? 'Stockage local indisponible. Garde une copie avec le lien de partage.'
          : 'Local storage unavailable. Keep a copy with the share link.'}
      </p>{/if}
    {#if locked}
      <p>{fr ? 'Carte masquée jusqu’au chapitre' : 'Map hidden until chapter'} {plan.chapter}.</p>
    {:else}
      {#if imported}<p>
          {fr
            ? 'Copie partagée. Les annotations proviennent d’un lecteur et peuvent contenir des spoilers.'
            : 'Shared copy. Reader annotations may contain spoilers.'}
        </p>{/if}
      <div class="controls titlebar">
        <input
          aria-label={fr ? 'Nom de la carte' : 'Map name'}
          placeholder={fr ? 'Carte sans titre' : 'Untitled map'}
          bind:value={plan.name}
          maxlength="64"
          on:input={change}
        />
        <small>Ch. {plan.chapter} {dirty ? ' •' : ''}</small>
        <button class="gold" disabled={failed} on:click={() => save(false)}
          >{fr ? 'Enregistrer' : 'Save'}</button
        >
        {#if index >= 0}
          <button disabled={failed} on:click={() => save(true)}
            >{fr ? 'Dupliquer' : 'Duplicate'}</button
          >
          <button disabled={failed} on:click={remove}
            >{fr ? 'Supprimer la carte' : 'Delete map'}</button
          >
        {/if}
        <button on:click={shareMap}>{fr ? 'Partager' : 'Share'}</button>
      </div>
      {#if share}
        <div class="controls">
          <p>
            {fr
              ? 'Toute personne disposant du lien peut lire cette copie, notes comprises.'
              : 'Anyone with this link can read this copy, including notes.'}
          </p>
          <input
            aria-label="URL"
            value={share}
            readonly
            on:focus={(e) => e.currentTarget.select()}
          />
          <button on:click={copyLink}>{fr ? 'Copier le lien' : 'Copy link'}</button>
        </div>
      {/if}
      <div class="workspace">
        <div>
          <div class="controls decks">
            {#each decks as d (d)}
              <button aria-pressed={deck === d} on:click={() => (deck = d)}>{deckName(d)}</button>
            {/each}
          </div>
          <p>
            {prefix}
            {deckName(deck)} · {moving
              ? fr
                ? 'Choisis le nouvel emplacement.'
                : 'Choose the new position.'
              : fr
                ? 'Touche le plan pour ajouter un repère.'
                : 'Tap the plan to add a pin.'}
          </p>
          <Chart {plan} {deck} {place} {pick} {selected} {fr} masked={cap < last} />
          <p>
            {fr
              ? 'Plans reconstitués. Le tracé relie tes repères sans vérifier les passages.'
              : 'Reconstructed decks. Lines connect your pins without checking passage access.'}
          </p>
        </div>
        <aside>
          <h2>{fr ? 'Parcours' : 'Itinerary'} · {plan.pins.length}/{maxPins}</h2>
          <label
            ><input type="checkbox" bind:checked={plan.route} on:change={change} />
            {fr ? 'Afficher le tracé' : 'Show route'}</label
          >
          {#if pin}
            <section>
              <label
                >#{selected + 1} · {prefix}
                {deckName(pin.deck)}
                <input
                  placeholder={fr ? 'Nom du repère' : 'Pin name'}
                  maxlength="60"
                  bind:value={plan.pins[selected].label}
                  on:input={change}
                /></label
              >
              <textarea
                aria-label="Notes"
                placeholder="Notes"
                maxlength="240"
                bind:value={plan.pins[selected].note}
                on:input={change}></textarea>
              <div class="controls">
                {#each colors as color, i (color)}
                  <button
                    class="color"
                    aria-label={(fr ? 'Couleur ' : 'Color ') + (i + 1)}
                    style:background={color}
                    aria-pressed={pin.color === i}
                    on:click={() => {
                      plan.pins[selected].color = i
                      change()
                    }}>{pin.color === i ? '✓' : ''}</button
                  >
                {/each}
              </div>
              <div class="controls">
                <button
                  aria-label={fr ? 'Monter' : 'Move up'}
                  disabled={selected === 0}
                  on:click={() => shift(-1)}>↑</button
                >
                <button
                  aria-label={fr ? 'Descendre' : 'Move down'}
                  disabled={selected === plan.pins.length - 1}
                  on:click={() => shift(1)}>↓</button
                >
                <button aria-pressed={moving} on:click={() => (moving = !moving)}
                  >{fr ? 'Déplacer' : 'Move'}</button
                >
                <button on:click={erase}>{fr ? 'Retirer' : 'Remove'}</button>
              </div>
            </section>
          {/if}
          <ol>
            {#each plan.pins as item, i (i)}
              <li>
                <button aria-pressed={selected === i} on:click={() => pick(i)}
                  ><b style:color={colors[item.color]}>{i + 1}</b>
                  {item.label || '—'} · {prefix}
                  {deckName(item.deck)}</button
                >
              </li>
            {/each}
          </ol>
        </aside>
      </div>
    {/if}
    <p role="status">{message}</p>
  {/if}
</main>
