<script lang="ts">
  export let fr: boolean
  let area = 'Globe'
  const labels = ['Globe', 'Atlas', '3D', 'Timeline', 'Hunter ID', 'Lab']
  $: title = '[Hunter Earth] ' + area
  $: body = fr
    ? 'Étapes pour reproduire\n\nRésultat attendu\n\nRésultat observé\n\nNavigateur et appareil\n'
    : 'Steps to reproduce\n\nExpected behaviour\n\nObserved behaviour\n\nBrowser and device\n'
  $: url =
    'https://github.com/PISSARAW/Black-Whale/issues/new?title=' +
    encodeURIComponent(title) +
    '&body=' +
    encodeURIComponent(body)
</script>

<details>
  <summary>{fr ? 'Bêta · Signaler une anomalie' : 'Beta · Report an issue'}</summary>
  <p>
    {fr
      ? 'Le signalement sera public sur GitHub si tu le publies. Évite les spoilers, les clés Hunter et les données personnelles.'
      : 'Submitting creates a public GitHub issue. Omit spoilers, Hunter keys and personal information.'}
  </p>
  <select aria-label={fr ? 'Section' : 'Section'} bind:value={area}
    >{#each labels as item (item)}<option>{item}</option>{/each}</select
  >
  <a href={url} target="_blank" rel="noreferrer noopener"
    >{fr ? 'Préparer le signalement' : 'Draft report'} ↗</a
  >
</details>

<style>
  details {
    max-width: 65rem;
    margin: 1.5rem auto;
    padding: 1rem;
    border-top: 1px solid var(--line-subtle, #32404a);
  }
  summary {
    cursor: pointer;
  }
  select {
    padding: 0.5rem;
  }
  a {
    margin-inline: 1rem;
    color: var(--accent-gold, #edcf83);
  }
</style>
