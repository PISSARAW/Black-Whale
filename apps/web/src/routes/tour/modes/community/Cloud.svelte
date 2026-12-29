<script lang="ts">
  import { club } from '$lib/games/client.svelte'
  import { locale, link } from '$lib/i18n'
  const model = club()
  const fr = $derived($locale === 'fr')
  const backup = $derived(model.dashboard?.backup)
  function choose(direction: 'push' | 'pull') {
    const local = direction === 'pull'
    const warning = local
      ? fr
        ? 'Remplacer les parties de cet appareil par la copie en ligne ?'
        : 'Replace local saves with the cloud copy?'
      : fr
        ? 'Remplacer la copie en ligne par les parties de cet appareil ?'
        : 'Replace the cloud copy with local saves?'
    if (confirm(warning)) void model.synchronize({ direction, revision: model.revision })
  }
</script>

<section class="club-ui cloud">
  <div class="line">
    <h3>{fr ? 'Sauvegardes en ligne' : 'Cloud saves'}</h3>
    {#if backup}<small
        >{new Date(backup.updated).toLocaleString($locale)} · v{backup.revision}</small
      >{/if}
  </div>
  {#if model.dashboard}
    <p class="note">
      {fr
        ? 'Synchronise tes parties compatibles, tes favoris et ton historique avec Hunter ID. Utilise cette option sur un appareil personnel.'
        : 'Sync supported saves, favorites and history with Hunter ID. Only enable this on a personal device.'}
    </p>
    <div class="line" aria-live="polite">
      {#if model.cloud === 'busy'}<span>{fr ? 'Synchronisation…' : 'Syncing…'}</span>
      {:else if model.cloud === 'conflict'}
        <strong
          >{fr
            ? 'Deux versions différentes. Laquelle conserver ?'
            : 'Two different versions. Which should you keep?'}</strong
        >
        <button class="action" onclick={() => choose('pull')}
          >{fr ? 'Version en ligne' : 'Cloud copy'} · v{model.revision}</button
        >
        <button class="action" onclick={() => choose('push')}
          >{fr ? 'Cet appareil' : 'This device'}</button
        >
      {:else if model.cloud === 'synced'}
        <span class="online">{fr ? 'Synchronisé' : 'Synced'}</span>
        <button class="text-action" onclick={() => model.synchronize()}
          >{fr ? 'Synchroniser maintenant' : 'Sync now'}</button
        >
      {:else}
        {#if model.cloud === 'failed'}<span role="alert"
            >{model.cloudError === 409
              ? fr
                ? 'La version a changé. Vérifie à nouveau.'
                : 'Version changed. Check again.'
              : fr
                ? 'Échec de la synchronisation. Copie locale conservée.'
                : 'Could not sync. Local saves kept.'}</span
          >{/if}
        <button class="action" onclick={() => model.synchronize()}
          >{fr ? 'Activer la synchronisation' : 'Enable sync'}</button
        >
      {/if}
      {#if !['busy', 'off'].includes(model.cloud)}
        <button class="text-action" onclick={() => model.disable()}
          >{fr ? 'Désactiver ici' : 'Disable here'}</button
        >
      {/if}
    </div>
  {:else if !model.pending}
    <a class="text-action" href={$link('/hunter')}
      >{fr
        ? 'Connecte ton Hunter ID pour synchroniser tes parties'
        : 'Sign in with Hunter ID to sync your saves'}</a
    >
  {/if}
</section>
