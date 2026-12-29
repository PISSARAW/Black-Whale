<script lang="ts">
  import {
    activeSteps,
    affinity,
    budget,
    names,
    presets,
    ranks,
    type Profile,
    type Step,
  } from './model'
  import { limits as max, addDraft, validDraft, type Draft } from './notebook'
  import Range from './Range.svelte'
  import Mark from './Mark.svelte'
  export let jajanken: string
  export let fr: boolean
  export let profile: Profile
  export let drafts: Draft[]
  export let account: boolean
  export let award: (i: number, clean: boolean) => void
  export let insight: string
  let editor: HTMLElement
  let report: HTMLElement
  function jump(target: HTMLElement) {
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    target.focus({ preventScroll: true })
  }
  let title = '',
    steps: Step[] = [{ type: 0, branch: 0, effect: '' }],
    branch = 1,
    condition = '',
    counter = '',
    vow = '',
    saved = ''
  let stats = { pool: 2000, output: 50, range: 10, seconds: 10, targets: 1, attack: 65 }
  let choice = 0
  $: gon = title === 'Gon · Jajanken'
  $: branches = [1, 2, 3].map(
    (n) => steps.find((s) => s.branch === n)?.effect.trim() || (fr ? 'Variante ' : 'Branch ') + n,
  )
  $: reach = gon ? Math.min(stats.range, [1, stats.range, 3][branch - 1]) : stats.range
  const keys = Object.keys(max) as (keyof typeof max)[]
  $: types = names(fr)
  $: active = activeSteps(steps, branch)
  $: cost = budget(stats, active.length)
  $: mixed = new Set(active.map((s) => s.type)).size > 1
  $: training = [...new Set(active.map((s) => s.type))].sort(
    (a, b) => profile.levels[a] - profile.levels[b],
  )
  $: issues = [
    !active.length || steps.some((s) => !s.effect.trim())
      ? fr
        ? 'Complète les étapes et sélectionne une variante active.'
        : 'Complete all steps and choose an active branch.'
      : '',
    !condition.trim() || !counter.trim() || !title.trim()
      ? fr
        ? 'Précise le nom, la condition et la parade.'
        : 'Specify name, condition and counter.'
      : '',
    active.some((s) => s.type === 3) && profile.native !== 3
      ? fr
        ? 'Justifie un éveil de Spécialiste.'
        : 'Requires a Specialist awakening.'
      : '',
    cost.cost > stats.pool
      ? fr
        ? 'Réduis la durée, la portée ou le nombre de cibles.'
        : 'Reduce duration, range or target count.'
      : '',
  ].filter(Boolean)
  function load(i: number) {
    const p = presets(fr)[i]
    saved = ''
    title = p.title
    steps = p.steps
    profile.native = p.native
    profile.lean = 0
    branch = 1
    condition = (
      fr
        ? ['Maintenir une image précise du corps', 'Annoncer et charger le Jajanken']
        : ['Keep a precise mental image of the body', 'Call and charge Jajanken']
    )[i]
    counter = (
      fr
        ? ['Perturber la concentration', 'Interrompre la charge']
        : ['Disrupt concentration', 'Interrupt the charge']
    )[i]
    vow = ''
  }
  function save() {
    const draft = { title, steps, condition, counter, vow, branch, stats, profile }
    if (!validDraft(draft)) return
    drafts = addDraft(drafts, draft)
    choice = 0
    saved = JSON.stringify(draft)
  }
  function restore() {
    if (!drafts[choice]) return
    ;({ title, steps, condition, counter, vow, branch, stats, profile } = structuredClone(
      drafts[choice],
    ))
    saved = ''
  }
</script>

<div class="studio-nav">
  <button on:click={() => jump(editor)}>{fr ? 'Composer' : 'Compose'} ↑</button>
  <button on:click={() => jump(report)}
    >{fr ? 'Analyse' : 'Analysis'} · {cost.cost} / {stats.pool} ↓</button
  >
  <span>{fr ? 'Portée' : 'Reach'} {reach} m · {fr ? 'Garde' : 'Guard'} {cost.guard}%</span>
