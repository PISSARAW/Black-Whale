<script lang="ts">
  import { names, ranks, point, position, references, neighbor, vote, type Profile } from './model'
  import Water from './Water.svelte'
  export let profile: Profile
  export let fr: boolean
  export let insight: string
  $: types = names(fr)
  $: levels = ranks(fr)
  $: dot = position(profile)
  $: questions = fr
    ? [
        [
          'Un conflit éclate. Tu…',
          'Parles franchement',
          'Improvises une feinte',
          'Examines les détails',
          'Suis ta voie',
          'Défends ta logique',
          'Réagis au quart de tour',
        ],
        [
          'Quel rôle préfères-tu ?',
          'Partenaire fiable',
          'Joueur imprévisible',
          'Observateur prudent',
          'Indépendant magnétique',
          'Stratège opiniâtre',
          'Moteur impatient',
        ],
        [
          'Ton point faible ?',
          'Naïveté',
          'Inconstance',
          'Méfiance',
          'Distance',
          'Entêtement',
          'Impulsivité',
        ],
      ]
    : [
        [
          'A conflict breaks out. You…',
          'Speak plainly',
          'Improvise a bluff',
          'Check the details',
          'Go your own way',
          'Argue your case',
          'React instantly',
        ],
        [
          'Preferred role?',
          'Reliable partner',
          'Unpredictable player',
          'Cautious observer',
          'Charismatic outsider',
          'Stubborn strategist',
          'Impatient driver',
        ],
        [
          'Your weakness?',
          'Naivety',
          'Inconsistency',
          'Suspicion',
          'Detachment',
          'Stubbornness',
          'Impulsiveness',
        ],
      ]
  let comparison = -1
  const samples: [string, number, number][] = [
    ['Killua', 1, -50],
    ['Nobunaga', 0, 30],
    ['Leorio', 5, 40],
    ['Hanzo', 1, 50],
    ['Kurapika', 2, 50],
    ['Kalluto', 4, 40],
  ]
  let answers: number[] = []
</script>

