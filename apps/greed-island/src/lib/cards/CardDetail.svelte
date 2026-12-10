<script lang="ts">
  import EffectActions from './effects/EffectActions.svelte'
  import MasterTrial from './effects/MasterTrial.svelte'
  import { base } from '$app/paths'
  import {
    cardPage,
    changeBalance,
    count,
    owned,
    removeCopy,
    type Copy,
    type Material,
  } from './book'
  import { categories, type Card } from './catalogue'
  import { finds, materialPlaces } from './locations'
  import { sectorEntry } from '../sectorAtlas'
  import { canCast, secondaryOptions, targetOptions, cast } from './spells'
  import { rankNumber } from './spellAttacks'
  import {
    dispelWithNecklace,
    equipObject,
    isUsable,
    isWearable,
    objectLabel,
    useObject,
  } from './objects'
  import type { SpellContext } from './spellContext'

  let {
    card,
    copy,
    material,
    context,
    pocket,
    heal,
    report,
    onGain,
    onMove,
    inScene = false,
    aimSpell,
    aimed = '',
    onSpellPresented,
  }: {
    card: Card
    copy?: Copy
    material?: Material
    context: SpellContext
    pocket?: 'specified' | 'free'
    heal: () => boolean
    report: (message: string) => void
    onGain: (copy: Copy) => void
    onMove?: () => void
    inScene?: boolean
    aimSpell?: (copy: Copy) => void
    aimed?: string
    onSpellPresented?: () => void
  } = $props()
  let target = $state('')
  let detail = $state('')
  $effect(() => {
    if (aimed) target = aimed
  })
  let active = $derived({ ...context, target, detail })
  let targets = $derived(copy && card.category === 'spell' ? targetOptions(active) : [])
  let details = $derived(copy && card.category === 'spell' ? secondaryOptions(active) : [])
  let executable = $derived(copy && card.category === 'spell' && canCast(active))
  function launch() {
    const current = active
    const presented = onSpellPresented
    const { book, copy: item } = current
    report(cast(current))
    if (presented && !book.free.some((entry) => entry.key === item.key && entry.id === item.id))
      presented()
  }
  let materialSite = $derived(material && sectorEntry(materialPlaces[card.id] ?? null))
  let location = $derived(sectorEntry(finds[card.id] ?? null))
  let outside = $derived(context.book.outside)
  let sourceUrl = $derived(
    card.category === 'master' || card.category === 'free'
      ? 'https://p-bandai.jp/press/2018/09/1000008158/'
      : 'https://www.ntv.co.jp/hunterhunter/dictionary/gi.html',
  )
</script>

