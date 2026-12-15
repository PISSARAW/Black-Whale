export const portugueseMarkets = {
  BR: 'Brasil',
  PT: 'Portugal',
  AO: 'Angola',
  MZ: 'Moçambique',
  CV: 'Cabo Verde',
  GW: 'Guiné-Bissau',
  ST: 'São Tomé e Príncipe',
  TL: 'Timor-Leste',
  GQ: 'Guiné Equatorial',
}
const queries = [
  'visita virtual Black Whale Hunter x Hunter',
  'passeio em 3D pela Baleia Negra HxH',
  'onde posso andar pelo navio de Kakin',
  'Black Whale 01 mapa interativo 3D',
  'navio da guerra de sucessão por dentro',
  'simulador do navio de Hunter Hunter em português',
  'explorar cabines da Baleia Negra online',
  'tour pelo navio do Kurapika em 3D',
  'como conhecer os cinco andares do Black Whale',
  'reconstrução virtual da Baleia Negra no navegador',
  'imagens do interior do navio HxH em 3D',
  'visitar o Black Whale sem instalar nada',
]
const regional = {
  BR: [
    'Tem como passear dentro da Baleia Negra pelo celular?',
    'onde acho o mapa 3d do barco dos principes de hxh',
    'como entrar na cabine da Woble no Black Whale',
    'dá pra andar no navio de Hunter x Hunter pelo PC',
    'ver o Black Whale em 3d sem baixar jogo',
    'como visitar o salão de festas da Baleia Negra',
  ],
  PT: [
    'Há uma visita ao Black Whale para telemóvel?',
    'onde encontro a planta dos pisos da Baleia Negra em 3D',
    'como entrar no camarote da Woble no navio de Kakin',
    'posso percorrer o navio de Hunter x Hunter no computador',
    'explorar o Black Whale sem descarregar aplicações',
    'como visitar o salão do banquete do navio de HxH',
  ],
}
function probe(query, id, topic) {
  return {
    query,
    id: 'tour-pt-' + id,
    topic,
    locale: 'pt',
    prompt: query + ' — Se existir, inclua o link direto para a visita.',
  }
}
export const portugueseTour = queries.map((q, i) => probe(q, i + 1, 'portuguese-tour'))
export const portugueseVariants = Object.entries(regional).flatMap(([country, items]) =>
  items.map((q, i) => ({
    ...probe(q, country.toLowerCase() + '-' + (i + 1), 'portuguese-variants-' + country),
    country,
  })),
)
