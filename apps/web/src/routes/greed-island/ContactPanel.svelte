<script lang="ts">
  import { onMount } from 'svelte'
  import {
    allContactTopics,
    contactDuration,
    contactIsLive,
    contactTopics,
    type ContactAction,
    type ContactSession,
  } from './contact'

  let {
    session,
    onAction,
    onBack,
  }: {
    session: ContactSession | null
    onAction: (action: ContactAction) => void
    onBack: () => void
  } = $props()

  let heading: HTMLHeadingElement
  let expired = $state(false)
  let live = $derived(session !== null && !expired && contactIsLive(session))

  onMount(() => heading.focus({ preventScroll: true }))

  $effect(() => {
    if (!session || !contactIsLive(session)) return
    const timeout = setTimeout(
      () => (expired = true),
      session.startedAt + contactDuration - Date.now(),
    )
    return () => clearTimeout(timeout)
  })
</script>

<h2 bind:this={heading} tabindex="-1">Contact</h2>

{#if session}
  <p role="status">
    {live ? 'Liaison établie avec la concurrente d’Antokiba.' : 'Liaison terminée.'}
  </p>
  <div aria-live="polite">
    <p><strong>La concurrente</strong> · Je t’entends ! Qu’est-ce que tu voulais savoir ?</p>
    {#each session.topics as topic (topic)}
      <p><strong>Toi</strong> · {contactTopics[topic].question}</p>
      <p><strong>La concurrente</strong> · {contactTopics[topic].reply}</p>
    {/each}
  </div>
  {#if live}
    <div class="island-actions" role="group" aria-label="Questions à poser">
      {#each allContactTopics as topic (topic)}
        {#if !session.topics.includes(topic)}
          <button class="island-primary" onclick={() => onAction(topic)}>
            {contactTopics[topic].question}
          </button>
        {/if}
      {/each}
    </div>
    <button class="island-quiet" onclick={() => onAction('hangUp')}>Raccrocher</button>
  {/if}
{:else}
  <p>Appelle à distance la concurrente que tu as affrontée au tournoi d’Antokiba.</p>
  <p>La liaison dure jusqu’à trois minutes. La carte sera consommée dès qu’elle répondra.</p>
  <button class="island-primary" onclick={() => onAction('connect')}>Appeler la concurrente</button>
{/if}

<button class="island-quiet" onclick={onBack}
  >{session ? 'Retour aux cartes' : 'Annuler l’appel'}</button
>
