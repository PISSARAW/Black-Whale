<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import type { Reply } from './dialogue'
  type Dictation = {
    lang: string
    onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
    onend: () => void
    onerror: () => void
    start: () => void
    abort: () => void
  }
  let {
    input,
    animate,
    disabled,
    current,
  }: {
    current: Reply
    input: (value: string) => void
    animate: (seconds: number) => void
    disabled: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  let recognition = $state.raw<Dictation>()
  let microphone = $state(false)
  let sound = $state(false),
    enabled = $state(false),
    active = $state(false),
    fault = $state(false)
  let utterance: SpeechSynthesisUtterance | undefined

  function stop() {
    if (utterance) {
      utterance = undefined
      window.speechSynthesis.cancel()
    }
  }
  export function cancel() {
    stop()
    recognition?.abort()
    active = false
  }
  export function read(reply: Reply) {
    stop()
    if (!sound || !enabled) return
    const text = [reply.text, reply.evidence[0]?.text].filter(Boolean).join(' ')
    const voice = new SpeechSynthesisUtterance(text)
    utterance = voice
    voice.lang = fr ? 'fr-FR' : 'en-US'
    voice.pitch = 0.86
    voice.rate = 0.97
    voice.onstart = () => {
      if (utterance === voice) animate(Math.min(90, text.length / 9))
    }
    voice.onend = () => {
      if (utterance === voice) {
        utterance = undefined
        animate(0)
      }
    }
    voice.onerror = () => {
      if (utterance === voice) {
        fault = true
        enabled = false
        animate(0)
      }
    }
    window.speechSynthesis.speak(voice)
  }
  function listen() {
    if (!recognition) return
    if (active) {
      recognition.abort()
      active = false
      return
    }
    stop()
    recognition.lang = fr ? 'fr-FR' : 'en-US'
    fault = false
    try {
      recognition.start()
      active = true
    } catch {
      fault = true
    }
  }
  onMount(() => {
    sound = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
    const api = window as Window & {
      SpeechRecognition?: new () => Dictation
      webkitSpeechRecognition?: new () => Dictation
    }
    const Rec = api.SpeechRecognition ?? api.webkitSpeechRecognition
    if (Rec) {
      const mic = new Rec()
      microphone = true
      recognition = mic
      mic.onresult = (e) => input(e.results[0][0].transcript.slice(0, 160))
      mic.onerror = () => {
        fault = active
        active = false
      }
      mic.onend = () => {
        active = false
      }
    }
    return () => {
      cancel()
    }
  })
</script>

{#if sound}
  <button
    type="button"
    class="voice"
    aria-pressed={enabled}
    aria-label={fr ? 'Voix du barman' : 'Bartender voice'}
    title={fr ? 'Voix du barman' : 'Bartender voice'}
    onclick={() => {
      enabled = !enabled
      fault = false
      if (enabled) read(current)
      else {
        stop()
        animate(0)
      }
    }}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true"
      ><path d="M3 9h4l5-4v14l-5-4H3z" />{#if enabled}<path
          d="M16 8q4 4 0 8m3-11q7 7 0 14"
        />{:else}<path d="m16 10 5 5m0-5-5 5" />{/if}</svg
    >
  </button>
{/if}
{#if microphone}
  <button
    type="button"
    class="voice"
    {disabled}
    aria-pressed={active}
    aria-label={fr ? 'Dicter une question' : 'Dictate a question'}
    title={fr ? 'Dicter avec le navigateur' : 'Dictate with your browser'}
    onclick={listen}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true"
      ><rect x="9" y="2" width="6" height="13" rx="3" /><path
        d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3"
      /></svg
    >
  </button>
{/if}
{#if active || fault}<small class="voice-status" role="status"
    >{active
      ? fr
        ? 'Je t’écoute…'
        : 'Listening…'
      : fr
        ? 'Fonction vocale indisponible'
        : 'Voice unavailable'}</small
  >{/if}
