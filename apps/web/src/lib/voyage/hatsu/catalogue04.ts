import { act as a, exercise as e, retry as r, interruptible as i } from './catalogueTypes'

export const catalogue04 = {
  'melody-enchanting-music': e(
    { suspended: 3.4, brake: 0.65, thrust: 0, hatch: 1 },
    [
      a('Jouer vers le poste ouvert~Play toward the open station', { signal: 0.3 }),
      r(
        a('Jouer derrière la porte acoustique~Play behind the soundproof door', { hatch: 0 }),
        'La musique n’atteint pas les opérateurs.~The music does not reach the operators.',
      ),
    ],
    a('Tenir la deuxième note~Hold the second note', { signal: 0.6 }, 0.55),
    a(
      'Faire entendre la troisième note~Let the third note reach the crew',
      { signal: 1, brake: 1, crew: 0 },
      0.7,
    ),
  ),
  'magical-esthetician-cookie': e(
    { thrust: 0.54, rudder: 0.42, crew: 0.45 },
    a('Confier le pilote épuisé à Cookie~Leave the exhausted pilot with Cookie', {
      crew: 0,
      relief: 0.58,
    }),
    a(
      'Achever trente minutes simulées de massage~Complete thirty simulated minutes of massage',
      { charge: 1 },
      2.6,
    ),
    a(
      'Rendre la barre au pilote reposé~Return the helm to the rested pilot',
      { crew: 1, relief: 0, rudder: -0.04, assistance: 0.84 },
      1.2,
    ),
  ),
  'biscuit-body-transformation': e(
    { obstruction: 0.78, suspended: 2.4, brake: 0.48, thrust: 0 },
    [
      a('Prendre la forme compacte~Take the compact form', { clearance: 0.35, probe: 0.5 }),
      r(
        a('Passer en forme réelle~Attempt passage in true form', {}),
        'La cloison est trop étroite.~The opening is too narrow.',
      ),
    ],
    a('Ramper jusqu’au cric~Crawl to the jack', { crew: 1, probe: 1 }, 1.35),
    a(
      'Reprendre sa force et soulever le guide~Restore full strength and lift the guide',
      { clearance: 1, obstruction: 0, brake: 0.1 },
      1.4,
    ),
  ),
  'hanzo-skill-4': e(
    { obstruction: 1, suspended: 2.7, brake: 1, thrust: 0 },
    a('Mettre le corps de Hanzo au repos~Rest Hanzo’s body', { crew: 0, charge: 0.45 }),
    i(
      a(
        'Traverser la cloison avec le double~Project the double through the bulkhead',
        { probe: 1, signal: 1 },
        1.65,
      ),
      'Le double est rappelé.~The double is recalled.',
    ),
    a(
      'Faire recaler le capteur par la relève~Send relief to reset the limit switch',
      { relief: 1, obstruction: 0, brake: 0.15 },
      1.7,
    ),
  ),
  'rihan-predator': e(
    { hatch: 0, nenLock: 1, thrust: 0.68 },
    ...[1, 2, 3].map((turn) =>
      a(
        `Observer l’activation ${turn} seul~Observe activation ${turn} alone`,
        { probe: turn / 3 },
        0.65,
      ),
    ),
    [
      a(
        'Déduire que le verrou réagit à la traction~Infer that pulling triggers the lock',
        { charge: 1, nenLock: 0 },
        1,
      ),
      r(
        a('Accuser le mécanisme de pression~Blame the pressure mechanism', {}),
        'La déduction ne correspond pas au Hatsu.~That deduction does not match the Hatsu.',
      ),
    ],
    a('Ouvrir le verrou mécanique~Open the mechanical lock', { hatch: 1 }),
  ),
  'biohazard-hinrigh': e(
    { thrust: 0.56, rudder: -0.38 },
    a('Toucher la balise radio flottante~Touch the floating radio beacon', { charge: 0.4 }),
    a(
      'Faire nager la balise contre le courant~Send the beacon swimming upstream',
      { probe: 1, signal: 1 },
      2,
    ),
    [
      a('Suivre le signal du nageur~Follow the swimmer’s signal', { rudder: 0.49 }, 1.1),
      a('Couper la réception radio~Cut the radio receiver', { signal: 0, rudder: -0.38 }),
    ],
  ),
  'luini-spatial-teleportation': e(
    { ballast: -0.75, hatch: 0.8, leak: 0.22 },
    [
      a('Sceller la deuxième issue puis marquer la paroi~Seal the second exit and mark the wall', {
        hatch: 0,
        signal: 1,
      }),
      r(
        a('Marquer avec deux issues ouvertes~Mark while both exits are open', {}),
        'Une seule issue doit rester ouverte.~Only one exit may remain open.',
      ),
    ],
    a(
      'Revenir par le passage à la vanne~Return through the portal to the valve',
      { probe: 1, crew: 1 },
      1.1,
    ),
    a('Transférer l’eau des ballasts~Transfer water between ballast tanks', {
      ballast: -0.08,
      pump: 0.5,
      leak: 0,
    }),
  ),
  'great-haiku': e(
    { moored: 1, tow: 0.42, thrust: 0.59 },
    [
      a(
        'Réciter le haïku de feu de l’amarre~Recite the mooring fire haiku',
        { ignition: 0.85, coupling: 0.22 },
        1.2,
      ),
      r(
        a('Réciter le haïku de brume~Recite the mist haiku', {}),
        'La brume ne fragilise pas l’amarre.~Mist does not weaken the line.',
      ),
    ],
    a(
      'Mettre l’amarre fragilisée en tension~Load the weakened mooring line',
      { moored: 0, ignition: 0, tow: -0.44, impulse: [0.3, 0.67, -0.72] },
      0.85,
    ),
  ),
  'leorio-remote-punch': e(
    { suspended: 2.7, brake: 1, obstruction: 0.75, thrust: 0 },
    [
      a('Viser le cliquet sur le rail continu~Aim at the pawl along the continuous rail', {
        probe: 1,
      }),
      r(
        a('Viser à travers la coupure du rail~Aim across the broken rail', {}),
        'Le poing ne traverse pas la coupure.~The punch cannot cross the gap.',
      ),
    ],
    a(
      'Transmettre le coup par le métal~Transmit the punch through the metal',
      { obstruction: 0, brake: 0.26, tow: 0.33 },
      0.75,
    ),
  ),
  'saiyu-priest-staff': e(
    { thrust: 0.28 },
    [
      a('Déployer le bâton jusqu’au canot~Extend the staff to the lifeboat', { charge: 1 }, 0.75),
      r(
        a('Limiter le bâton hors de portée~Keep the staff short of the target', { charge: 0.25 }),
        'Pas de contact avec le canot.~The staff makes no contact.',
      ),
    ],
    [
      a('Pousser au centre~Push at midships', { impulse: [0, 1.9, 0], charge: 0 }),
      a('Pousser à la proue~Push at the bow', { impulse: [0, 1.9, 1.3], charge: 0 }),
    ],
  ),
  'saiyu-three-monkeys': e(
    { thrust: 0.45, rudder: 0 },
    a('Faire toucher le singe de la vue~Land the sight monkey’s touch', {
      signal: 0.33,
      rudder: 0.38,
    }),
    a('Faire toucher le singe de l’ouïe~Land the hearing monkey’s touch', {
      signal: 0.66,
      thrust: 0.82,
    }),
    a('Faire toucher le singe de la parole~Land the speech monkey’s touch', {
      signal: 1,
      moored: 1,
    }),
    [
      a(
        'Relayer l’ordre par l’équipier~Relay the order through the deckhand',
        { relief: 1, moored: 0, thrust: 0.45 },
        1,
      ),
      a(
        'Restituer les sens au timonier~Return the helmsman’s senses',
        { signal: 0, rudder: 0, moored: 0, thrust: 0.45 },
        1,
      ),
    ],
  ),
  'snake-arm': e(
    { moored: 1, thrust: 0.47 },
    a('Enrouler le bras autour du marin~Coil the arm around the sailor', { charge: 0.35 }),
    a(
      'Écarter le marin du levier~Pull the sailor away from the lever',
      { crew: 0, charge: 0.67 },
      0.85,
    ),
    a('Maintenir la prise pendant la houle~Hold the grip through the swell', { charge: 1 }, 1.55),
    a(
      'Libérer le marin et lui rendre le levier~Release the sailor to use the lever',
      { crew: 1, moored: 0, charge: 0 },
      0.9,
    ),
  ),
  'bird-manipulation': e(
    { thrust: 0.58, rudder: -0.2 },
    a('Attacher l’ordre écrit à l’oiseau~Attach the written order to the bird', { charge: 0.5 }),
    [
      a(
        'Faire traverser l’oiseau à l’abri du vent~Fly the bird across under shelter',
        { probe: 1 },
        1.65,
      ),
      a('Prendre la route exposée aux rafales~Take the route exposed to gusts', { probe: 1 }, 3.4),
    ],
    a(
      'Faire pivoter le projecteur après lecture~Turn the searchlight after reading the order',
      { signal: 1, rudder: 0.36, relief: 1 },
      1.15,
    ),
  ),
  'transport-portals': e(
    { leak: 0.45, pump: 0, thrust: 0.4 },
    a('Charger la pièce dans le premier relais~Load the part into the first relay', {
      cargo: 0.42,
      probe: 0.33,
    }),
    [
      a('Transférer au deuxième relais~Transfer to the second relay', { probe: 0.66 }, 0.7),
      r(
        a('Fermer le deuxième relais~Close the second relay', {}),
        'La pièce demeure au premier relais.~The part stays at the first relay.',
      ),
    ],
    a('Sortir la pièce du troisième relais~Unload the part at the third relay', {
      probe: 1,
      cargo: 0.28,
    }),
    a(
      'Remonter la pompe avec la pièce livrée~Rebuild the pump with the delivered part',
      { pump: 0.94, cargo: 0.12, crew: 1 },
      1.55,
    ),
  ),
  'yomotsu-hegui': e(
    { suspended: 2.75, brake: 0.84, thrust: 0 },
    [
      a('Préparer la malédiction avec l’objet lié~Prepare the curse with the linked object', {
        charge: 1,
      }),
      r(
        a('Prendre un objet sans lien~Use an unrelated object', {}),
        'L’objet ne lie pas la cible à la préparation.~The object has no link to the target.',
      ),
    ],
    a(
      'Attendre l’incident de la branche~Wait for the scripted incident',
      { crew: 0, brake: 1, signal: 0.3 },
      2.4,
    ),
    a(
      'Faire arriver la relève sans ordre confirmé~Bring relief in without a confirmed order',
      { relief: 1, hatch: 0 },
      1.55,
    ),
  ),
  'holy-chain': e(
    { hatch: 0, thrust: 0.47, crew: 0, pressure: 0.3 },
    a(
      'Faire une première passe de soin~Make the first healing pass',
      { charge: 0.55, crew: 0.45 },
      0.8,
    ),
    a(
      'Restaurer la force du bras~Restore the mechanic’s arm strength',
      { charge: 1, crew: 0.82 },
      1,
    ),
    a(
      'Faire tourner le volant manuel~Have the mechanic turn the manual wheel',
      { hatch: 1, crew: 1, pressure: 0 },
      1.75,
    ),
  ),
  'judgment-chain': e(
    { suspended: 2.9, thrust: 0, brake: 0.78 },
    a('Poser la chaîne sous Emperor Time~Apply the chain under Emperor Time', {
      emperorTime: true,
      charge: 1,
    }),
    a('Fixer l’interdiction de larguer avant le signal~Forbid release before the berth signal', {
      signal: 0.4,
    }),
    [
      a(
        'Jouer une violation délibérée~Replay a deliberate violation',
        { crew: 0, brake: 1, signal: 0.75 },
        1,
      ),
      a(
        'Jouer une erreur de lecture~Replay a misread signal',
        { crew: 1, brake: 0.28, signal: 1 },
        1,
      ),
    ],
  ),
}