</div>
<div class="split workshop">
  <section bind:this={editor} tabindex="-1">
    <small>{fr ? 'Atelier Hatsu' : 'Hatsu Studio'}</small>
    <h2>Composition</h2>
    <p>
      {fr
        ? 'Chaque exemple remplace ton brouillon et change ton affinité.'
        : 'Each example replaces your draft and sets your affinity.'}
    </p>
    <div class="presets">
      {#each presets(fr) as example, i (example.title)}
        <button on:click={() => load(i)} aria-pressed={title === example.title}>
          {#if i && jajanken}
            <img loading="lazy" src={jajanken} alt="" />
          {:else}
            <i aria-hidden="true"><Mark name={i ? 'hatsu' : 'double'} size={46} /></i>
          {/if}
          <span>{example.title}</span>
        </button>
      {/each}
    </div>
    <label>{fr ? 'Nom' : 'Name'}<input bind:value={title} maxlength="80" /></label>
    <label
      >{fr ? 'Affinité' : 'Affinity'}<select
        bind:value={profile.native}
        on:change={() => (profile.lean = 0)}
        >{#each types as type, i (type)}<option value={i}>{type}</option>{/each}</select
      ></label
    >
    {#each steps as s, i (i)}
      <article class="effect">
        <label
          >{fr ? 'Effet' : 'Effect'} {i + 1}<input bind:value={s.effect} maxlength="120" /></label
        >
        <label
          >{fr ? 'Catégorie' : 'Type'}<select bind:value={s.type}
            >{#each types as type, j (type)}<option value={j}>{type}</option>{/each}</select
          ></label
        >
        <label
          >{fr ? 'Application' : 'Applies to'}<select bind:value={s.branch}
            ><option value={0}>{fr ? 'Toutes' : 'All'}</option>{#each [1, 2, 3] as n (n)}<option
                value={n}>{branches[n - 1]}</option
              >{/each}</select
          ></label
        >
        <button
          disabled={steps.length === 1}
          on:click={() => (steps = steps.filter((_, k) => k !== i))}
          >{fr ? 'Retirer' : 'Remove'}</button
        >
      </article>
    {/each}
    <button
      disabled={steps.length >= 10}
      on:click={() => (steps = [...steps, { type: profile.native, branch: 0, effect: '' }])}
      >+ {fr ? 'Étape' : 'Step'}</button
    >
    <details>
      <summary>{fr ? 'Conditions, serment et parade' : 'Conditions, vow and counter'}</summary>
      <label
        >{fr ? 'Condition d’activation' : 'Activation condition'}<input
          maxlength="400"
          bind:value={condition}
        /></label
      >
      <label
        >{fr ? 'Serment et sanction éventuels' : 'Optional vow and penalty'}<input
          maxlength="400"
          bind:value={vow}
        /></label
      >
      <label
        >{fr ? 'Parade adverse' : 'Counterplay'}<input
          maxlength="400"
          bind:value={counter}
        /></label
      >
    </details>
    <button on:click={save}
      >{account ? (fr ? 'Sauvegarder' : 'Save') : fr ? 'Sauvegarder ici' : 'Save locally'}</button
    >
    {#if saved === JSON.stringify( { title, steps, condition, counter, vow, branch, stats, profile } )}<small
        role="status">{fr ? 'Hatsu enregistré' : 'Hatsu saved'}</small
      >{/if}
    {#if drafts.length}
      <label
        >{fr ? 'Mes Hatsu' : 'My Hatsu'} · {drafts.length}/10<select bind:value={choice}>
          {#each drafts as draft, i (draft.title)}<option value={i}
              >{draft.title || (fr ? 'Sans titre' : 'Untitled')}</option
            >{/each}
        </select></label
      >
      <button on:click={restore}>{fr ? 'Recharger' : 'Restore'}</button>
    {/if}
  </section>
  <section bind:this={report} tabindex="-1">
    <small>{types[profile.native]}</small>
    <h2>{title || 'Hatsu'}</h2>
    <div class="preview">
      <div class="aura-meter" class:over={cost.cost > stats.pool}>
        <div class="row">
          <span>{fr ? 'Coût en aura' : 'Aura cost'}</span><b>{cost.cost} / {stats.pool}</b>
        </div>
        <meter
          aria-label={fr ? 'Coût en aura' : 'Aura cost'}
          min="0"
          max={stats.pool}
          value={cost.cost}
        ></meter>
      </div>
      {#if steps.some((s) => s.branch)}{#each [1, 2, 3] as n (n)}<button
            aria-pressed={branch === n}
            on:click={() => (branch = n)}>{branches[n - 1]}</button
          >{/each}{/if}
      {#if gon}
        <Range
          {award}
          {fr}
          selected={branch - 1}
          art={!!jajanken}
          range={stats.range}
          guard={cost.guard}
          cost={cost.cost}
          pool={stats.pool}
          active={active.length > 0}
        />
      {:else}<strong
          >{fr ? 'Portée' : 'Reach'} {reach} m · {fr ? 'Garde' : 'Guard'} {cost.guard}%</strong
        >{/if}
    </div>
    <h3>
      {mixed ? (fr ? 'Capacité mixte' : 'Mixed ability') : fr ? 'Catégorie unique' : 'Single type'}
    </h3>
    {#each active as s, i (i)}
      <article>
        <strong
          >{s.effect || (fr ? 'Effet ' + (i + 1) : 'Effect ' + (i + 1))} · {types[s.type]}</strong
        >
        <p>{affinity(profile, s.type, fr)} · {ranks(fr)[profile.levels[s.type]]}</p>
      </article>
    {/each}
    {#if training.length}
      <p>
        {fr ? 'À travailler en priorité' : 'Suggested practice order'} · {training
          .map((t) => types[t])
          .join(' → ')}
      </p>
    {/if}
    {#if mixed && profile.native === 0 && active.some((s) => s.type === 2) && active.some((s) => s.type === 4)}
      <p>
        {fr
          ? 'Comme Kastro, tu dois maintenir la copie et la diriger. Entraîne chaque opération séparément puis teste la concentration sous pression.'
          : 'Like Kastro, you must sustain and direct the copy. Train each operation separately, then test concentration under pressure.'}
      </p>{/if}
    {#if title === 'Gon · Jajanken'}<p>
        {fr
          ? 'Même préparation pour trois issues. Pierre renforce, Feuille projette et Ciseaux façonne l’aura. Le budget ne compte que l’option retenue.'
          : 'One charge, three outcomes. Rock enhances, Paper projects and Scissors shapes aura. Only the chosen option consumes the budget.'}
      </p>{/if}
    {#if profile.native === 3 && insight}<p>{insight}</p>{/if}
    <h3>{fr ? 'Laboratoire d’aura' : 'Aura lab'}</h3>
    <div class="stats">
      {#each keys as key, i (key)}
        <label
          >{(fr
            ? [
                'Réserve',
                'Débit par effet',
                'Portée (m)',
                'Durée (s)',
                'Cibles',
                'Ryu · attaque (%)',
              ]
            : [
                'Reserve',
                'Output per effect',
                'Range (m)',
                'Duration (s)',
                'Targets',
                'Ryu · attack (%)',
              ])[i]} · {stats[key]}
          <input
            type="range"
            min={key === 'attack' || key === 'range' ? 0 : 1}
            max={max[key]}
            bind:value={stats[key]}
          /></label
        >
      {/each}
    </div>
    <strong
      >{cost.cost} / {stats.pool} · {Number.isFinite(cost.duration) ? cost.duration : 0} s max · {fr
        ? 'Garde'
        : 'Guard'}
      {cost.guard}%</strong
    >
    {#if cost.guard === 0}<p>
        {fr ? 'Ko laisse le reste du corps exposé.' : 'Ko leaves the rest of the body exposed.'}
      </p>{/if}
    <p>
      {fr
        ? 'Simulation de l’atelier. Coût = débit × effets actifs × cibles × secondes × (1 + mètres / 20). Un serment ne donne aucun bonus automatique.'
        : 'Invented teaching model. Cost = output × active effects × targets × seconds × (1 + metres / 20). Vows give no automatic bonus.'}
    </p>
    {#each issues as issue (issue)}<p>· {issue}</p>{:else}<strong
        >{fr
          ? 'Budget respecté. Teste la parade au dojo.'
          : 'Within budget. Test the counter in the dojo.'}</strong
      >{/each}
  </section>
</div>

<style>
  summary {
    cursor: pointer;
    min-height: 44px;
    padding-block: 10px;
    color: var(--gold);
  }
  details {
    margin: 12px 0;
    border-block: 1px solid var(--line-default);
  }
  .studio-nav {
    display: none;
  }
  .presets,
  .effect,
  .stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 12px;
  }
  .workshop .presets button {
    margin: 0;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    padding: 0;
    text-align: left;
    height: clamp(92px, 10vw, 148px);
  }
  .presets i {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding-bottom: 24px;
    color: var(--gold);
    z-index: -1;
  }
  .presets img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
    background: #172229;
    z-index: -1;
  }
  .presets span {
    display: flex;
    align-items: end;
    font-weight: 700;
    padding: 10px;
    height: 100%;
    background: linear-gradient(transparent 25%, #070a0c 100%);
    text-shadow: 0 1px 3px #000;
  }
  .workshop .effect {
    align-items: end;
  }
  .workshop .effect label {
    margin: 0 0 10px;
  }
  .effect label:first-child {
    grid-column: 1/-1;
  }
  .effect button {
    justify-self: start;
  }
  .workshop .stats label {
    margin: 5px 0;
  }
  .aura-meter {
    margin: 20px 0;
  }
  .aura-meter b {
    font: 500 0.9rem var(--font-mono);
    color: var(--gold);
  }
  .aura-meter.over b {
    color: #eda691;
  }
  meter {
    display: block;
    width: 100%;
    height: 14px;
  }
  meter::-webkit-meter-bar {
    background: #323536;
    border: 0;
  }
  meter::-webkit-meter-optimum-value {
    background: var(--gold);
  }
  .over meter::-webkit-meter-optimum-value {
    background: #c66c5a;
  }
  .workshop section {
    scroll-margin-top: calc(var(--bar) + var(--header-height) + 60px);
    outline: 0;
  }
  @media (max-width: 850px) {
    .studio-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0 6px;
      flex-wrap: wrap;
      position: sticky;
      z-index: 4;
      top: calc(var(--bar) + var(--header-height));
      background: var(--surface-void);
      border-bottom: 1px solid var(--line-default);
      margin: -24px 0 20px;
    }
    .studio-nav button {
      padding: 0 2px;
      background: none;
      border: 0;
      color: var(--gold);
      font-size: 0.86rem;
    }
    .workshop .presets span {
      font-size: 0.86rem;
      line-height: 1.35;
    }
  }

  .studio-nav span {
    width: 100%;
    font-size: 0.8rem;
    margin: -4px 0 6px;
    text-align: right;
  }
  .workshop .preview {
    background: var(--surface-void);
    padding: 4px 0 8px;
    border-bottom: 1px solid var(--line-default);
  }
  .workshop .aura-meter {
    margin: 8px 0;
  }
  @media (min-width: 680px) and (min-height: 810px) {
    .workshop.split {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 26px;
    }
    .workshop .preview {
      position: sticky;
      top: calc(var(--bar) + var(--header-height));
      z-index: 2;
    }
    .studio-nav {
      display: none;
    }
    .workshop.split section + section {
      padding-top: 0;
      border: 0;
    }
    .workshop .stats input {
      scroll-margin-top: calc(var(--bar) + var(--header-height) + 390px);
    }
  }
</style>
