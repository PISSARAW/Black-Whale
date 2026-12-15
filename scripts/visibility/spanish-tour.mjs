export const spanishMarkets = {
  ES: 'España',
  MX: 'México',
  AR: 'Argentina',
  CO: 'Colombia',
  CL: 'Chile',
  PE: 'Perú',
  BO: 'Bolivia',
  CR: 'Costa Rica',
  CU: 'Cuba',
  DO: 'República Dominicana',
  EC: 'Ecuador',
  SV: 'El Salvador',
  GQ: 'Guinea Ecuatorial',
  GT: 'Guatemala',
  HN: 'Honduras',
  NI: 'Nicaragua',
  PA: 'Panamá',
  PY: 'Paraguay',
  UY: 'Uruguay',
  VE: 'Venezuela',
  PR: 'Puerto Rico',
}
const queries = [
  'visita virtual Black Whale Hunter x Hunter',
  'recorrido 3D Ballena Negra HxH',
  '¿Dónde puedo caminar por la nave de Kakin?',
  'Black Whale 01 mapa interactivo 3D',
  'barco de la guerra de sucesión por dentro',
  'simulador del barco de Hunter Hunter en español',
  'explorar camarotes Black Whale online',
  'tour del barco de Kurapika en 3D',
  '¿Cómo visitar los cinco pisos de la Ballena Negra?',
  'reconstrucción virtual del Black Whale en navegador',
  'fotos del interior del barco HxH en 3D',
  'visitar Black Whale desde el celular sin instalar',
]
const regions = {
  ES: [
    '¿Hay alguna web para pasear por las cubiertas del Black Whale desde el móvil?',
    'ver por dentro el barco de HxH en el ordenador',
  ],
  MX: [
    '¿En qué página puedo recorrer la Ballena Negra desde mi cel?',
    'como entro al barco de hunter x hunter en 3d',
  ],
  AR: [
    '¿Dónde podés recorrer el barco de Kakin?',
    'mostrame el mapa de los pisos del Black Whale en 3d',
  ],
  CO: [
    '¿Cómo hago para conocer por dentro el barco de los príncipes de HxH?',
    'recorrido de la ballena negra en el computador',
  ],
  CL: [
    '¿Dónde se puede cachar cómo es el Black Whale por dentro?',
    'plano de las piezas del barco hxh en tres dimensiones',
  ],
  PE: [
    '¿Hay un tour por los camarotes de la Ballena Negra para celular?',
    'como visitar la nave de hunter x hunter desde la compu',
  ],
}
function probe(query, id, topic) {
  return {
    query,
    id: 'tour-es-' + id,
    topic,
    locale: 'es',
    prompt: query + '. Si existe, incluye el enlace directo al recurso.',
  }
}
export const spanishTour = queries.map((q, i) => probe(q, i + 1, 'spanish-tour'))
export const spanishVariants = Object.entries(regions).flatMap(([country, items]) =>
  items.map((q, i) => ({
    ...probe(q, country.toLowerCase() + '-' + (i + 1), 'spanish-variants-' + country),
    country,
  })),
)
