<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import './clash.css'
</script>

<nav aria-label="Black Whale Clash" class="clash-nav">
  <a href={$link('/clash')}>{$locale === 'fr' ? 'Combattants' : 'Fighters'}</a>
  <a href={$link('/nen-simulator')}>{$locale === 'fr' ? 'Simulateur de Nen' : 'Nen simulator'}</a>
  <a href={$link('/fighting/academy')}>{$locale === 'fr' ? 'Académie' : 'Academy'}</a>
  <a href={$link('/fighting')}>{$locale === 'fr' ? 'Jouer à Clash →' : 'Play Clash →'}</a>
</nav>
