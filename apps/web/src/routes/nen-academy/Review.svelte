<script lang="ts">
  export let fr: boolean
  export let index: number
  export let practise: () => void
  let chosen = ''
  const french = [
    [
      'À 5 unités par seconde, combien de temps durent 50 unités ?',
      '10 secondes',
      '5 secondes',
      'Divise la réserve par le débit.',
    ],
    [
      'La feuille reste immobile. Tu veux produire davantage d’aura. Quel principe utiliser ?',
      'Ren',
      'Zetsu',
      'Fermer les pores coupe le flux.',
    ],
    [
      'Une trace d’aura est cachée sur la poignée. Où dois-tu diriger ton aura pour la voir ?',
      'Vers les yeux',
      'Vers la main',
      'Gyo renforce la zone qui sert à observer.',
    ],
    [
      'Tu veux que ton aura au contact de ta main devienne collante. Quel type entraîner ?',
      'Transformation',
      'Renforcement',
      'Tu modifies les propriétés de ton aura.',
    ],
    [
      'Deux combattants exécutent le même coup avec précision. S’épuiseront-ils en même temps ?',
      'On l’ignore',
      'Oui',
      'La maîtrise ne mesure ni la réserve ni le débit.',
    ],
    [
      'Si tu mens, ta capacité disparaît. Que représente cette perte ?',
      'La sanction',
      'La cible',
      'Distingue la règle du prix à payer.',
    ],
    [
      'Un câble bloque le passage à deux mètres. Quelle variante forme une lame ?',
      'Ciseaux',
      'Pierre',
      'Il faut donner un tranchant à l’aura.',
    ],
    [
      'Une créature épuise un dormeur pour maintenir sa forme. Quelle piste tester ?',
      'Le parasitisme',
      'Un serment commun',
      'La créature se nourrit aux dépens de son hôte.',
    ],
    [
      'Le signal cesse derrière une cloison. Comment tester la vue seule ?',
      'Retirer la cloison sans bouger',
      'Se rapprocher en même temps',
      'Ne change qu’un seul paramètre.',
    ],
    [
      'Le leurre garde sa forme mais reste figé. Que faut-il retravailler ?',
      'Le contrôle des gestes',
      'La création du corps',
      'La copie existe déjà. Il faut la diriger.',
    ],
  ]
  const english = [
    [
      'At 5 units per second, how long do 50 units last?',
      '10 seconds',
      '5 seconds',
      'Divide the reserve by the rate.',
    ],
    [
      'The leaf stays still. How do you increase aura output?',
      'Ren',
      'Zetsu',
      'Closing the nodes cuts off the flow.',
    ],
    [
      'A trace is hidden on the handle. Where do you focus aura to see it?',
      'Eyes',
      'Hand',
      'Use Gyo on the area that observes.',
    ],
    [
      'You want your aura to become sticky while touching your hand. What do you train?',
      'Transmutation',
      'Enhancement',
      'You are changing the properties of aura.',
    ],
    [
      'Two fighters strike with equal precision. Will they tire at the same time?',
      'Unknown',
      'Yes',
      'Proficiency tells you neither reserves nor output.',
    ],
    [
      'Your ability vanishes if you lie. What does the loss represent?',
      'The penalty',
      'The target',
      'Distinguish the rule from its price.',
    ],
    [
      'A cable blocks the way two metres ahead. Which move forms a blade?',
      'Scissors',
      'Rock',
      'Give your aura a cutting edge.',
    ],
    [
      'A creature drains a sleeper to keep its shape. What would you investigate?',
      'Parasitism',
      'A mutual vow',
      'The creature feeds off its host.',
    ],
    [
      'A signal stops behind a screen. How do you test sight alone?',
      'Remove the screen without moving',
      'Move closer as well',
      'Change just one variable.',
    ],
    [
      'The decoy keeps its shape but stays still. What should you practise?',
      'Movement control',
      'Creating a body',
      'The copy already exists. It needs direction.',
    ],
  ]
  $: [prompt, right, wrong, hint] = (fr ? french : english)[index]
</script>

<details>
  <summary>{fr ? 'Rejouer en situation' : 'Try another scenario'}</summary>
  <p>{prompt}</p>
  {#each index % 2 ? [right, wrong] : [wrong, right] as answer (answer)}
    <button aria-pressed={chosen === answer} on:click={() => (chosen = answer)}>{answer}</button>
  {/each}
  <p role="status">
    {chosen
      ? chosen === right
        ? fr
          ? 'Bien vu. Corrige ta réponse à l’examen.'
          : 'Correct. Update your exam answer.'
        : hint
      : ''}
  </p>
  <button on:click={practise}>{fr ? 'Revoir la mission' : 'Review mission'}</button>
</details>

<style>
  details {
    padding-left: 12px;
    border-left: 2px solid #d59b81;
  }
  summary {
    cursor: pointer;
    color: var(--gold);
    line-height: 44px;
  }
</style>
