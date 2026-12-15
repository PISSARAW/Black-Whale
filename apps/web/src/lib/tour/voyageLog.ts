export interface Stop {
  id: string
  title: string
  chapter: number
}

export interface VoyageLog {
  stops: Stop[]
  index: number
  time: string | null
  catalogueOnly: boolean
}

export function voyageHref(url: URL, id: string) {
  const target = new URL(url)
  target.searchParams.set('eventId', id)
  target.searchParams.delete('sequence')
  return target.pathname + target.search + target.hash
}

export function canBrowseVoyage(url: URL) {
  const query = url.searchParams
  return !query.has('mangaView') && query.get('world') !== 'alternative' && !query.has('route')
}

export const logWords = {
  fr: [
    'Journal de bord',
    'Événement',
    'Précédent',
    'Suivant',
    'Lire',
    'Pause',
    'Personnages',
    'Traces',
    'Décors modifiés',
    'Catalogue seul · personnages indisponibles',
    'Revenir au début',
  ],
  en: [
    'Ship’s log',
    'Event',
    'Previous',
    'Next',
    'Play',
    'Pause',
    'Characters',
    'Traces',
    'Changed locations',
    'Catalogue only · cast unavailable',
    'Start over',
  ],
  es: [
    'Diario de a bordo',
    'Evento',
    'Anterior',
    'Siguiente',
    'Reproducir',
    'Pausa',
    'Personajes',
    'Rastros',
    'Lugares modificados',
    'Solo catálogo · personajes no disponibles',
    'Volver al inicio',
  ],
  pt: [
    'Diário de bordo',
    'Evento',
    'Anterior',
    'Seguinte',
    'Reproduzir',
    'Pausar',
    'Personagens',
    'Vestígios',
    'Locais alterados',
    'Somente catálogo · personagens indisponíveis',
    'Voltar ao início',
  ],
  ar: [
    'سجل السفينة',
    'الحدث',
    'السابق',
    'التالي',
    'تشغيل',
    'إيقاف مؤقت',
    'الشخصيات',
    'الآثار',
    'المواقع المتغيرة',
    'الفهرس فقط · الشخصيات غير متاحة',
    'العودة إلى البداية',
  ],
}
