import { act as a, exercise as e, retry as r, withDraw, text } from './catalogueTypes'

export const catalogue05 = {
  'stealth-dolphin': e(
    { thrust: 0.53 },
    a(
      'Analyser le Bungee Gum prélevé sous Emperor Time~Analyse the stolen Bungee Gum under Emperor Time',
      { emperorTime: true, signal: 1 },
    ),
    a(
      'Prêter le lancer unique au matelot~Lend the single cast to the sailor',
      { charge: 1, crew: 1 },
      0.7,
    ),
    [
      a('Faire lancer vers bâbord~Have the sailor cast to port', { tow: -0.83, charge: 0 }),
      a('Faire lancer vers tribord~Have the sailor cast to starboard', { tow: 0.83, charge: 0 }),
    ],
    a('Couper l’entretien du prêt~End maintenance of the loan', { tow: 0, signal: 0 }, 3.2),
  ),
  'moonlight-act': e(
    { suspended: 2.45, brake: 1, thrust: 0, coupling: 0.7 },
    [
      a('Faire signer la fenêtre de mise à l’eau~Have the operator sign the launch window', {
        signal: 0.55,
        charge: 1,
      }),
      r(
        a('Laisser l’opérateur refuser~Let the operator refuse', {}),
        'Sans accord, le contrat ne s’applique pas.~Without consent the contract does not apply.',
      ),
    ],
    [
      a(
        'Attendre le signal contractuel~Wait for the contractual signal',
        { brake: 0.15, charge: 0, signal: 1 },
        2.1,
      ),
      a(
        'Ordonner un départ avant le signal~Order an early launch',
        { crew: 0, brake: 1, charge: 0 },
        0.8,
      ),
    ],
  ),
  'body-and-soul': e(
    { leak: 0.46, pump: 0, thrust: 0.42 },
    a('Poser la question du sectionneur~Ask about the circuit breaker', { signal: 0.45 }),
    a(
      'Révéler la réponse par le coup direct~Reveal the answer with the direct strike',
      { signal: 1, probe: 0.72 },
      0.9,
    ),
    [
      a(
        'Basculer le coffret nº 2 révélé~Switch the revealed breaker No. 2',
        { crew: 1, pump: 0.9 },
        1.65,
      ),
      r(
        a('Basculer le nº 1 du témoignage~Switch No. 1 from the testimony', {}),
        'La pompe reste hors tension.~The pump stays unpowered.',
      ),
    ],
  ),
  'bloody-mary': e(
    { hatch: 0, obstruction: 0.4, thrust: 0.42 },
    a('Détacher la goutte de Zakuro~Detach Zakuro’s blood droplet', { charge: 0.75, probe: 0.25 }),
    [
      a('Explorer la coursive de service~Scout the service passage', { probe: 1, signal: 1 }, 2.1),
      r(
        a('Suivre la trappe condamnée~Follow the blocked hatch', { probe: 0.45 }),
        'La goutte ne peut pas franchir cette cloison.~The droplet cannot cross this bulkhead.',
      ),
    ],
    a(
      'Guider l’équipe au déverrouillage~Guide the crew to the release',
      { crew: 1, hatch: 1, obstruction: 0 },
      1.4,
    ),
  ),
  lsdf: e(
    { obstruction: 1, cargo: 0.1, leak: 0.2 },
    [
      a('Qualifier l’infraction dans la cache~Identify the breach in Morena’s hideout', {
        signal: 1,
        charge: 0.5,
      }),
      r(
        a('Condamner hors de la cache~Issue a verdict outside the hideout', {}),
        'Aucun garde ne se présente.~No guard appears.',
      ),
    ],
    a(
      'Faire escorter l’intrus par le garde~Have the guard escort the intruder out',
      { obstruction: 0, relief: 1 },
      1.8,
    ),
    a(
      'Acheminer le chariot de secours~Deliver the emergency supply cart',
      { cargo: 0.68, pump: 0.62, crew: 1 },
      2,
    ),
  ),
  'damage-sweet-home': e(
    { thrust: 0.59, rudder: -0.59, wall: 1 },
    [
      a('Relier la tôle à la plaque avant le choc~Link hull and sacrificial plate before impact', {
        transfer: 1,
        charge: 1,
      }),
      a(
        'Attendre l’impact avant le contact~Wait for impact before making contact',
        { transfer: 0 },
        3.8,
      ),
    ],
    a('Observer le transfert et la flottaison~Observe damage transfer and buoyancy', {}, 2.3),
  ),
  'voconte-hideout-doors': e(
    { hatch: 0, suspended: 1.8, brake: 1, thrust: 0 },
    a('Préparer les deux huisseries~Prepare the two doorframes', { signal: 0.5, probe: 0.4 }),
    [
      a(
        'Faire franchir le seuil par l’équipier~Send the sailor across the threshold',
        { crew: 1, probe: 1 },
        0.8,
      ),
      r(
        a('Longer le seuil sans le franchir~Walk alongside the threshold', {}),
        'Aucun transfert sans franchissement.~No transfer without crossing.',
      ),
    ],
    a('Déverrouiller la baie depuis l’autre côté~Unlock the bay from the far side', {
      hatch: 1,
      brake: 0.25,
    }),
  ),
  'padaille-weapon-transformation': e(
    { obstruction: 1, suspended: 2.4, brake: 0.22, thrust: 0 },
    a('Préparer la transformation du bras~Prepare the arm transformation', { charge: 1 }),
    withDraw(
      a('Laisser le bras se transformer et frapper~Let the arm transform and strike', {}, 0.95),
      [
        {
          effect: { obstruction: 0.5, deformation: 0.76 },
          notice: text(
            'Marteau · La plaque plie et gêne encore la glissière.~Hammer · The plate bends and still fouls the rail.',
          ),
        },
        {
          effect: { obstruction: 0.28, deformation: 0.45 },
          notice: text(
            'Foreuse · La plaque est percée et frotte encore.~Drill · The pierced plate still rubs against the rail.',
          ),
        },
        {
          effect: { obstruction: 0, deformation: 0.2 },
          notice: text(
            'Hache · La plaque est sectionnée et la glissière est libre.~Axe · The plate is severed and the rail is clear.',
          ),
        },
      ],
    ),
  ),
  'camilla-guardian-coercion': e(
    { suspended: 2.4, brake: 1, thrust: 0, crew: 0.35 },
    a('Observer la Bête sans lui donner d’ordre~Observe the Beast without issuing an order', {
      signal: 1,
    }),
    [
      a(
        'Demander l’aide d’un volontaire au treuil~Ask a volunteer to operate the winch',
        { crew: 1, brake: 0.2 },
        1.6,
      ),
      r(
        a('Tenter de contraindre l’opérateur~Attempt to compel the operator', {}),
        'La condition de coercition reste inconnue.~The coercion trigger remains unknown.',
      ),
    ],
  ),
  'zhanglei-guardian-coins': e(
    { moored: 1, thrust: 0.35 },
    a('Confier la pièce à l’équipier consentant~Give the coin to the consenting deckhand', {
      charge: 0.2,
      signal: 0.3,
    }),
    [
      a(
        'Dix jours simulés avec le même porteur, la pièce vaut dix~After ten simulated days with the same bearer, the coin is worth ten',
        { crew: 1, charge: 0.6, moored: 0, rudder: -0.32 },
        2.1,
      ),
      a(
        'Transférer la pièce à la relève, sa valeur revient à un~Transfer the coin to relief, resetting its value to one',
        { relief: 1, charge: 0.2, rudder: 0.36, moored: 0 },
        1.5,
      ),
    ],
    a('Ajuster le rendez-vous avec le porteur~Adjust the rendezvous with the bearer', {
      thrust: 0.6,
      signal: 1,
    }),
  ),
  'tserriednich-guardian-lie-marks': e(
    { hatch: 1, thrust: 0.57 },
    ...[1, 2, 3].map((turn) => [
      a(
        `Entendre le mensonge ${turn} en présence du prince~Hear lie ${turn} in the prince’s presence`,
        { charge: turn / 3 },
        0.6,
      ),
      r(
        a('Entendre une réponse exacte~Hear a truthful answer', {}),
        'Aucune marque supplémentaire.~No new mark.',
      ),
    ]),
    a(
      'Faire appliquer le confinement par l’équipage~Have the crew enforce containment',
      { crew: 0, relief: 1, hatch: 0, rudder: -0.44 },
      1.6,
    ),
  ),
  'tubeppa-guardian-synthesis': e(
    { leak: 0.62, ballast: 0.72, pump: 0.2 },
    a('Former l’alliance de synthèse~Form the synthesis alliance', { charge: 0.45 }),
    [
      a('Mélanger les contributions compatibles~Mix the compatible ingredients', { charge: 1 }),
      r(
        a('Mélanger la paire incompatible~Mix the incompatible pair', { charge: 0.45 }),
        'Le lot ne produit aucun traceur.~The batch produces no tracer.',
      ),
    ],
    a(
      'Injecter le traceur et suivre le flux~Inject the tracer and follow the flow',
      { probe: 1, signal: 1 },
      2.3,
    ),
    [
      a('Isoler la vanne tribord révélée~Isolate the revealed starboard valve', {
        leak: 0,
        ballast: 0.06,
        pump: 0.76,
      }),
      r(
        a('Isoler la vanne bâbord~Isolate the port valve', { ballast: 0.89 }),
        'La fuite tribord continue.~The starboard leak continues.',
      ),
    ],
  ),
  'tyson-guardian-eye-wogs': e(
    { hatch: 1, thrust: 0.55, charge: 0.8 },
    [
      a('Attacher à un lecteur du Livre~Attach to a reader of the Book', {
        probe: 0.75,
        assistance: 0.7,
      }),
      r(
        a('Choisir un équipier qui n’a pas lu~Choose a crew member who has not read it', {}),
        'L’Eye-wog ne s’attache pas.~The Eye-wog cannot attach.',
      ),
    ],
    a(
      'Observer le prélèvement continu d’aura~Observe ongoing aura drain',
      { charge: 0.35, crew: 0.7 },
      2,
    ),
    a(
      'Laisser la réserve tomber à zéro~Let the aura reserve run out',
      { charge: 0, assistance: 0, crew: 0.2, hatch: 0 },
      2.1,
    ),
  ),
  'luzurus-guardian-desire-trap': e(
    { hatch: 0, moored: 1, thrust: 0.45, obstruction: 0.9 },
    a('Lire le désir et préparer l’appât~Read the desire and prepare the lure', {
      probe: 0.65,
      charge: 1,
    }),
    [
      a(
        'Jouer l’acceptation du garde~Replay the guard’s acceptance',
        { crew: 0, obstruction: 0 },
        1.75,
      ),
      r(
        a('Jouer le refus du garde~Replay the guard’s refusal', {}),
        'Le garde tient encore son poste.~The guard stays at the post.',
      ),
    ],
    a(
      'Accéder à la commande et larguer~Reach the controls and cast off',
      { relief: 1, hatch: 1, moored: 0 },
      1.1,
    ),
  ),
  'salesale-guardian-smoke': e(
    { hatch: 0, suspended: 2.1, brake: 1, thrust: 0 },
    [
      a(
        'Ouvrir la ventilation vers le poste~Ventilate toward the station',
        { hatch: 1, probe: 1 },
        2.7,
      ),
      r(
        a('Inverser le ventilateur~Reverse the fan', { probe: 0 }),
        'Le débit détourne la fumée du poste.~The airflow carries the smoke away from the station.',
      ),
    ],
    a(
      'Attendre la propagation par les équipiers~Wait for spread through exposed crew',
      { pressure: 0.85, charge: 1 },
      2.4,
    ),
    a(
      'Faire suivre la consigne de Salé-salé~Have the crew follow Salé-salé’s order',
      { crew: 0, relief: 1, brake: 0.34 },
      1.5,
    ),
  ),
  'momoze-guardian-solicitation': e(
    { suspended: 3.1, brake: 1, thrust: 0 },
    a('Solliciter l’opérateur présent~Ask the operator on duty', { signal: 0.45 }),
    [
      a(
        'Recevoir une réponse affirmative~Receive an explicit yes',
        { charge: 0.7, signal: 1 },
        0.6,
      ),
      r(
        a('Laisser l’opérateur garder le silence~Let the operator remain silent', {}),
        'Sans oui, la goupille reste en place.~Without a yes, the pin stays in place.',
      ),
    ],
    a(
      'Faire retirer la goupille~Have the operator remove the pin',
      { crew: 1, brake: 0, charge: 0.1 },
      1.2,
    ),
  ),
  'marayam-guardian-isolation': e(
    { hatch: 0, moored: 1, thrust: 0.42 },
    a('Isoler la vraie chambre avec le porteur~Isolate the real room with the key bearer', {
      signal: 1,
      charge: 0.85,
    }),
    [
      a(
        'Sortir avec le porteur et sa clé~Exit with the key bearer and the key',
        { crew: 1, probe: 1 },
        1.5,
      ),
      r(
        a('Entrer depuis le couloir avec la relève~Enter from the corridor with relief', {
          relief: 0.65,
        }),
        'La relève arrive dans la copie vide.~Relief enters the empty copy.',
      ),
    ],
    a(
      'Utiliser l’unique clé au sas du canot~Use the single key at the lifeboat gate',
      { hatch: 1, moored: 0 },
      0.8,
    ),
  ),
}
