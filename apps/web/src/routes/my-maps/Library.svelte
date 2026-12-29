<script lang="ts">
  import { onMount } from 'svelte'
  import { foldSearch } from '$lib/search/text'
  import {
    colors,
    deckName,
    firstDeck,
    initialLayer,
    maxPlans,
    maxFileSize,
    readPlan,
    segments,
    type Plan,
  } from './atlas'
  import ToolIcon from './ToolIcon.svelte'
  let {
    fr,
    plans,
    cap,
    index,
    open,
    close,
    load,
  }: {
    fr: boolean
    plans: Plan[]
    cap: number
    index: number
    open: (slot: number) => void
    close: () => void
    load: (plan: Plan) => void
  } = $props()
  let dialog: HTMLDialogElement
  let input: HTMLInputElement
  let text = $state('')
  let error = $state('')
  let rows = $derived(
    plans
      .map((plan, slot) => ({ plan, slot }))
      .filter(({ plan }) => plan.chapter <= cap && foldSearch(plan.name).includes(foldSearch(text)))
      .sort((a, b) => (b.plan.modified ?? 0) - (a.plan.modified ?? 0)),
  )
  let date = $derived(
    new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
  )
  onMount(() => {
    dialog.showModal()
    return () => dialog.close()
  })
  async function read(file?: File) {
    if (!file) return
    error = ''
    try {
      if (file.size > maxFileSize) throw Error('size')
      const plan = readPlan(JSON.parse(await file.text()))
      if (plan.chapter > cap) {
        error =
          (fr ? 'Carte masquée jusqu’au chapitre ' : 'Map hidden until chapter ') + plan.chapter
        return
      }
      if (dialog.open) load(plan)
    } catch {
      error = fr
        ? 'Fichier invalide. Choisis une carte Hunter My Maps au format JSON.'
        : 'Invalid file. Choose a Hunter My Maps JSON file.'
    } finally {
      input.value = ''
    }
  }
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="maps-library">
  <header>
    <h2 id="maps-library">{fr ? 'Mes cartes' : 'My maps'}</h2>
    <small>{plans.length} / {maxPlans}</small>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><ToolIcon name="close" /></button
    >
  </header>
  <div class="actions">
    <input
      type="search"
      bind:value={text}
      placeholder={fr ? 'Rechercher une carte' : 'Search maps'}
      aria-label={fr ? 'Rechercher une carte' : 'Search maps'}
    />
    <input
      type="file"
      accept=".json,application/json"
      hidden
      bind:this={input}
      onchange={() => read(input.files?.[0])}
    />
    <button onclick={() => input.click()}
      ><ToolIcon name="import" />{fr ? 'Importer' : 'Import'}</button
    >
    <button class="gold" onclick={() => open(-1)}
      ><ToolIcon name="plus" />{fr ? 'Nouvelle carte' : 'New map'}</button
    >
  </div>
  {#if error}<p class="notice" role="alert">{error}</p>{/if}
  {#each rows as { plan, slot } (slot)}
    {@const deck = firstDeck(plan.layers[initialLayer(plan)]) ?? 'tier-1'}
    {@const name = plan.name || (fr ? 'Carte sans titre ' : 'Untitled map ') + (slot + 1)}
    <button
      class="entry"
      aria-label={name}
      aria-current={slot === index}
      onclick={() => open(slot)}
    >
      <svg viewBox="0 0 1000 600" aria-hidden="true">
        <path
          d="M92 300Q145 72 350 72H845Q945 98 945 300T845 528H350Q145 528 92 300Z"
          fill="#20414f"
          stroke="#90b1b8"
          stroke-width="12"
        />
        <path d="M120 300H930M320 84V516M540 84V516M760 84V516" stroke="#426674" stroke-width="9" />
        {#each plan.layers as layer, l (l)}
          {#if layer.visible}
            {#each layer.drawings.filter((a) => a.deck === deck) as art, i (i)}
              <polyline
                points={art.points.map((p) => p.x + ',' + p.y).join(' ')}
                fill={art.kind === 'zone' ? colors[art.color] : 'none'}
                fill-opacity=".4"
                stroke={colors[art.color]}
                stroke-width="17"
              />
            {/each}
            {#if layer.mode === 'direct'}
              {#each segments(layer.pins, deck) as { p, next, i } (i)}<line
                  x1={p.x}
                  x2={next.x}
                  y1={p.y}
                  y2={next.y}
                  stroke={colors[layer.color]}
                  stroke-width="16"
                />{/each}
            {/if}
            {#each layer.pins.filter((p) => p.deck === deck) as pin, i (i)}<circle
                cx={pin.x}
                cy={pin.y}
                r="35"
                fill={colors[pin.color]}
                stroke="#08171f"
                stroke-width="10"
              />{/each}
          {/if}
        {/each}
      </svg>
      <span
        ><strong>{name}</strong><small
          >{fr ? 'Pont' : 'Deck'}
          {deckName(deck)} · {plan.layers.length}
          {fr ? 'calque' : 'layer'}{plan.layers.length > 1 ? 's' : ''} · Ch. {plan.chapter}</small
        >
        {#if plan.modified}<small>{date.format(plan.modified)}</small>{/if}
      </span>
      {#if slot === index}<ToolIcon name="check" />{/if}
    </button>
  {:else}
    <p>
      {text
        ? fr
          ? 'Aucun résultat.'
          : 'No results.'
        : fr
          ? 'Aucune carte disponible sur cet appareil.'
          : 'No maps available on this device.'}
    </p>
  {/each}
  {#if plans.some((p) => p.chapter > cap)}<p>
      {fr
        ? 'Le filtre anti-spoiler masque certaines cartes.'
        : 'Some maps are hidden by your spoiler settings.'}
    </p>{/if}
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 16px 22px 22px;
    width: min(610px, calc(100vw - 20px));
    max-height: 88dvh;
    border: 1px solid #41545c;
    background: #10212a;
    border-radius: 12px;
    color: #eff4ed;
    box-shadow: 0 12px 52px #0009;
  }
  dialog::backdrop {
    background: #010809bb;
  }
  header,
  .actions,
  .entry {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  h2 {
    font-size: 1.2rem;
  }
  header button {
    width: 40px;
    height: 40px;
    margin-left: auto;
  }
  .actions {
    margin: 12px 0 18px;
    flex-wrap: wrap;
  }
  .actions button {
    gap: 7px;
    min-height: 40px;
    color: var(--gold);
    font-size: 0.87rem;
  }
  input[type='search'] {
    flex: 1;
    min-width: 120px;
    padding: 10px 12px;
    border: 1px solid #39525d;
    border-radius: 6px;
    color: white;
    background: #091921;
    font-size: 1rem;
  }
  .entry {
    width: 100%;
    border-top: 1px solid var(--rule);
    padding: 10px 4px;
    justify-content: flex-start;
    text-align: left;
  }
  .entry[aria-current='true'] {
    color: var(--gold);
  }
  .entry > svg:first-child {
    width: 96px;
    background: #0a1a22;
    border-radius: 6px;
  }
  .entry span {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  small,
  p {
    display: block;
    color: var(--quiet);
    font-size: 0.78rem;
  }
  p {
    padding: 10px 0;
  }
  @media (max-width: 540px) {
    dialog {
      padding: 10px 14px;
    }
    .actions {
      justify-content: space-between;
    }
    input[type='search'] {
      flex-basis: 100%;
    }
    .entry > svg:first-child {
      width: 74px;
    }
  }
</style>
