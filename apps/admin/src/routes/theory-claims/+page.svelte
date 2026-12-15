<script lang="ts">
  import type { PageData, ActionData } from './$types'
  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head><title>Revendications · Black Whale</title></svelte:head>
<section class="max-w-3xl space-y-5">
  <h1 class="text-xl font-bold">Revendications de théories</h1>
  <nav class="flex gap-4 underline">
    <a href="/theory-claims">À examiner</a><a href="/theory-claims?view=approved">Validées</a>
  </nav>
  <p>
    Vérifiez que le code a été publié par le compte qui signe la source. Un commentaire d’un autre
    compte ne suffit pas. En cas de reprise, ne validez pas la paternité de la théorie sur cette
    seule preuve.
  </p>
  {#if form && 'conflict' in form}<p role="alert">
      Demande déjà traitée ou fiche déjà attribuée. Actualisez la liste.
    </p>{/if}
  {#each data.claims as claim (claim.id)}
    <article class="rounded border border-gray-700 p-4 space-y-3">
      <h2>{claim.author} · {claim.edition}</h2>
      <a class="underline" href={claim.source} target="_blank" rel="noreferrer"
        >Ouvrir la publication originale ↗</a
      >
      <p><code>{claim.challenge}</code></p>
      <form method="POST" class="flex gap-4">
        <input type="hidden" name="id" value={claim.id} />
        {#if data.state === 'pending'}
          <button name="decision" value="approve" class="text-green-300">Valider la preuve</button>
          <button name="decision" value="reject" class="text-red-300">Refuser</button>
        {:else}
          <button name="decision" value="revoke" class="text-red-300">Révoquer la validation</button
          >
        {/if}
      </form>
    </article>
  {:else}
    <p>Aucune demande dans cette liste.</p>
  {/each}
</section>