<div class="split">
  <section>
    <small>{fr ? 'Carte d’affinité' : 'Affinity map'}</small>
    <h2>{types[profile.native]}</h2>
    <a class="to-water" href="#divination"
      >{fr ? 'Essayer la divination de l’eau' : 'Try water divination'} ↓</a
    >
    <svg
      class="affinity-map"
      viewBox="0 0 340 276"
      role="img"
      aria-label={types[profile.native] + ' / ' + types[neighbor(profile)]}
    >
      {#each [1, 0.75, 0.5, 0.25] as scale (scale)}
        <polygon
          transform={'translate(170 136) scale(' + scale + ') translate(-170 -136)'}
          points={types.map((_, i) => point(i).join(',')).join(' ')}
          fill="#f3d68306"
          stroke="#676253"
        />
      {/each}
      {#each types as type, i (type)}
        {@const xy = point(i)}
        <line x1="170" y1="136" x2={xy[0]} y2={xy[1]} stroke="#534f47" />
        <circle cx={xy[0]} cy={xy[1]} r="4" fill="#efe2c7" />
        <text
          x={xy[0]}
          y={xy[1] + (i === 0 || i === 4 || i === 2 ? -16 : 23)}
          font-size="11"
          fill={i === profile.native ? '#ffcf76' : '#e9f6f4'}
          text-anchor="middle">{type}</text
        >
      {/each}
      <circle cx={dot[0]} cy={dot[1]} r="11" fill="#ffce7233" stroke="#ffce72" /><circle
        cx={dot[0]}
        cy={dot[1]}
        r="5"
        fill="#ffce72"
      />
      <text x="170" y="141" fill="#ffce72" text-anchor="middle"
        >{100 - Math.abs(profile.lean)} / {Math.abs(profile.lean)}</text
      >
    </svg>
    <label
      >{fr ? 'Affinité naturelle' : 'Native affinity'}<select
        bind:value={profile.native}
        on:change={() => (profile.lean = 0)}
        >{#each types as type, i (type)}<option value={i}>{type}</option>{/each}</select
      ></label
    >
    <label
      >{fr ? 'Tendance' : 'Leaning'} · {types[neighbor(profile)]}
      <input type="range" min="-50" max="50" step="5" bind:value={profile.lean} /></label
    >
    <div class="row">
      <span>{types[(profile.native + 5) % 6]}</span><span>{types[(profile.native + 1) % 6]}</span>
    </div>
    <p>
      {fr
        ? 'Killua est à mi-chemin entre Transformation et Renforcement. Les repères mesurent une tendance d’apprentissage. Se rapprocher de la Spécialisation ne la débloque pas.'
        : 'Killua is halfway between Transmutation and Enhancement. Markers show a learning tendency. Leaning toward Specialization does not unlock it.'}
    </p>
    <small>{fr ? 'Positions indicatives du tableau' : 'Approximate chart positions'}</small>
    <div>
      {#each samples as sample (sample[0])}
        <button
          on:click={() => {
            profile.native = sample[1]
            profile.lean = sample[2]
          }}>{sample[0]}</button
        >
      {/each}
    </div>
    {#if Math.abs(profile.lean) === 50}
      <p>
        {fr
          ? 'À mi-chemin, atteindre le degré ultime peut demander de pratiquer durablement les deux disciplines.'
          : 'At a midpoint, reaching Ultimate may require sustained practice in both disciplines.'}
      </p>
    {/if}
  </section>
  <Water {fr} bind:profile />
  <section>
    <small>Togashi · 2022</small>
    <h2>{fr ? 'Degrés de maîtrise' : 'Proficiency ranks'}</h2>
    <p>
      {fr
        ? 'L’exposition évalue la maîtrise actuelle dans le type du personnage. Ici, les six auto-évaluations indépendantes sont un exercice. Un rang peut baisser et ne prédit pas la victoire.'
        : 'The exhibition assesses current proficiency in a character’s own type. These six independent self-ratings are an exercise. Ranks can fall and do not predict victory.'}
    </p>
    {#each types as type, i (type)}
      <label
        >{type}<select bind:value={profile.levels[i]}
          >{#each levels as level, j (level)}<option value={j}
              >{level}{references[i][j - 1] ? ' · ' + references[i][j - 1] : ''}</option
            >{/each}</select
        ></label
      >
    {/each}
    <a
      href="https://voraciousdrake.wordpress.com/2024/11/14/translation-and-clarification-of-the-nen-charts-from-the-togashi-exhibition/"
      >{fr ? 'Tableaux et nuances de traduction' : 'Charts and translation notes'}</a
    >
  </section>
  <section>
    <small>Hisoka</small>
    <h2>{fr ? 'Portrait de personnalité' : 'Personality portrait'}</h2>
    <p>
      {fr
        ? 'Interprétation ludique et subjective de la typologie d’Hisoka. À comparer à la divination.'
        : 'A playful, subjective take on Hisoka’s typology. Compare with divination.'}
    </p>
    {#each questions as q, i (q[0])}
      <label
        >{q[0]}<select bind:value={answers[i]}
          ><option value={undefined}>—</option>{#each q.slice(1) as answer, j (answer)}<option
              value={j}>{answer}</option
            >{/each}</select
        ></label
      >
    {/each}
    {#if answers.filter(Number.isInteger).length === 3}
      <p>
        {fr ? 'Hypothèse' : 'Hypothesis'} · {vote(answers)
          .map((i) => types[i])
          .join(' / ')}
      </p>
      {#each vote(answers) as i (i)}<button
          on:click={() => {
            profile.native = i
            profile.lean = 0
          }}>{fr ? 'Essayer' : 'Try'} · {types[i]}</button
        >{/each}
    {/if}
    {#if insight}<h3>Morena · 408</h3>
      <p>{insight}</p>
      <label
        >{fr
          ? 'Un élève apprend plusieurs catégories facilement. Que peux-tu conclure ?'
          : 'A student learns several types easily. What can you conclude?'}
        <select bind:value={comparison}>
          <option value={-1}>—</option>
          <option value={0}
            >{fr
              ? 'Son caractère prouve sa catégorie.'
              : 'Their personality proves their type.'}</option
          >
          <option value={1}
            >{fr
              ? 'Il faut encore vérifier son affinité.'
              : 'Their affinity still needs checking.'}</option
          >
          <option value={2}
            >{fr
              ? 'Il est efficace à 100 % partout.'
              : 'They have full efficiency everywhere.'}</option
          ></select
        ></label
      >
      {#if comparison >= 0}<p role="status">
          {comparison === 1
            ? fr
              ? 'Exact. Compare la facilité d’apprentissage et le résultat de la divination.'
              : 'Correct. Compare learning ease with divination.'
            : fr
              ? 'La personnalité donne une piste. La facilité d’apprentissage ne mesure pas le rendement.'
              : 'Personality offers a clue. Ease of learning does not measure efficiency.'}
        </p>{/if}
    {/if}
  </section>
</div>

<style>
  .affinity-map {
    display: block;
    width: min(100%, 485px);
    margin: 12px auto;
  }
  .to-water {
    display: none;
  }
  @media (max-width: 850px) {
    .to-water {
      display: inline-flex;
      min-height: 44px;
      align-items: center;
    }
  }
</style>
