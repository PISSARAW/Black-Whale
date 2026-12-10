<script lang="ts">
  import { completeSet, owned, type Book } from './book'
  import {
    captureBeetles,
    rescueGoldGirl,
    revealSeaCave,
    rulerAnswers,
    rulerInvitation,
    waitForBeetles,
    winContest,
  } from './effects/challengeRewards'
  import { randomFrom, usableObject } from './activities'

  let { book, site, report }: { book: Book; site: string; report: (message: string) => void } =
    $props()
  let contest = $state<'083' | '084'>()
  let searched = $state(false)
  let aura = $state(1)
  let insect = $state(false)
  let mansion = $state(0)
  let team = $state(1)
  let rounds = $state(0)
  let ball = $state<'throw' | 'catch'>('throw')
  let quiz = $state(-1)

  const questions = [
    {
      text: 'Quel lot donne droit au Souffle de l’Archange à Masadora ?',
      options: [rulerAnswers[0], '15 cartes libres', '3 dés du risque'],
    },
    {
      text: 'Quelle condition lance l’épreuve des pirates de Soufrabi ?',
      options: [rulerAnswers[1], 'Activer un Retour', 'Battre le responsable du port'],
    },
    {
      text: 'Quel équipement lève la malédiction des villageois ?',
      options: [rulerAnswers[2], 'Le Bouclier de la foi', 'Le Gantelet du percepteur'],
    },
  ]

  function hasReward(id: string) {
    return (
      [...owned(book), ...book.pending].some(
        (copy) => copy.id === id && copy.original !== '1020',
      ) || usableObject(book, id)
    )
  }

  function startContest(id: '083' | '084') {
    contest = id
    searched = false
    aura = randomFrom([1, 2, 3]) ?? 1
  }

  function finishContest(marker: number) {
    if (!contest || !searched) return
    if (marker !== aura) {
      report('Aucune aura sur cette borne.')
      return
    }
    report(
      winContest(book, contest, {
        inspected: searched,
        mark: aura,
        chosen: marker,
        now: Date.now(),
      }),
    )
    contest = undefined
  }

  function waitUntilDusk() {
    report(waitForBeetles(book, Date.now()))
    insect = true
  }

  function captureInsects() {
    report(captureBeetles(book, Date.now()))
    insect = false
  }

  function mansionStep() {
    mansion++
    if (mansion === 5) report(rescueGoldGirl(book, mansion, Date.now()))
  }

  function rally() {
    team = 15
    report('Quinze participants sont réunis. L’épreuve des pirates commence.')
  }

  function volley(catchBall: boolean) {
    if ((ball === 'catch') !== catchBall) {
      rounds = 0
      ball = 'throw'
      report('Razor marque. Reprends l’échange.')
      return
    }
    if (catchBall) {
      rounds++
    }
    ball = catchBall ? 'throw' : 'catch'
    if (rounds === 3) report(revealSeaCave(book, { players: team, exchanges: rounds }))
  }

  function answer(index: number) {
    if (index !== 0) {
      quiz = -1
      report('Réponse incorrecte. Reprends le quiz.')
      return
    }
    quiz++
    if (quiz === questions.length) {
      report(rulerInvitation(book, quiz, Date.now()))
    }
  }
</script>

{#if site === '33'}
  <h3>Concours d’Antokiba</h3>
  <p>
    Reconstitutions des concours de septembre et de janvier. Le résultat de chaque épreuve détermine
    le prix.
  </p>
  {#if contest}
    <p>Repère la borne marquée au Nen.</p>
    <button onclick={() => (searched = true)} disabled={searched}>Observer avec le Gyô</button>
    {#each [1, 2, 3] as marker (marker)}
      <button onclick={() => finishContest(marker)} disabled={!searched}>
        Borne {marker}{searched && marker === aura ? ' · aura repérée' : ''}
      </button>
    {/each}
  {:else}
    <button disabled={hasReward('083')} onclick={() => startContest('083')}
      >Concours de septembre · Épée de vérité</button
    >
    <button disabled={hasReward('084')} onclick={() => startContest('084')}
      >Concours de janvier · Collier du Paladin</button
    >
  {/if}
{:else if site === '59'}
  <h3>Le grand arbre du lucane</h3>
  <p>Le lucane sort le soir. Gon frappe l’arbre pour faire tomber trois insectes.</p>
  <button disabled={hasReward('053')} onclick={() => (insect ? captureInsects() : waitUntilDusk())}>
    {insect ? 'Frapper le tronc et capturer les lucanes' : 'Attendre le crépuscule'}
  </button>
{:else if site === '60'}
  <h3>La Fille à la poudre d’or</h3>
  <p>
    Évite les pièges, atteins le quatrième sous-sol et ramène la jeune fille au-delà du gardien.
  </p>
  {#if !hasReward('046')}
    <button onclick={mansionStep}
      >{[
        'Entrer dans le manoir',
        'Repérer les pièges',
        'Descendre au quatrième sous-sol',
        'Ramener la jeune fille',
        'Neutraliser le gardien',
      ][Math.min(mansion, 4)]}</button
    >
  {/if}
{:else if site === '67'}
  <h3>Les quinze pirates de Soufrabi</h3>
  <p>Épreuve solo reconstituée · {team}/15 participants · {rounds}/3 échanges gagnés.</p>
  {#if book.flags.includes('razor')}
    <p>La grotte du dieu de la mer est accessible par les repères du phare.</p>
  {:else if team < 15}
    <button onclick={rally}>Rassembler les quinze participants</button>
  {:else}
    <p>{ball === 'throw' ? 'Razor te laisse le premier tir.' : 'Razor renvoie la balle.'}</p>
    <button onclick={() => volley(false)}>Tirer</button>
    <button onclick={() => volley(true)}>Réceptionner le retour</button>
  {/if}
{:else if site === '84'}
  <h3>Quiz du souverain</h3>
  {#if hasReward('110')}
    <p>L’invitation permet d’aller au château de Limeiro.</p>
  {:else if !completeSet(book)}
    <p>
      Le livre recevra le quiz une fois les vraies cartes 001–099 rangées dans leurs poches
      imposées.
    </p>
  {:else if quiz >= 0 && quiz < questions.length}
    {@const question = questions[quiz]}
    {@const shift = quiz % question.options.length}
    <p>{question.text}</p>
    {#each question.options as _, index (index)}
      {@const option = (index + shift) % question.options.length}
      <button onclick={() => answer(option)}>{question.options[option]}</button>
    {/each}
  {:else}
    <p>Quiz abrégé · {questions.length} questions sur les quêtes de l’île.</p>
    <button onclick={() => (quiz = 0)}>Commencer le quiz</button>
  {/if}
{/if}
