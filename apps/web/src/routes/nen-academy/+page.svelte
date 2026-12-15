<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { onMount } from 'svelte'
  import { link as appLink } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import type { PageData } from './$types'
  import Profile from './Profile.svelte'
  import Dojo from './Dojo.svelte'
  import Studio from './Studio.svelte'
  import { initial, names } from './model'
  import Lessons from './Lessons.svelte'
  import './academy.css'
  export let data: PageData
  let tab = 0,
    ready = false,
    temporary = false,
    profile = initial(),
    done: number[] = [],
    passed = false
  let drill: string[] = []
  const storage = 'academy-v1'
  $: fr = data.french
  $: tabs = fr
    ? ['Parcours', 'Affinités', 'Atelier Hatsu', 'Dossiers', 'Terrain', 'Dojo']
    : ['Course', 'Affinities', 'Hatsu Studio', 'Case files', 'Fieldwork', 'Dojo']
  $: insight = data.records.find((r) => r.chapter === 408)?.body ?? ''
  $: description = fr
    ? 'Apprends le Nen en dix leçons. Situe ton affinité et compose une capacité mixte.'
    : 'Learn Nen in ten lessons. Map your affinity and design a hybrid ability.'
  $: url = absoluteUrl(fr ? '/fr/nen-academy' : '/nen-academy')
  $: schema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: 'Nen Academy',
    description,
    url,
    inLanguage: fr ? 'fr' : 'en',
    provider: { '@type': 'Organization', name: 'Explore Black Whale' },
    hasPart: data.lessons.map((l) => ({ '@type': 'LearningResource', name: l.title })),
  }
  function validProfile(p: ReturnType<typeof initial>) {
    return (
      Array.isArray(p?.levels) &&
      p.levels.length === 6 &&
      names(false)[p.native] &&
      Math.abs(p.lean) <= 50
    )
  }
  onMount(() => {
    try {
      const p = JSON.parse(localStorage.getItem(storage) || 'null')
      if (Array.isArray(p?.done))
        done = data.lessons.flatMap((_, i) => (p.done.includes(i) ? [i] : []))
      if (validProfile(p?.profile)) profile = p.profile
      passed = p?.passed === true && done.length === data.lessons.length
    } catch {
      temporary = true
    }
    ready = true
  })
  $: if (ready && !temporary) {
    try {
      localStorage.setItem(storage, JSON.stringify({ done, profile, passed }))
    } catch {
      temporary = true
    }
  }
</script>

<Seo title="Nen Academy" {description} jsonLd={schema} />
<main class="academy" data-ready={ready}>
  <header>
    <div>
      <small>Black Whale 01 &nbsp; / &nbsp; Ch. {data.cap}</small>
      <h1>Nen Academy</h1>
      <p>{description}</p>
    </div>
    <div class="meter">
      <strong>{passed ? (fr ? 'Diplômé' : 'Graduate') : done.length + ' / 10'}</strong>
      <progress max="10" value={done.length}></progress>
      <span>{names(fr)[profile.native]} · {fr ? 'Profil d’étude' : 'Study profile'}</span>
    </div>
  </header>
  <nav aria-label="Nen Academy">
    {#each tabs as t, i (t)}<button aria-pressed={tab === i} on:click={() => (tab = i)}>{t}</button
      >{/each}
  </nav>
  {#if temporary}<p>{fr ? 'Sauvegarde locale indisponible' : 'Local storage unavailable'}</p>{/if}
  {#key data.cap + ':' + fr}
    <div hidden={tab !== 0}>
      <Lessons questions={data.exam} {fr} lessons={data.lessons} bind:done bind:passed {ready} />
    </div>
    {#if tab === 1}<Profile {fr} {insight} bind:profile />{/if}
    <div hidden={tab !== 2}><Studio {fr} {insight} bind:profile /></div>
    {#if tab === 3}
      <div class="split">
        {#each data.records as record (record.title)}<section>
            <a href={$appLink('/chapters/' + record.chapter)}>Ch. {record.chapter} →</a>
            <h2>{record.title}</h2>
            <p>{record.body}</p>
          </section>{:else}<p>
            {fr ? 'Pas encore de dossier à ce chapitre.' : 'No files yet at this chapter.'}
          </p>{/each}
      </div>
    {:else if tab === 4}
      <div class="split">
        <section>
          <small>Black Whale · 01</small>
          <h2>{fr ? 'Surveillance de cabine' : 'Cabin watch'}</h2>
          <p>
            {fr
              ? 'Une présence franchit ton périmètre, puis disparaît. Choisis successivement une technique de détection, une de vérification et une de défense.'
              : 'A presence crosses your perimeter and disappears. Choose detection, inspection and defence in order.'}
          </p>
          {#each ['En', 'Gyo', 'Ken'] as skill, i (skill)}
            <label
              >{(fr ? ['Détecter', 'Vérifier', 'Résister'] : ['Detect', 'Inspect', 'Defend'])[i]}
              <select bind:value={drill[i]}
                ><option value={undefined}>—</option
                >{#each ['Gyo', 'Ken', 'En', 'Zetsu'] as s (s)}<option>{s}</option>{/each}</select
              ></label
            >
            {#if drill[i]}<strong
                >{drill[i] === skill ? 'OK' : fr ? 'Revois le cours 3' : 'Review lesson 3'}</strong
              >{/if}
          {/each}
          <a href={$appLink('/tour')}>{fr ? 'Explorer le navire' : 'Explore the ship'}</a>
        </section>
        <section>
          <small>Clash / Arena</small>
          <h2>{fr ? 'Mise en pratique' : 'Practice'}</h2>
          <p>
            {fr
              ? 'Choisis un combattant autorisé à ton chapitre dans Clash. Compare deux démarrages, puis entraîne tes réflexes en arène.'
              : 'Choose an available fighter in Clash. Compare startup times and practise in the arena.'}
          </p>
          <div class="row">
            <a href={$appLink('/clash')}>Clash</a><a href={$appLink('/nen-simulator')}
              >{fr ? 'Simulateur' : 'Simulator'}</a
            ><a href={$appLink('/nen-archive')}>NenDex</a>
          </div>
          {#each ['ryu', 'in-gyo', 'guard', 'ko'] as code, i (code)}<article>
              <a href={$appLink('/arena?challenge=' + code + '&difficulty=initiate')}
                >{(fr
                  ? [
                      'Déplacer Ryu trois fois',
                      'Utiliser Gyo et gagner',
                      'Bloquer deux fois',
                      'Placer Ko avec précision',
                    ]
                  : [
                      'Shift Ryu three times',
                      'Use Gyo and win',
                      'Block twice',
                      'Land Ko accurately',
                    ])[i]} →</a
              >
            </article>{/each}
        </section>
      </div>
    {:else if tab === 5}<Dojo {fr} cap={data.cap} />{/if}
  {/key}
</main>
