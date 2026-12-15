<script lang="ts">
  import Metadata from './Metadata.svelte'
  import { gameTitle, gameDescription } from './pages'
</script>

<Metadata
  path="/"
  title={gameTitle}
  description={gameDescription}
  kind="VideoGame"
  extra={{
    gamePlatform: 'Web browser',
    isAccessibleForFree: true,
    playMode: ['SinglePlayer', 'MultiPlayer'],
  }}
/>
