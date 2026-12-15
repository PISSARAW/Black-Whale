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
  export let fr: boolean
  export let profile: Profile
  export let insight: string
  let title = '',
    steps: Step[] = [{ type: 0, branch: 0, effect: '' }],
    branch = 1,
    condition = '',
    counter = '',
    vow = '',
    saved = false
  let stats = { pool: 2000, output: 50, range: 10, seconds: 10, targets: 1, attack: 65 }
  const max = { pool: 10000, output: 500, range: 100, seconds: 90, targets: 10, attack: 100 }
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
    try {
      localStorage.setItem(
        'nen-studio-v1',
        JSON.stringify({ title, steps, condition, counter, vow, branch, stats, profile }),
      )
      saved = true
    } catch {
      saved = false
    }
  }
  function restore() {
    try {
      const p = JSON.parse(localStorage.getItem('nen-studio-v1') || 'null')
      if (!p?.steps?.length || !Array.isArray(p.profile?.levels)) return
      ;({ title, steps, condition, counter, vow, branch, stats, profile } = p)
    } catch {
      return
    }
  }
</script>

<div class="split">
  <section>
    <small>Hatsu Studio</small>
    <h2>{fr ? 'Composition' : 'Composition'}</h2>
    <p>
      {fr
        ? 'Charger un exemple remplace le brouillon et ajuste l’affinité. Les étapes communes se cumulent avec la variante choisie.'
        : 'A preset replaces your draft and sets affinity. Shared steps combine with the selected branch.'}
    </p>
    {#each presets(fr) as example, i (example.title)}<button on:click={() => load(i)}
        >{example.title}</button
      >{/each}
    <label>{fr ? 'Nom' : 'Name'}<input bind:value={title} maxlength="80" /></label>
    <label
      >{fr ? 'Affinité' : 'Affinity'}<select
        bind:value={profile.native}
        on:change={() => (profile.lean = 0)}
        >{#each types as type, i (type)}<option value={i}>{type}</option>{/each}</select
      ></label
    >
    {#each steps as s, i (i)}
      <article>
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
                value={n}>{fr ? 'Variante' : 'Branch'} {n}</option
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
    <label
      >{fr ? 'Condition d’activation' : 'Activation condition'}<input
        bind:value={condition}
      /></label
    >
    <label
      >{fr ? 'Serment et sanction éventuels' : 'Optional vow and penalty'}<input
        bind:value={vow}
      /></label
    >
    <label>{fr ? 'Parade adverse' : 'Counterplay'}<input bind:value={counter} /></label>
    <button on:click={save}>{fr ? 'Sauvegarder ici' : 'Save locally'}</button>
    <button on:click={restore}>{fr ? 'Recharger' : 'Restore'}</button>
    {#if saved}<small>{fr ? 'Copie locale créée' : 'Local copy saved'}</small>{/if}
  </section>
  <section>
    <small>{types[profile.native]}</small>
    <h2>{title || 'Hatsu'}</h2>
    {#if steps.some((s) => s.branch)}{#each [1, 2, 3] as n (n)}<button
          aria-pressed={branch === n}
          on:click={() => (branch = n)}>{fr ? 'Variante' : 'Branch'} {n}</button
        >{/each}{/if}
    <h3>
      {mixed ? (fr ? 'Capacité mixte' : 'Mixed ability') : fr ? 'Catégorie unique' : 'Single type'}
    </h3>
    {#each active as s, i (i)}
      <article>
        <strong>{s.effect} · {types[s.type]}</strong>
        <p>{affinity(profile, s.type, fr)} · {ranks(fr)[profile.levels[s.type]]}</p>
      </article>
    {/each}
    {#if training.length}
      <p>
        {fr
          ? 'Ordre de travail proposé, en commençant par les catégories non évaluées puis les moins maîtrisées'
          : 'Suggested practice order, starting with unrated types then the least proficient'} · {training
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
    {#each keys as key, i (key)}
      <label
        >{(fr
          ? ['Réserve', 'Débit par effet', 'Portée (m)', 'Durée (s)', 'Cibles', 'Ryu · attaque (%)']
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
        ? 'Modèle pédagogique inventé. Coût = débit × effets actifs × cibles × secondes × (1 + mètres / 20). Aucun bonus automatique pour un serment.'
        : 'Invented teaching model. Cost = output × active effects × targets × seconds × (1 + metres / 20). Vows give no automatic bonus.'}
    </p>
    {#each issues as issue (issue)}<p>· {issue}</p>{:else}<strong
        >{fr
          ? 'Budget respecté. Teste la parade au dojo.'
          : 'Within budget. Test the counter in the dojo.'}</strong
      >{/each}
  </section>
</div>
