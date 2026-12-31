export function createEvidence({ add, fmt, label, delta }, index, { testOrigin }) {
  function showInterval(d, r) {
    const v = r.interval,
      b = add(d, 'div', '')
    b.className = 'audit'
    add(
      b,
      'strong',
      r.reading
        ? 'Passe des 32 · Livres, pages ciblées'
        : 'Passe des 32 · traduction anglaise non officielle',
    )
    add(b, 'p', v.text)
    if (v.cue && r.id !== '404.2')
      add(
        b,
        'p',
        'Calcul relatif à 2–3 mots par seconde pour les répliques, hors pauses et ellipses.',
      )
    const range = (z) => z.map(fmt).join(' – ')
    if (v.door) {
      add(
        b,
        'p',
        'J11 · Demande à la porte de la 1001 · ' +
          range(v.door) +
          '. Présentation de la lettre · ' +
          range(v.handover) +
          '.',
      )
      add(
        b,
        'p',
        v.detail +
          ' En simulation, chercher Butch pour la demande au seuil et Benjamin pour l’autorisation et la remise.',
      )
    }
    if (v.variant)
      add(
        b,
        'p',
        'Marche avec consigne développée · ' +
          v.variant.join('–') +
          ' s au lieu de ' +
          r.reading.total +
          '.',
      )
    if (v.sequence)
      add(
        b,
        'p',
        'Début possible au J10 · ' +
          range(v.sequence) +
          ' si les scènes se suivent sans chevauchement entre l’intervention judiciaire et le rapport de Tenftory. Le temps en 1007 est inconnu. Cette variante ne vaut pas pour une réunion au J9.',
      )
    if (v.bells)
      add(
        b,
        'p',
        'Surprise si la relève est à midi · ' +
          range(v.bells[0]) +
          '. Si elle est à 13 h · ' +
          range(v.bells[1]) +
          '.',
      )
    if (v.walk)
      add(
        b,
        'p',
        'Avec le départ du dialogue au bureau fixé pour exemple à ' +
          fmt(index.get('405.3').audit.example) +
          ', première remarque dans le passage entre ' +
          range(v.walk) +
          '. Le début du dialogue reste incertain.',
      )
  }

  function showWitness(d, r) {
    const v = r.witness,
      b = add(d, 'div', '')
    b.className = 'audit'
    add(
      b,
      'strong',
      r.reading
        ? 'Passe des 34 · relevé du tome ' + r.passage.pages
        : 'Passe des 34 · chapitre hors des tomes disponibles',
    )
    add(b, 'p', v.text)
    const cue = r.interval?.cue ?? v.cue
    if (cue) {
      const test = add(b, 'button', 'Tester ce repère · ' + cue.title)
      test.type = 'button'
      test.onclick = () => testOrigin('cue-' + r.id)
    }
    if (v.strike) {
      add(
        b,
        'p',
        'Si Wang peut ignorer la mort pendant dix minutes, le début de scène redevient compatible avec ' +
          label({ lo: r.model.lo - 600, hi: r.model.hi }) +
          ' (plus d’une heure).',
      )
      const watch = index.get('392.2').audit.example,
        proposal = index.get('393.2').audit.example
      add(b, 'p', 'Frappe compatible · ' + v.strike.map(fmt).join(' – ') + '.')
      add(
        b,
        'p',
        'Exemple simulé · surveillance ' +
          fmt(watch) +
          ' → ouverture de Luini ' +
          fmt(watch + 70) +
          ' → proposition ' +
          fmt(proposal) +
          ' → frappe ' +
          fmt(proposal + 38) +
          '. Les 70 secondes avant l’ouverture sont une estimation parmi les 49 à 91 secondes possibles.',
      )
      add(
        b,
        'p',
        'Sans hypothèse de transmission rapide, avec bilan au seuil · ' +
          label({ lo: v.previous[0], hi: v.previous[1] }),
      )
    }
  }

  function showFollow(d, r) {
    const v = r.follow,
      b = add(d, 'div', '')
    b.className = 'audit'
    add(
      b,
      'strong',
      r.reading
        ? 'Passe des 39 · Livres · tome ' + r.passage.pages
        : 'Passe des 39 · recoupement indirect',
    )
    add(b, 'p', v.text)
    if (v.extra) add(b, 'p', v.extra)
    if (v.exampleJoin)
      add(b, 'p', 'Dans cet exemple, Hinrigh rejoint Wang à ' + fmt(v.exampleJoin) + '.')
    for (const [name, span] of [
      ['Retour avec l’avance', v.cash],
      ['Jonction avec Hinrigh', v.join],
      ['Coup de Bille', v.strike],
    ])
      if (span) add(b, 'p', name + ' · ' + span.map(fmt).join(' – '))
    if (r.model)
      add(b, 'p', 'Avant la passe des 39 · ' + label({ lo: v.previous[0], hi: v.previous[1] }))
  }

  function showConnection(d, r) {
    const v = r.connection,
      b = add(d, 'div', '')
    b.className = 'audit'
    add(
      b,
      'strong',
      r.reading
        ? 'Passe des 42 · Livres · tome ' + r.passage.pages
        : 'Passe des 42 · chapitre hors des tomes disponibles',
    )
    add(b, 'p', v.text)
    if (v.projection) add(b, 'p', 'Repère disponible dans le calculateur · ' + v.projection.title)
    if (r.model)
      add(b, 'p', 'Avant la passe des 42 · ' + label({ lo: v.previous[0], hi: v.previous[1] }))
  }

  function showLinkup(d, r) {
    const v = r.linkup,
      b = add(d, 'div', '')
    b.className = 'audit'
    add(
      b,
      'strong',
      r.reading
        ? 'Passe des 48 · Livres · tome ' + r.passage.pages
        : 'Passe des 48 · recoupement indirect hors des tomes disponibles',
    )
    add(b, 'p', v.text)
    if (v.segment)
      add(
        b,
        'p',
        'Attente devant la cloison uniquement · ' +
          fmt(v.segment[0]) +
          ' – ' +
          fmt(v.segment[1]) +
          ' si le raccord avec 398.0 est continu et si le dernier contrôle commence à 11 h 45.',
      )
    if (r.model)
      add(b, 'p', 'Avant la passe des 48 · ' + label({ lo: v.previous[0], hi: v.previous[1] }))
  }

  function showPassage(d, r) {
    const v = r.passage,
      b = add(d, 'div', '')
    b.className = 'audit'
    add(b, 'strong', v.pages ? 'Livres · tome ' + v.pages : 'Recoupement hors des tomes 35 à 38')
    add(b, 'p', v.text)
    if (v.cue)
      add(
        b,
        'div',
        v.cue[0] + ' · depuis le début de l’extrait · ' + delta(v.cue[1]) + ' à ' + delta(v.cue[2]),
      )
    if (v.other) add(b, 'div', v.other[0] + ' · ' + fmt(v.other[1]) + ' – ' + fmt(v.other[2]))
    if (v.source) add(b, 'a', 'Hunterpedia · chapitre 386').href = v.source
    if (v.timeline) {
      const link = add(b, 'a', 'Hunterpedia · ordre proposé pour le J12')
      link.href = 'https://hunterxhunter.fandom.com/wiki/Timeline'
    }
    if (r.model)
      add(b, 'p', 'Avant la passe des 59 · ' + label({ lo: v.previous[0], hi: v.previous[1] }))
  }

  return function evidence(d, r) {
    if (r.interval) showInterval(d, r)
    if (r.witness) showWitness(d, r)
    if (r.follow) showFollow(d, r)
    if (r.connection) showConnection(d, r)
    if (r.linkup) showLinkup(d, r)
    if (r.passage) showPassage(d, r)
  }
}