{#if !inScene}<section class="card-detail" aria-label="Fiche de la carte">
    <div class="card-face" data-category={card.category}>
      <span>{card.id}</span>
      <div>
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" />
          <path
            d="M32 2 38 26 62 32 38 38 32 62 26 38 2 32 26 26Z"
            fill="none"
            stroke="currentColor"
          />
          <circle cx="32" cy="32" r="4" fill="currentColor" />
        </svg>
      </div>
      <span
        >{card.category === 'master'
          ? 'Maître'
          : `${card.rank} · ${Number.isFinite(card.limit) ? card.limit : '∞'}`}</span
      >
    </div>
    <div class="card-copy">
      <h3>{card.name}</h3>
      {#if card.aliases}<p class="card-aliases">{card.aliases}</p>{/if}
      <p>{categories[card.category]}{card.spellClass ? ` · ${card.spellClass}` : ''}</p>
      {#if copy}<p>Exemplaire nº {copy.key}</p>{/if}
      {#if copy?.original === '1020'}<p>Contrefaçon · exclue du quiz et de Gain.</p>{/if}
      {#if card.category === 'specified'}<p>Page {cardPage(card.id)} · Poche {card.id}</p>{/if}
      {#if context.book.guards.eye && card.category === 'specified' && card.id !== '000'}
        <p>Œil de Dieu · {count(context.book, card.id)} exemplaire(s) dans cette partie.</p>
      {/if}
      <p>{card.effect}</p>
      {#if card.detail}<p>{card.detail}</p>{/if}
      {#if location}<p>
          Lieu repéré · <a
            href={`${base}/cartographie/secteurs.html?lieu=${location.id}`}
            target="_blank"
            rel="noreferrer">{location.name}</a
          >
        </p>{/if}
      <a class="source" href={sourceUrl} target="_blank" rel="noreferrer">Source de la fiche</a>
    </div>
  </section>{/if}

{#if copy && !outside}
  <section class="book-actions" aria-label="Actions sur la carte">
    {#if card.category === 'spell'}
      {#if aimSpell && copy && targets.some(({ id }) => ['lat', 'mot', 'gor', 'his'].includes(id))}
        <button onclick={() => aimSpell?.(copy!)}>Viser un joueur dans le décor</button>
      {/if}
      {#if targets.length}
        <label
          >Cible
          <select bind:value={target} onchange={() => (detail = '')}>
            <option value="">Choisir</option>
            {#each targets as option (option.id)}<option value={option.id}>{option.name}</option
              >{/each}
          </select>
        </label>
      {/if}
      {#if details.length}
        <label
          >Carte concernée
          <select bind:value={detail}>
            <option value="">Choisir</option>
            {#each details as option (option.id)}<option value={option.id}>{option.name}</option
              >{/each}
          </select>
        </label>
      {/if}
      <button class="primary" disabled={!executable} onclick={launch}>Lancer {card.name}</button>
      {#if !targets.length && !executable}
        <p>Il faut une cible ou une situation compatible.</p>
      {/if}
    {:else if card.id === '607'}
      <button
        onclick={() => {
          if (changeBalance(context.book, 10_000, -1)) {
            removeCopy(context.book, copy!.key)
            report('Un billet est ajouté aux coupures utilisables.')
          }
        }}>Ajouter aux coupures</button
      >
      <button onclick={() => onGain(copy!)}>Gain · Matérialiser le billet</button>
    {:else if copy.original !== '1020'}
      <button class="primary" onclick={() => onGain(copy!)}>Gain · Matérialiser</button>
    {/if}
    {#if card.category === 'specified' && !inScene}
      <button onclick={onMove}
        >{pocket === 'specified' ? 'Déplacer en poche libre' : 'Placer en poche imposée'}</button
      >
    {/if}
    {#if copy.original && pocket === 'free' && context.book.equipped.includes('084')}
      <button onclick={() => report(dispelWithNecklace(active))}
        >Toucher avec le Collier du Paladin</button
      >
    {/if}
  </section>
{/if}

{#if card.category === 'master'}<MasterTrial id={card.id} {report} />{/if}

{#if material}
  <section class="book-actions" aria-label="Actions sur l’objet">
    {#if !material.used && !outside}
      {#if materialSite && card.id !== '002'}
        <button class="primary" onclick={() => context.visitSite(materialSite!.id)}
          >Entrer · {materialSite.name}</button
        >
      {/if}
      {#if isWearable(card.id)}
        <button onclick={() => report(equipObject({ ...active, material: material!, heal }))}>
          {context.book.equipped.includes(card.id) ? 'Retirer' : 'Équiper'}
        </button>
      {/if}
      {#if card.id === '096'}
        <label
          >Carte à sacrifier
          <select bind:value={target}>
            <option value="">Choisir</option>
            {#each owned(context.book).filter(({ id }) => rankNumber(id) >= 5) as item (item.key)}
              <option value={String(item.key)}>{item.id}</option>
            {/each}
          </select>
        </label>
      {/if}
      <EffectActions context={{ ...active, material, heal }} {report} />
      {#if isUsable(card.id)}
        <button
          class="primary"
          onclick={() => report(useObject({ ...active, material: material!, heal }))}
        >
          {objectLabel(card.id)}
        </button>
      {/if}
    {/if}
    {#if material.expired}<p>Redevenu objet après expiration des 60 secondes.</p>{/if}
    {#if material.used}<p>Pouvoir consommé.</p>{/if}
  </section>
{/if}
