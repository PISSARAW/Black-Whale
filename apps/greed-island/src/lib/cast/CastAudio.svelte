<script lang="ts">
  import { onDestroy } from 'svelte'
  import { reactTo, canMeet } from './encounter'
  import type { CastCharacter } from './types'
  import { castLibraryLine, playCastAudio, stopCastAudio } from './voice'

  let { character, version }: { character: CastCharacter; version: number } = $props()
  let activity = $state('')
  let line = $state<string>()
  let audioStatus = $state('')
  let request = 0

  const resultLabels = {
    library: 'Extrait de la bibliothèque de voix.',
    narration: 'Notice lue par une voix de synthèse française.',
    speech: 'Voix de synthèse française.',
    ambience: 'Ambiance sonore.',
    unavailable: 'Lecture audio indisponible sur cet appareil.',
    stopped: '',
  } as Record<string, string>

  function stop() {
    request++
    stopCastAudio()
    audioStatus = ''
  }

  function play(action: 'preview' | 'address' | 'test') {
    stop()
    const current = request
    const navigation = character
    const scene = action === 'preview' ? undefined : reactTo(navigation, action)
    activity = scene?.direction ?? ''
    line = scene?.line ?? (scene ? undefined : castLibraryLine(navigation.name))
    audioStatus = 'Lecture audio…'
    void playCastAudio({
      name: navigation.name,
      group: navigation.group,
      silhouette: navigation.silhouette,
      delivery: navigation.delivery,
      line: scene?.line ?? navigation.behavior,
      preferSpeech: Boolean(scene),
      nonverbal: Boolean(scene && !scene.line),
    })
      .then((result) => {
        if (current === request) audioStatus = resultLabels[result]
      })
      .catch(() => {
        if (current === request) audioStatus = resultLabels.unavailable
      })
  }

  $effect(() => {
    void version
    activity = ''
    line = undefined
    stop()
  })

  onDestroy(() => stopCastAudio())
</script>

<section aria-label="Voix et comportement">
  <h2>Voix et rencontre</h2>
  <div class="actions">
    <button class="primary" type="button" onclick={() => play('preview')}>
      Écouter l’aperçu sonore
    </button>
    <button type="button" onclick={stop}>Couper le son</button>
    {#if canMeet(character, version)}
      <button type="button" onclick={() => play('address')}>Interagir</button>
      {#if character.group === 'players' || character.group === 'masters'}
        <button type="button" onclick={() => play('test')}>Proposer un défi</button>
      {/if}
    {/if}
  </div>
  <div class="response" aria-live="polite">
    {#if activity}<p>{activity}</p>{/if}
    {#if line}<p class="line">
        {activity || audioStatus === resultLabels.library ? `« ${line} »` : line}
      </p>{/if}
    {#if audioStatus}<p class="subtle">{audioStatus}</p>{/if}
  </div>
</section>
