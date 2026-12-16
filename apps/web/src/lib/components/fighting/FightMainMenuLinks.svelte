<script lang="ts">
  import { link } from '$lib/i18n'
  export let fr: boolean
  export let capped: boolean
</script>

<div class="clash-menu-links">
  <a href={$link('/clash')}
    ><span class="menu-link-icon" aria-hidden="true">◇</span><span
      ><strong>{fr ? 'Combattants' : 'Fighter guide'}</strong><small
        >{fr ? 'Techniques et simulateur de Nen' : 'Moves and Nen simulator'}</small
      ></span
    ><span aria-hidden="true">→</span></a
  >
  {#if !capped}
    <a href={$link('/expressions')}
      ><span class="menu-link-icon" aria-hidden="true">◉</span><span
        ><strong>{fr ? 'Expressions des personnages' : 'Character expressions'}</strong><small
          >{fr ? 'Visages, émotions et combinaisons' : 'Faces, emotions and combinations'}</small
        ></span
      ><span aria-hidden="true">→</span></a
    >
    <a href={$link('/fighting/profile')}
      ><span aria-hidden="true">◇</span><span
        ><strong>{fr ? 'Profil et saisons' : 'Profile and seasons'}</strong><small
          >{fr ? 'Historique, maîtrise et tournois' : 'History, mastery and tournaments'}</small
        ></span
      ><span aria-hidden="true">→</span></a
    >
  {/if}
  <a href={$link('/fighting/academy')}
    ><span class="menu-link-icon" aria-hidden="true">⌁</span><span
      ><strong>{fr ? 'Académie du Nen' : 'Nen Academy'}</strong><small
        >{fr ? 'Leçons, combos et défis Arcade' : 'Lessons, combos and Arcade challenges'}</small
      ></span
    ><span aria-hidden="true">→</span></a
  >
  <a href={$link('/fighting/pvp')}
    ><span class="menu-link-icon" aria-hidden="true">↔</span><span
      ><strong>{fr ? 'Duel privé en ligne' : 'Private online duel'}</strong><small
        >{fr ? 'Invite un ami dans ton salon' : 'Invite a friend to your room'}</small
      ></span
    ><span aria-hidden="true">→</span></a
  >
  <a href={$link('/fighting/replays')}
    ><span class="menu-link-icon" aria-hidden="true">▷</span><span
      ><strong>{fr ? 'Salle des replays' : 'Replay room'}</strong><small
        >{fr ? 'Revois tes derniers combats' : 'Revisit your latest fights'}</small
      ></span
    ><span aria-hidden="true">→</span></a
  >
  <a href={$link('/clash#explore')}
    ><span class="menu-link-icon" aria-hidden="true">◎</span><span
      ><strong>Explore Black Whale</strong><small
        >{fr ? 'Carte, archives et films' : 'Map, archives and films'}</small
      ></span
    ><span aria-hidden="true">→</span></a
  >
</div>

<style>
  .clash-menu-links {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin: 1rem 0 0.5rem;
  }
  .clash-menu-links a {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    min-height: 75px;
    padding: 0.75rem 0;
    color: #bfaed0;
    text-decoration: none;
    border-bottom: 1px solid #ffffff16;
  }
  .clash-menu-links a:hover {
    color: #ffb38c;
  }
  .menu-link-icon {
    display: grid;
    place-items: center;
    width: 37px;
    height: 37px;
    border: 1px solid #675078;
    font:
      1.3rem Arial,
      sans-serif;
    flex: 0 0 auto;
  }
  .clash-menu-links strong {
    display: block;
    color: #ede3f4;
    font-size: 0.75rem;
  }
  .clash-menu-links small {
    display: block;
    color: #9d8eaa;
    font-size: 0.65rem;
    margin-top: 0.35rem;
  }
  .clash-menu-links a > span:last-child {
    margin-left: auto;
  }
  @media (max-width: 850px) {
    .clash-menu-links {
      gap: 0.7rem;
    }
    .menu-link-icon {
      display: none;
    }
  }
  @media (max-width: 600px) {
    .clash-menu-links {
      grid-template-columns: 1fr;
      gap: 0;
    }
    .menu-link-icon {
      display: grid;
    }
    .clash-menu-links a {
      min-height: 65px;
    }
  }
</style>
