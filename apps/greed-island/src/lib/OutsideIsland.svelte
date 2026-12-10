<script lang="ts">
  import RewardCase from './cards/RewardCase.svelte'
  import type { Book } from './cards/book'

  let {
    book,
    report,
    onResume,
  }: { book: Book; report: (message: string) => void; onResume: () => void } = $props()
</script>

<section class="collection outside-screen" aria-label="Hors de Greed Island">
  <h2>Hors de Greed Island</h2>
  <p>Ton classeur est sauvegardé. Reviens par la console pour reprendre l’expédition.</p>
  <RewardCase {book} {report} />
  <button class="restart" onclick={onResume}>Reprendre depuis Shiso</button>
</section>
