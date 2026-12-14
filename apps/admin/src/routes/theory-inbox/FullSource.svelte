<script lang="ts">
  import type { PageData } from './$types'
  let { item, data }: { item: PageData['items'][number]; data: PageData } = $props()
</script>

{#if item.job}
  <p role="status">
    {item.job.message}
    {#if item.job.running}<a
        data-sveltekit-reload
        class="underline"
        href={'?view=' + data.view + '&page=' + data.page + '#' + item.key}>Actualiser</a
      >{/if}
  </p>
{/if}
{#if data.ai && data.cap >= 359 && item.state !== 'dismissed' && !item.job?.running}
  <details>
    <summary class="cursor-pointer">Analyser le contenu intégral</summary>
    <form
      method="POST"
      enctype="multipart/form-data"
      action={'#' + item.key}
      class="space-y-3 py-3"
    >
      <input type="hidden" name="key" value={item.key} />
      <input type="hidden" name="version" value={item.version} />
      <input type="hidden" name="from" value={item.state} />
      <input type="hidden" name="draft" value="full" />
      <label class="block"
        >Texte ou transcription · 60 000 caractères maximum
        <textarea name="content" class="block w-full bg-gray-900 p-2" rows="5" maxlength="60000"
        ></textarea>
      </label>
      <label class="block"
        >Fichier prioritaire sur le texte · TXT, SRT, VTT (1 Mo){data.audio
          ? ' ou média à transcrire (24 Mo)'
          : ''}
        <input
          type="file"
          class="block"
          name="media"
          accept={data.audio
            ? '.txt,.srt,.vtt,.mp3,.mp4,.wav,.m4a,.ogg,.flac,.webm'
            : '.txt,.srt,.vtt'}
        />
      </label>
      <label class="block"
        >Chapitre limite <input
          class="bg-gray-900 p-2"
          name="chapter"
          type="number"
          min="359"
          max={data.cap}
          required
          value={data.cap}
        /></label
      >
      <label class="block"
        ><input type="checkbox" name="authorized" value="yes" required /> Je suis autorisé à traiter ce
        contenu et à transmettre les extraits aux services configurés.</label
      >
      <small class="block"
        >Le traitement continue en arrière-plan. Seul un résultat complet remplace le brouillon. Les
        extraits retenus restent privés.</small
      >
      <button class="underline" name="mode" value="upload">Analyser le texte ou le fichier</button>
      {#if data.captions && item.platform === 'YouTube'}
        <button class="block underline" name="mode" value="youtube"
          >Utiliser les sous-titres YouTube autorisés à la place</button
        >
      {/if}
    </form>
  </details>
{/if}
