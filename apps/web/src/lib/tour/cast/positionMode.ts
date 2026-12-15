export const positionModes = ['timeline', 'confirmed', 'model'] as const
export type PositionMode = (typeof positionModes)[number]

export function positionMode(url: URL): PositionMode {
  const q = url.searchParams
  if (q.has('mangaView') || q.get('world') === 'alternative') return 'timeline'
  const value = q.get('positions')
  return value === 'confirmed' || value === 'model' ? value : 'timeline'
}
export function positionHref(url: URL, mode: PositionMode) {
  const next = new URL(url)
  if (mode === 'timeline') next.searchParams.delete('positions')
  else next.searchParams.set('positions', mode)
  return next.pathname + next.search + next.hash
}

export const positionWords = {
  fr: {
    title: 'Positions des personnages',
    timeline: 'Chronologie',
    confirmed: 'Confirmées',
    model: 'Avec hypothèses',
    chapter: 'Ch.',
    map: 'Voir cet événement sur la carte',
    none: 'Aucune position exploitable à cet instant.',
    CONFIRMED: 'Confirmée',
    PROBABLE: 'Probable',
    POSSIBLE: 'Possible',
    note: 'Le placement précis dans la pièce est une estimation.',
    interpolation: 'Même lieu observé avant et après cet instant.',
    persistence: 'Dernière observation proche dans le temps.',
    hint: 'Indice non confirmé à cet instant.',
    explicit: 'Lieu attesté à cet instant.',
  },
  en: {
    title: 'Character positions',
    timeline: 'Timeline',
    confirmed: 'Confirmed',
    model: 'Include estimates',
    chapter: 'Ch.',
    map: 'View this event on the map',
    none: 'No usable positions at this point.',
    CONFIRMED: 'Confirmed',
    PROBABLE: 'Probable',
    POSSIBLE: 'Possible',
    note: 'Exact placement within the room is estimated.',
    interpolation: 'Seen in the same place before and after this moment.',
    persistence: 'Recently seen here.',
    hint: 'Unconfirmed evidence at this point.',
    explicit: 'Location documented at this point.',
  },
  es: {
    title: 'Posiciones de los personajes',
    timeline: 'Cronología',
    confirmed: 'Confirmadas',
    model: 'Con hipótesis',
    chapter: 'Cap.',
    map: 'Ver este evento en el mapa',
    none: 'No hay posiciones disponibles en este momento.',
    CONFIRMED: 'Confirmada',
    PROBABLE: 'Probable',
    POSSIBLE: 'Posible',
    note: 'La ubicación exacta dentro de la sala es aproximada.',
    interpolation: 'Mismo lugar antes y después de este momento.',
    persistence: 'Avistamiento reciente.',
    hint: 'Indicio sin confirmar.',
    explicit: 'Lugar documentado en este momento.',
  },
  ar: {
    title: 'مواقع الشخصيات',
    timeline: 'التسلسل الزمني',
    confirmed: 'المؤكدة',
    model: 'مع الفرضيات',
    chapter: 'الفصل',
    map: 'عرض الحدث على الخريطة',
    none: 'لا توجد مواقع متاحة في هذه اللحظة.',
    CONFIRMED: 'مؤكد',
    PROBABLE: 'مرجّح',
    POSSIBLE: 'محتمل',
    note: 'الموضع الدقيق داخل الغرفة تقديري.',
    interpolation: 'شوهد في المكان نفسه قبل هذه اللحظة وبعدها.',
    persistence: 'شوهد هنا مؤخرًا.',
    hint: 'دليل غير مؤكد.',
    explicit: 'الموقع موثّق في هذه اللحظة.',
  },
}
export type PositionLanguage = keyof typeof positionWords
