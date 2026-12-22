import { act as a, exercise as e, retry as r, interruptible as i } from './catalogueTypes'

export const catalogue01 = {
  'texture-surprise': e(
    { hatch: 0, thrust: 0.6 },
    [
      a('Imiter la plaque autorisée~Copy the approved plate', { signal: 1 }),
      r(
        a('Présenter la plaque d’origine~Present the original plate', { signal: -1 }),
        'Le guetteur refuse le passage.~The lookout denies passage.',
      ),
    ],
    [
      a('Passer le contrôle visuel~Pass the visual inspection', { crew: 1, hatch: 1 }, 1.3),
      r(
        a('Autoriser le contrôle tactile~Allow a touch inspection', { hatch: 0, signal: -1 }),
        'Le guetteur repère le faux au toucher.~The lookout detects the disguise by touch.',
      ),
    ],
  ),
  'emperor-time': e(
    { thrust: 0.4, ballast: 0.75 },
    a('Activer Emperor Time~Activate Emperor Time', { emperorTime: true, charge: 1 }),
    a(
      'Combiner traction Nen et correction d’assiette~Combine Nen traction with trim correction',
      { tow: -0.75, assistance: 0.92, ballast: 0.12 },
      1.4,
    ),
    a('Désactiver Emperor Time~Deactivate Emperor Time', { charge: 0, tow: 0, assistance: 0 }),
  ),
  'steal-chain': e(
    { assistance: 0.9, thrust: 0.7 },
    a(
      'Drainer le pilote à la seringue~Drain the pilot with the syringe',
      { assistance: 0, crew: 0, charge: 1 },
      1.2,
    ),
    a(
      'Réutiliser la stabilisation volée~Use the stolen stabilisation',
      { relief: 1, assistance: 0.8, charge: 0 },
      1.1,
    ),
  ),
  'chain-jail': e(
    { suspended: 2.4, thrust: 0 },
    [
      a('Enchaîner le membre de la Brigade~Bind the Troupe member', { crew: 0, brake: 1 }, 0.65),
      r(
        a('Viser le matelot~Target the deckhand', {}),
        'Cible hors Brigade. Le treuil garde sa commande.~The deckhand is outside the Troupe. The winch keeps moving.',
      ),
    ],
    a(
      'Dégager la ligne secondaire~Clear the secondary line',
      { coupling: 0.8, brake: 0.65, tow: -0.6 },
      0.8,
    ),
  ),
  'dowsing-chain': e(
    { ballast: 0.65, leak: 0.12 },
    a(
      'Balayer les conduites au pendule~Survey the pipes with the pendulum',
      { probe: 0.75, signal: 1 },
      1.5,
    ),
    [
      a('Fermer la bride bâbord~Close the port flange', { ballast: 0, leak: 0, pump: 0.6 }),
      r(
        a('Fermer la bride tribord~Close the starboard flange', { ballast: 0.95 }),
        'La gîte augmente. La fuite est côté bâbord.~The list increases. The leak is to port.',
      ),
    ],
  ),
  'benjamin-aura': e(
    { suspended: 2.7, brake: 0.9, thrust: 0 },
    ...[1, 2, 3, 4, 5].map((layer) =>
      a(
        `Appliquer la couche ${layer} de Ren~Apply Ren layer ${layer}`,
        { charge: layer / 5, brake: 0.9 - layer * 0.18, relief: layer === 5 ? 1 : 0 },
        0.3,
      ),
    ),
  ),
  erigeron: e(
    { thrust: 0.35 },
    [
      a(
        'Stimuler la vrille vivante~Feed aura into the living tendril',
        { probe: 1, charge: 0.65 },
        2.7,
      ),
      r(
        a('Toucher la tige sèche~Touch the dry stem', {}),
        'La tige morte ne pousse plus.~The dead stem cannot grow.',
      ),
    ],
    a('Guider la vrille dans l’œillet~Guide the tendril through the eyelet', {
      moored: 1,
      tow: -0.95,
    }),
    a(
      'Laisser la houle tendre la vrille~Let the swell load the tendril',
      { moored: 0, tow: 0, impulse: [0.35, 0.85, 0.7] },
      3.2,
    ),
  ),
  'kurton-vehicle-transformation': e(
    { thrust: 0, moored: 1, stored: 1 },
    a('Transformer Kurton en annexe~Transform Kurton into a tender', { stored: 0, cargo: 0.24 }),
    [
      a('Embarquer à bâbord~Seat the passengers to port', { cargo: 0.8, ballast: -0.6, charge: 1 }),
      a('Répartir cinq passagers~Balance five passengers', {
        cargo: 0.8,
        ballast: 0.06,
        charge: 1,
      }),
    ],
    a('Alimenter la remorque en aura~Power the tow with shared aura', {
      moored: 0,
      thrust: 0.85,
      coupling: 0.55,
    }),
    a('Laisser la réserve s’épuiser~Let the shared reserve run out', { thrust: 0, charge: 0 }, 4),
  ),
  'little-eye': e(
    { obstruction: 1, suspended: 2, thrust: 0, brake: 1 },
    [
      a(
        'Conduire l’insecte sous la potence~Fly the insect beneath the davit',
        { probe: 1, signal: 1 },
        2,
      ),
      r(
        a('Inspecter derrière la cloison~Inspect behind the partition', { probe: 0.4 }),
        'La cloison arrête l’insecte.~The bulkhead stops the insect.',
      ),
    ],
    a(
      'Guider le matelot jusqu’au câble~Guide the deckhand to the cable',
      { crew: 1, obstruction: 0, brake: 0.2 },
      1.8,
    ),
  ),
  'cross-game': e(
    { obstruction: 0.7, suspended: 2, brake: 0.5, thrust: 0 },
    a('Présenter le carton bleu~Show the blue card', { signal: 0.25 }),
    a('Avertir avec le carton jaune~Warn with the yellow card', { signal: 0.5, brake: 0.75 }),
    [
      a('Retourner le jaune après la récidive~Invert yellow after the violation', {
        crew: 0,
        brake: 1,
        signal: 0.75,
      }),
      a('Laisser le marin obéir à l’avertissement~Let the sailor heed the warning', {
        crew: 0.8,
        brake: 1,
        signal: 0.5,
      }),
    ],
    a(
      'Donner la commande à la relève~Hand control to the relief operator',
      { relief: 1, obstruction: 0, brake: 0.16 },
      2,
    ),
  ),
  'beyond-sacrificial-curse': e(
    { hatch: 1, moored: 1, thrust: 0.4 },
    a('Repérer le porteur marqué avec Gyo~Find the marked bearer with Gyo', {
      signal: 1,
      probe: 0.6,
    }),
    [
      a('Évacuer le porteur à temps~Evacuate the bearer in time', { probe: 1, moored: 0 }, 2),
      a(
        'Laisser survenir l’incident de scénario~Let the scripted incident occur',
        { crew: 0, relief: 1, hatch: 0, moored: 0 },
        2.5,
      ),
    ],
  ),
  'benjamin-baton': e(
    { leak: 0.55, hatch: 1 },
    [
      a('Invoquer l’étoile du soldat éligible~Invoke the eligible soldier’s star', {
        charge: 1,
        signal: 1,
      }),
      r(
        a('Choisir un soldat encore vivant~Choose a living soldier', {}),
        'Aucune capacité transmise.~No ability is inherited.',
      ),
    ],
    a('Surveiller la voie d’eau héritée~Use the inherited leak surveillance', { probe: 1 }, 1.6),
    a(
      'Ordonner la fermeture de la cloison~Order the bulkhead shut',
      { relief: 1, hatch: 0, leak: 0, pump: 0.65 },
      1.2,
    ),
  ),
  'bohemian-rhapsody': e(
    { hatch: 0, obstruction: 0.5 },
    a('Ouvrir la branche après la mort de Benjamin~Enter the branch after Benjamin’s death', {
      crew: 0,
      signal: 0.3,
    }),
    [
      a('Désigner le parent éligible~Designate the eligible relative', { relief: 0.45, charge: 1 }),
      r(
        a('Proposer une personne hors lignée~Nominate someone outside the bloodline', {}),
        'La fusion refuse ce candidat.~The fusion rejects this candidate.',
      ),
    ],
    a(
      'Envoyer le nouvel hôte escorter le chariot~Send the new host to escort the cart',
      { relief: 1, hatch: 1, obstruction: 0 },
      2.4,
    ),
  ),
  'air-blow': e(
    { suspended: 2.6, brake: 1, thrust: 0 },
    [
      a(
        'Viser de la paume gauche, geste interrompu~Aim the left palm, attempt interrupted',
        { signal: 1 },
        0.5,
      ),
      r(
        a('Tenter de dissiper le verrou~Attempt to dispel the lock', {}),
        'Aucune dissipation démontrée.~No dispelling effect has been established.',
      ),
    ],
    a(
      'Faire abaisser le levier par le matelot~Have the deckhand lower the lever',
      { crew: 1, brake: 0.15 },
      1.1,
    ),
  ),
  'combo-master': e(
    { hatch: 0, nenLock: 1, leak: 0.35 },
    a(
      'Observer le verrou en restant à proximité~Stay within range and observe the lock',
      { probe: 1 },
      2.5,
    ),
    i(
      a('Fabriquer l’outil adapté sur place~Build the countermeasure in place', { charge: 1 }, 2.5),
      'L’analyse est conservée. La fabrication repart de zéro.~Analysis is preserved. Fabrication restarts.',
    ),
    a(
      'Monter l’outil sur l’actionneur~Fit the tool to the actuator',
      { nenLock: 0, hatch: 1, leak: 0.12 },
      1.4,
    ),
  ),
  'secret-window': e(
    { hatch: 0.5, moored: 1 },
    a('Accrocher la chouette au responsable~Attach the owl to the officer', { probe: 0.7 }),
    a(
      'Écouter l’ordre enregistré derrière la cloison~Listen to the order recorded through the bulkhead',
      { signal: 1 },
      2.3,
    ),
    a(
      'Faire aiguiller le canot vers l’autre quai~Have the crew divert the lifeboat to the other berth',
      { relief: 1, hatch: 1, moored: 0, rudder: 0.48 },
      1.6,
    ),
  ),
}
