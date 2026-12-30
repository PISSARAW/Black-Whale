<script lang="ts">
  import { locale } from '$lib/i18n'
  import { passengerPhoto } from '$lib/photos'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import type { Stage } from './journeyReader'
  import type { Track } from './track'
  import { previewTitle } from './narrative'

  let {
    stage,
    track,
    follow,
    pause,
  }: {
    stage: Stage
    track: Track
    follow: (id: string) => void
    pause: () => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let here = $derived(track.choices.filter((p) => p.target.stage === stage))
  let elsewhere = $derived(track.choices.filter((p) => p.target.stage !== stage))
  let portraits = $derived(
    track.active ? [track.active] : (here.length ? here : elsewhere).slice(0, 3),
  )
</script>

{#if track.choices.length}
  <div class="person-menu">
    <label class="follow" class:following={!!track.active}>
      <span class="faces">
        {#each portraits as person (person.id)}
          {@const src = passengerPhoto(person.id)}
          {#if src}<img alt="" {src} width="26" height="26" />{:else}<span>{person.name[0]}</span
            >{/if}
        {/each}
      </span>
      <span>{track.active?.name ?? (fr ? 'Suivre' : 'Follow')}</span>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" />
      </svg>
      <select
        aria-label={fr ? 'Suivre un personnage' : 'Follow a character'}
        value={track.active?.id ?? ''}
        onpointerdown={pause}
        onkeydown={pause}
        onchange={(e) => follow(e.currentTarget.value)}
      >
        <option value="">{fr ? 'Toutes les étapes du parcours' : 'All journey steps'}</option>
        {#if here.length}
          <optgroup label={fr ? 'Dans cette scène' : 'In this scene'}>
            {#each here as person (person.id)}
              {@const count = person.stops.length}
              <option value={person.id}>
                {person.name}{!stage.masked && stage.note.offstage[person.id]
                  ? fr
                    ? ' (hors champ)'
                    : ' (off screen)'
                  : ''} · {count}
                {fr ? 'scène' : 'scene'}{count > 1 ? 's' : ''}
              </option>
            {/each}
          </optgroup>
        {/if}
        {#if elsewhere.length}
          <optgroup label={fr ? 'Rejoindre à une autre étape' : 'Join at another step'}>
            {#each elsewhere as person (person.id)}
              {@const next = person.target.stage}
              <option value={person.id}
                >{person.name} · Ch. {next.chapter} · {previewTitle(next)}</option
              >
            {/each}
          </optgroup>
        {/if}
      </select>
    </label>
    {#if track.active}
      <button
        class="unfollow"
        onclick={() => follow('')}
        aria-label={fr ? 'Arrêter le suivi' : 'Stop following'}
      >
        <ShipIcon name="close" />
      </button>
    {/if}
  </div>
{/if}
