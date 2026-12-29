<script lang="ts">
  import AppIcon from '$lib/search/AppIcon.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { onMount } from 'svelte'
  import { link as appLink } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import type { PageData } from './$types'
  import Profile from './Profile.svelte'
  import Field from './Field.svelte'
  import Casebook from './Casebook.svelte'
  import Dojo from './Dojo.svelte'
  import Studio from './Studio.svelte'
  import { initial, names } from './model'
  import Lessons from './Lessons.svelte'
  import Programme from './Programme.svelte'
  import Mark from './Mark.svelte'
  import './academy.css'
  let course: Lessons
  let index = 0
  const icons = ['book', 'affinity', 'hatsu', 'files', 'field', 'dojo'] as const
  function switchTab(i: number) {
    tab = i
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function openLesson(i: number) {
    tab = 0
    course.select(i)
  }
  $: compact = fr
    ? ['Cours', 'Affinités', 'Hatsu', 'Dossiers', 'Terrain', 'Dojo']
    : ['Course', 'Affinities', 'Hatsu', 'Files', 'Field', 'Dojo']
  export let data: PageData
  let tab = 0,
    ready = false,
    temporary = false,
    profile = initial(),
    done: number[] = [],
    passed = false
  let drill = 0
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
  <header class="academy-bar">
    <h1><AppIcon href="/nen-academy" />Nen Academy</h1>
    <nav aria-label="Nen Academy">
      {#each tabs as t, i (t)}
        <button aria-pressed={tab === i} aria-label={t} on:click={() => switchTab(i)}>
          <Mark name={icons[i]} />
          <span>{t}</span><span class="short">{compact[i]}</span>
        </button>
      {/each}
    </nav>
    <Programme {fr} {done} {index} {passed} lessons={data.lessons} select={openLesson} />
  </header>
  {#if temporary}<p>{fr ? 'Sauvegarde locale indisponible' : 'Local storage unavailable'}</p>{/if}
  {#key data.cap + ':' + fr}
    <div hidden={tab !== 0}>
      <Lessons
        bind:this={course}
        bind:index
        questions={data.exam}
        {fr}
        lessons={data.lessons}
        bind:done
        bind:passed
        {ready}
      />
    </div>
    {#if tab === 1}<div class="desk"><Profile {fr} {insight} bind:profile /></div>{/if}
    <div class="desk" hidden={tab !== 2}>
      <Studio jajanken={data.art.jajanken} {fr} {insight} bind:profile />
    </div>
    {#if tab === 3}
      <Casebook
        {fr}
        records={data.records}
        lessons={data.lessons}
        select={openLesson}
        cap={data.cap}
      />
    {:else if tab === 4}
      <div class="desk">
        <Field views={data.art.field} {fr} bind:step={drill} review={() => openLesson(2)} />
        <section class="practice">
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
    {:else if tab === 5}<div class="desk">
        <Dojo portrait={data.art.dojo} {fr} cap={data.cap} />
      </div>{/if}
  {/key}
</main>

<style>
  .practice {
    border-top: 1px solid var(--line-default);
    margin-top: clamp(28px, 5vh, 64px);
    padding-top: 28px;
  }
  .practice .row {
    justify-content: start;
    gap: 32px;
  }
</style>
