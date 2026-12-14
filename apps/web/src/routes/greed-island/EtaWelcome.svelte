<script lang="ts">
  let { ready, onBook }: { ready: boolean; onBook: () => void } = $props()
</script>

<span class="island-marker">Eta</span>
<h2>Bienvenue sur Greed Island</h2>
<p>
  Kirua, ton anneau répond à deux commandes. « Book » appelle ton classeur. « Gain » redonne sa
  forme à un objet rangé en carte.
</p>
<button class="island-primary" onclick={onBook} disabled={!ready}>Book</button>
