import { act as a, exercise as e, retry as r, interruptible as i } from './catalogueTypes'

export const catalogue02 = {
  culdcept: e(
    { thrust: 0.45 },
    a('Observer le fil de remorquage~Observe the towline', { probe: 0.55 }),
    i(
      a(
        'Maintenir le cadre jusqu’à la carte~Hold the frame until the card forms',
        { charge: 1 },
        2.4,
      ),
      'Aucune carte acquise.~No card acquired.',
    ),
    a('Jouer la carte sur le taquet bâbord~Play the card on the port cleat', {
      tow: -0.85,
      charge: 0,
    }),
  ),
  'stand-by-me': e(
    { suspended: 2.6, brake: 1, thrust: 0 },
    a('Prêter le Hatsu à un seul soldat~Lend the Hatsu to one soldier', { crew: 0, charge: 1 }),
    a('Attendre le soldat de relève~Wait for the relief soldier', { relief: 1 }, 2.7),
    a('Transmettre l’ordre de descente~Pass on the lowering order', { brake: 0.12 }, 0.7),
  ),
  'parallel-future': e(
    { rudder: 0.47, thrust: 0.68 },
    a(
      'Fermer les yeux en Zetsu et prévoir dix secondes~Close your eyes in Zetsu and forecast ten seconds',
      {
        forecast: true,
        signal: 1,
      },
    ),
    [
      a('Corriger la barre à bâbord~Correct the helm to port', { rudder: -0.42 }),
      a('Garder l’angle prévu~Keep the forecast helm angle', { rudder: 0.47 }),
    ],
  ),
  'grimmel-the-dissonance': e(
    { rudder: -0.38, thrust: 0.65 },
    a('Réunir les porteurs de la marque~Gather the bearers of the mark', { charge: 1 }, 1.4),
    a(
      'Transférer la conscience au timonier~Transfer the chosen mind to the helmsman',
      { crew: 0, relief: 1 },
      0.8,
    ),
    a('Redresser la barre depuis son poste~Straighten the helm from his station', { rudder: 0 }),
  ),
  'without-you': e(
    { obstruction: 0.8, moored: 1, thrust: 0.45 },
    a('Accompagner la jumelle survivante~Escort the surviving twin', { probe: 0.55 }),
    a(
      'Intercepter l’accident avec le double~Intercept the accident with the double',
      { crew: 0.6, obstruction: 0.25, charge: 1 },
      1.3,
    ),
    a(
      'Atteindre le largage avec la jumelle~Reach the release lever with the twin',
      { moored: 0, crew: 1, obstruction: 0 },
      1.4,
    ),
  ),
  'magical-worm': e(
    { moored: 1, hatch: 0, thrust: 0.3 },
    [
      a(
        'Ouvrir vers le pont déjà visité~Open a door to the visited deck',
        { signal: 1, probe: 0.55 },
        0.9,
      ),
      r(
        a('Viser une cabine inconnue~Target an unvisited cabin', {}),
        'Fugetsu doit avoir visité la destination.~Fugetsu must have visited the destination.',
      ),
    ],
    a('Traverser avec Fugetsu~Cross with Fugetsu', { crew: 1, probe: 1 }, 1.1),
    a('Larguer l’amarre à la main~Cast off by hand', { moored: 0, hatch: 1 }),
    a('Refermer le retour avec Kacho~Close the return with Kacho', { signal: 0 }),
  ),
  contagion: e(
    { rudder: 0.24 },
    [
      a('Valider le Oui et le rite de la branche~Complete the Yes and the branch’s rite', {
        charge: 0.2,
        signal: 0.4,
      }),
      r(
        a('Interrompre avant le Oui~Stop before Yes', {}),
        'Aucun nouveau membre inscrit.~No new member enrolled.',
      ),
    ],
    a(
      'Suivre l’affilié quittant le relèvement~Track the recruit leaving the bearing post',
      { crew: 0, probe: 1 },
      2.2,
    ),
    a(
      'Appliquer le nouveau cap du capitaine~Follow the captain’s revised course',
      { rudder: -0.48, relief: 1 },
      1.1,
    ),
  ),
  'cats-name': e(
    { rudder: 0.35 },
    [
      a(
        'Rejouer le décès scénarisé de Camilla~Replay Camilla’s scripted death',
        { probe: 0.7, crew: 0 },
        1.5,
      ),
      r(
        a('Rejouer une blessure non létale~Replay a nonlethal injury', {}),
        'Le chat ne se matérialise pas.~The cat does not appear.',
      ),
    ],
    a('Laisser le chat ranimer Camilla~Let the cat revive Camilla', { probe: 1, signal: 1 }, 1.1),
    a(
      'Remplacer le timonier neutralisé~Replace the neutralised helmsman',
      { relief: 1, rudder: -0.16 },
      1.8,
    ),
  ),
  'skill-hunter': e(
    { thrust: 0.55 },
    a('Voir la remorque Nen à l’œuvre~Witness the Nen tow in action', { probe: 0.45 }),
    a('Questionner le propriétaire~Question the owner', { signal: 0.65 }),
    [
      a('Faire toucher l’empreinte à temps~Get the owner’s handprint in time', {
        crew: 0,
        charge: 1,
      }),
      r(
        a('Laisser expirer le délai~Let the time window expire', { signal: 0 }),
        'Le livre ne vole pas la technique.~The book does not steal the technique.',
      ),
    ],
    a('Ouvrir la page côté tribord~Open the page at the starboard post', { tow: 0.78 }),
  ),
  'double-face': e(
    { cargo: 0.9, thrust: 0.6 },
    a('Marquer la page de traction~Bookmark the towing page', { tow: 0.6, charge: 0.5 }),
    a(
      'Envelopper la caisse avec Fun Fun Cloth~Wrap the crate with Fun Fun Cloth',
      { cargo: 0.12, charge: 1 },
      1.5,
    ),
    [
      a('Retirer le marque-page~Remove the bookmark', { tow: 0, charge: 0.5 }),
      a('Redéposer la caisse~Put the crate back aboard', { cargo: 0.9, charge: 0.5 }),
    ],
  ),
  'indoor-fish': e(
    { hatch: 0, suspended: 2.4, brake: 0.75, thrust: 0 },
    a('Invoquer les poissons dans le poste clos~Summon the fish inside the sealed station', {
      probe: 1,
      charge: 0.7,
    }),
    a('Ouvrir la porte et disperser les poissons~Open the door and disperse the fish', {
      hatch: 1,
      probe: 0,
      crew: 0,
      brake: 1,
    }),
    a(
      'Attendre la reprise du treuil par la relève~Wait for relief to take the winch',
      { relief: 1, brake: 0.25 },
      2.1,
    ),
  ),
  'fun-fun-cloth': e(
    { suspended: 2.6, brake: 1, thrust: 0, coupling: 1 },
    [
      a(
        'Envelopper entièrement le canot vide~Fully wrap the empty lifeboat',
        { stored: 1, coupling: 0 },
        1.5,
      ),
      r(
        a('Laisser le tissu entrouvert~Leave the cloth partly open', { charge: 0.45 }),
        'Le palan porte toujours le canot.~The hoist still bears the lifeboat.',
      ),
    ],
    a('Déposer le paquet sur la rampe~Place the bundle on the ramp', { probe: 1 }, 0.7),
    a('Déplier sur la rampe de lancement~Unwrap on the launch ramp', {
      stored: 0,
      launchAt: [0.85, 0, 0.55],
      brake: 0,
      impulse: [1.35, 0.2, 0.15],
    }),
  ),
  'chrollo-teleportation': e(
    { rudder: -0.3, thrust: 0.61 },
    a('Téléporter le marin au poste sûr~Teleport the sailor to the safe station', {
      crew: 0,
      probe: 1,
    }),
    [
      a('Faire reprendre la barre~Have relief take the helm', { relief: 1, rudder: 0 }, 1.4),
      a('Conserver l’ordre de barre précédent~Retain the previous helm order', { thrust: 0.4 }),
    ],
  ),
  'sun-and-moon': e(
    { thrust: 0.34 },
    a('Marquer la première bouée Soleil~Mark the first buoy with Sun', {
      charge: 0.45,
      probe: 0.35,
    }),
    [
      a('Marquer l’autre Lune~Mark the other buoy with Moon', { charge: 1, probe: 0.7 }, 1.3),
      r(
        a('Poser deux marques Soleil~Use two Sun marks', { charge: 0.45 }),
        'Seules deux marques opposées réagissent.~Only opposite marks react.',
      ),
    ],
    a(
      'Laisser les deux bouées se toucher~Let the two buoys touch',
      { charge: 0, pressure: 0.8, impulse: [0.35, 1.65, 0.83] },
      1.6,
    ),
  ),
  'order-stamp': e(
    { thrust: 0, moored: 1 },
    [
      a(
        'Estampiller deux marionnettes à tête~Stamp two puppets with heads',
        { crew: 0.65, relief: 0.65, charge: 0.1 },
        1.1,
      ),
      r(
        a('Estampiller un marin vivant~Stamp a living sailor', {}),
        'Le sceau exige une marionnette.~The stamp requires a puppet.',
      ),
    ],
    [
      a(
        'Commander les deux cabestans~Command both capstans',
        { moored: 0, thrust: 0.42, coupling: 0.9 },
        1.8,
      ),
      a(
        'Commander seulement celui de bâbord~Command only the port capstan',
        { moored: 0, tow: -0.75, coupling: 0.45 },
        1.4,
      ),
    ],
  ),
  'convert-hands': e(
    { hatch: 0, brake: 1, suspended: 2.1, thrust: 0 },
    a(
      'Toucher le maître d’équipage de la main d’échange~Touch the boatswain with the swapping hand',
      { signal: 0.75 },
    ),
    [
      a('Passer le contrôle des visages~Pass the face check', { crew: 1, hatch: 1 }, 1.1),
      r(
        a('Passer le contrôle des mots de passe~Attempt the password check', {}),
        'Le visage ne donne pas le mot de passe.~The face does not grant the password.',
      ),
    ],
    a('Actionner le tableau local~Operate the local panel', { brake: 0.1 }),
  ),
  'love-dial-6700': e(
    { moored: 1, thrust: 0.58 },
    a('Saisir les critères et appeler depuis la proue~Enter criteria and call from the bow', {
      probe: 0.45,
      charge: 1 / 4,
    }),
    a(
      'Rappeler le même numéro depuis le quai opposé~Call the same number from the opposite berth',
      { probe: 1, signal: 1, charge: 2 / 4 },
      1.2,
    ),
    [
      a(
        'Donner le relèvement tribord au pilote~Give the starboard bearing to the pilot',
        { moored: 0, rudder: 0.44 },
        1.4,
      ),
      a(
        'Quadriller depuis bâbord~Start a search pattern to port',
        { moored: 0, rudder: -0.3, thrust: 0.3 },
        1.4,
      ),
    ],
  ),
}
