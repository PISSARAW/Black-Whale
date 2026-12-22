import { act as a, exercise as e, retry as r, interruptible as i } from './catalogueTypes'

export const catalogue03 = {
  'lovely-ghostwriter': e(
    { suspended: 2, brake: 1, thrust: 0 },
    a('Inscrire le dossier complet du veilleur~Write down the lookout’s complete details', {
      signal: 0.6,
    }),
    a('Lire la prophétie de largage~Read the launch prophecy', { probe: 1, charge: 1 }, 1.2),
    [
      a(
        'Anticiper l’ordre de largage~Release ahead of the predicted order',
        { brake: 0.12, crew: 1 },
        0.6,
      ),
      a(
        'Laisser l’ordre annoncé se produire~Let the foretold order happen',
        { brake: 0.12, crew: 1 },
        5,
      ),
    ],
  ),
  'gallery-fake': e(
    { thrust: 0.53, rudder: -0.59, wall: 1 },
    a('Copier la défense flottante~Copy the floating fender', { probe: 0.55 }),
    [
      a('Interposer la copie côté coque~Put the copy between hulls', { fender: 1 }),
      a('Laisser la copie hors de l’impact~Leave the copy outside the impact zone', { fender: 0 }),
    ],
    a('Laisser le canot toucher le quai~Let the lifeboat reach the quay', {}, 3),
  ),
  'black-voice': e(
    { thrust: 0.65, crew: 0, relief: 0 },
    a('Poser deux antennes sur les timonniers~Attach two antennae to the helmsmen', { charge: 1 }),
    [
      a('Ordonner une barre bâbord~Order port helm', { crew: 1, rudder: -0.65 }, 1.65),
      a('Ordonner une barre tribord~Order starboard helm', { relief: 1, rudder: 0.65 }, 1.65),
    ],
    a('Retirer les antennes~Remove the antennae', { charge: 0, rudder: 0, crew: 1 }, 1.2),
  ),
  'silent-majority': e(
    { suspended: 3.2, brake: 0.65, thrust: 0 },
    a(
      'Choisir l’hôte parmi dix personnes au poste~Select the host among ten people at the station',
      { charge: 1 },
    ),
    [
      a(
        'Quatre serpents sur un autre opérateur pendant onze secondes simulées~Four snakes on a different operator for eleven simulated seconds',
        { crew: 0, brake: 1, pressure: 0.5 },
        1.35,
      ),
      a('Interrompre et subir le contrecoup~Interrupt and suffer the backlash', {
        charge: 0,
        brake: 0.65,
        pressure: 0.5,
      }),
    ],
  ),
  'battle-cantabile-prologue': e(
    { thrust: 0.42, coupling: 0.45 },
    a('Danser pour matérialiser la lance~Dance to conjure the spear', { charge: 1 }),
    a(
      'Glisser la lance sous le câble~Slip the spear under the cable',
      { moored: 1, tow: -0.52, coupling: 0.75 },
      0.75,
    ),
    a('Rompre le rythme~Break the rhythm', {
      charge: 0,
      moored: 0,
      tow: 0,
      coupling: 0,
      impulse: [0.2, -0.55, -0.55],
    }),
  ),
  'battle-cantabile-jupiter': e(
    { thrust: 0.18, coupling: 0.4 },
    a('Achever la danse de Jupiter~Complete Jupiter’s dance', { charge: 1 }, 1.7),
    [
      a(
        'Viser le centre du flotteur~Aim at the centre of the float',
        { charge: 0, impulse: [0.6, 2.3, 0] },
        0.7,
      ),
      a(
        'Viser le quart arrière~Aim at the aft quarter',
        { charge: 0, impulse: [0.6, 2.3, -1.35] },
        0.7,
      ),
    ],
  ),
  'battle-cantabile-metamorphosen': e(
    { hatch: 0, thrust: 0.55 },
    a('Étudier le mécanicien de quart~Study the mechanic on duty', { probe: 0.7 }),
    a(
      'Emprunter sa forme et passer le veilleur~Take their form and pass the lookout',
      { signal: 1, hatch: 1, crew: 1 },
      1.5,
    ),
    a('Actionner la transmission locale~Operate the local transmission', { rudder: 0.46 }),
  ),
  blinky: { direct: 'blinky' as const, initial: { thrust: 0.9, intake: 0.18 }, steps: [] },
  'double-machine-gun': e(
    { thrust: 0.67, coupling: 0.65 },
    [
      a(
        'Tirer une salve sur le flotteur~Fire a burst at the float',
        { impulse: [0.05, 0.58, 0.9], pressure: 0.32 },
        0.4,
      ),
      r(
        a('Tirer hors de la trajectoire~Shoot clear of the float', {}),
        'La salve ne touche pas le flotteur.~The burst misses the float.',
      ),
    ],
    [
      a(
        'Percer le flotteur avec une seconde salve~Puncture the float with a second burst',
        { coupling: 0.96, leak: 0.32, impulse: [0.05, 0.7, 0.9] },
        0.75,
      ),
      a('Couper la salve~Cease firing', { pressure: 0, coupling: 0.65 }),
    ],
  ),
  'ripper-cyclotron': e(
    { thrust: 0.32 },
    [
      a('Charger quatre tours~Wind up four turns', { charge: 4 / 7 }, 1.4),
      a('Charger sept tours~Wind up seven turns', { charge: 1 }, 2.4),
      a('Charger trois tours~Wind up three turns', { charge: 3 / 7 }, 1.05),
    ],
    a(
      'Frapper la défense contre le canot~Strike the fender against the lifeboat',
      { impulse: [0.25, 2.75, 0.75], chargedImpulse: true, charge: 0 },
      0.5,
    ),
  ),
  'pain-packer': e(
    { suspended: 2.15, brake: 1, thrust: 0, obstruction: 1 },
    a('Encaisser le choc de l’exercice~Take the exercise impact', { charge: 0.65, pressure: 0.55 }),
    a(
      'Matérialiser l’armure et franchir la zone~Conjure the armour and cross the hazard',
      { crew: 1, pressure: 0, obstruction: 0 },
      1.7,
    ),
    a('Réarmer le treuil depuis le pont~Reset the winch from the service deck', { brake: 0.18 }),
  ),
  'rising-sun': e(
    { thrust: 0.42, moored: 1, obstruction: 0.7 },
    a(
      'Ouvrir la réserve accumulée de Pain Packer~Release the stored Pain Packer charge',
      { charge: 1, ignition: 0.65 },
      0.65,
    ),
    a(
      'Exposer la défense à la chaleur~Expose the fender to the heat',
      { ignition: 1, obstruction: 0.2 },
      2.1,
    ),
    a(
      'Laisser sa fixation céder~Let its fixing fail',
      { charge: 0, ignition: 0, moored: 0, leak: 0.25, impulse: [-0.3, 0.75, -0.4] },
      0.7,
    ),
  ),
  'surveillance-paper-dolls': e(
    { suspended: 3.2, brake: 0.82, thrust: 0 },
    a('Poser une figurine sur le bâti~Set a paper doll on the winch frame', { probe: 0.35 }),
    a('Poser la seconde près de la barre~Set the second near the helm', { probe: 0.7, signal: 1 }),
    [
      a(
        'Intercepter le largage au treuil signalé~Intercept release at the reported winch',
        { crew: 1, brake: 1 },
        1,
      ),
      a(
        'Prévenir plutôt le timonier~Warn the helmsman instead',
        { relief: 1, rudder: -0.4, thrust: 0.45 },
        1,
      ),
    ],
  ),
  'dance-of-the-serpents-bite': e(
    { thrust: 0.64, moored: 1, coupling: 0.85 },
    a('Marquer le point de l’amarre~Mark a spot on the mooring line', { probe: 1 }),
    a(
      'Courber la première salve vers la marque~Curve the first volley toward the mark',
      { coupling: 0.46 },
      0.7,
    ),
    a(
      'Rompre la corde au même point~Break the line at the same spot',
      { coupling: 0, moored: 0, impulse: [0.65, -0.45, 0.5] },
      0.6,
    ),
  ),
  'nen-stitches': e(
    { thrust: 0.52, rudder: -0.38, crew: 0 },
    [
      a('Rapprocher les bords de la blessure~Bring the wound edges together', { probe: 0.65 }),
      r(
        a('Tenter de coudre la tôle~Try stitching the plated hull', {}),
        'La couture exige du tissu vivant.~The stitches require living tissue.',
      ),
    ],
    a('Poser des points courts~Apply short stitches', { charge: 1, crew: 0.55 }, 1.45),
    a('Faire reprendre la barre~Have the helmsman retake control', { crew: 1, rudder: 0.03 }, 1.15),
  ),
  'theta-aura-projectile': e(
    { thrust: 0.45, rudder: 0.43 },
    i(
      a(
        'Maintenir le Zetsu trois secondes sous le tir~Hold Zetsu for three seconds under fire',
        { signal: 1, charge: 1 },
        3,
      ),
      'Le mouvement remet l’épreuve à zéro.~Moving restarts the trial.',
    ),
    a('Corriger l’angle de barre accumulé~Correct the accumulated helm error', {
      rudder: -0.25,
      assistance: 0.45,
    }),
  ),
  'illumi-needle-people': e(
    { thrust: 0.1, crew: 0 },
    a('Piquer le marin au poste du moteur~Needle the sailor at the engine station', {
      crew: 1,
      charge: 1,
    }),
    a('Ordonner de maintenir la propulsion~Order sustained throttle', {
      thrust: 0.92,
      autonomy: 1,
    }),
    a(
      'Attendre l’épuisement et le rappel du levier~Wait for exhaustion and throttle spring return',
      { thrust: 0, charge: 0, crew: 0, autonomy: 0 },
      4,
    ),
  ),
}
