<script lang="ts">
  import { recordStory } from '../mainStory'
  import { owned, type Book } from './book'
  import {
    captureBeetles,
    rescueGoldGirl,
    waitForBeetles,
    winContest,
  } from './effects/challengeRewards'
  import { competitionMember } from './roomMembership'
  import SeptemberContest from './quests/SeptemberContest.svelte'
  import RoomRazorChallenge from './RoomRazorChallenge.svelte'
  import RazorChallenge from './RazorChallenge.svelte'
  import type { RazorStart } from './razorWorldSession'
  import { randomFrom, usableObject } from './activities'

  let {
    book,
    site,
    report,
    startRazor,
  }: {
    book: Book
    site: string
    report: (message: string) => void
    startRazor: (request: RazorStart) => boolean
  } = $props()
  let contest = $state<'083' | '084'>()
  let searched = $state(false)
  let aura = $state(1)
  let insect = $state(false)
  let mansion = $state(0)
  function hasReward(id: string) {
    return (
      [...owned(book), ...book.pending].some(
        (copy) => copy.id === id && copy.original !== '1020',
      ) || usableObject(book, id)
    )
  }

  function startContest(id: '083' | '084') {
    if (id === '083') recordStory(book, 'contest')
    contest = id
    searched = false
    aura = randomFrom([1, 2, 3]) ?? 1
  }

  function finishContest(marker: number) {
    if (contest !== '084' || !searched) return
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
</script>

{#if site === '33'}
  <h3>Concours d’Antokiba</h3>
  <p>
    Reconstitutions des concours de septembre et de janvier. Le résultat de chaque épreuve détermine
    le prix.
  </p>
  {#if contest === '083'}
    <SeptemberContest {book} {report} onClose={() => (contest = undefined)} />
  {:else if contest === '084'}
    <p>Repère la borne marquée au Nen.</p>
    <button onclick={() => (searched = true)} disabled={searched}>Observer avec le Gyô</button>
    {#each [1, 2, 3] as marker (marker)}
      <button onclick={() => finishContest(marker)} disabled={!searched}>
        Borne {marker}{searched && marker === aura ? ' · aura repérée' : ''}
      </button>
    {/each}
  {:else}
    <button disabled={Boolean(book.quests['083']?.rewardKey)} onclick={() => startContest('083')}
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
  {#if $competitionMember}
    {#key $competitionMember.player}
      <RoomRazorChallenge member={$competitionMember} {book} {report} />
    {/key}
  {:else}
    <p>
      Pour jouer à Soufrabi avec d’autres personnes, rejoins leur salon dans Classeur → Compétition.
    </p>
    <RazorChallenge {book} {report} {startRazor} />
  {/if}
{/if}
