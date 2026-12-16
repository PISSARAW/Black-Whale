<script lang="ts">
  import FightVowLab from './FightVowLab.svelte'
  import FightTrainingTools from './FightTrainingTools.svelte'
  import FightCombatReference from './FightCombatReference.svelte'
  import { setTrainingResources, setTrainingDummy } from '$lib/fighting/trainingSession'
  import {
    toggleTrainingRecording,
    playTrainingRecording,
    setTrainingLoop,
  } from '$lib/fighting/trainingRecording'
  import type { TrainingPosition } from '$lib/fighting/trainingTypes'
  import type { FightState } from '$lib/fighting/types'
  export let state: FightState
  export let language: 'fr' | 'en'
  export let paused: boolean
  export let onPause: () => void
  export let onStep: () => void
  export let onReset: (position: TrainingPosition) => void
  export let onPlayback: () => void
  export let onReferenceStart: ((next: FightState) => void) | undefined = undefined
  function launchReference(next: FightState) {
    if (onReferenceStart) return onReferenceStart(next)
    onReset('center')
    state = next
    onPlayback()
    if (paused) onPause()
  }
</script>

<FightCombatReference {language} onLaunch={launchReference} />
<FightVowLab bind:state {language} />
<FightTrainingTools
  {state}
  {language}
  {paused}
  {onPause}
  {onStep}
  {onReset}
  onResources={(side, update) => (state = setTrainingResources(state, side, update))}
  onDummy={(update) => (state = setTrainingDummy(state, update))}
  onRecord={() => (state = toggleTrainingRecording(state))}
  onPlay={() => {
    state = playTrainingRecording(state)
    onPlayback()
  }}
  onLoop={(loop) => (state = setTrainingLoop(state, loop))}
/>
