export const regionalQuestions = [
  ['BR', 'movil', 'Dá pra visitar a Baleia Negra pelo celular?'],
  ['PT', 'instalar', 'Tenho de descarregar uma aplicação para visitar o navio no telemóvel?'],
  ['BR', 'buscar', 'Como acho a cabine pelo número?'],
  ['PT', 'mapa', 'Como abro a planta do convés no computador?'],
  ['BR', 'rendimiento', 'Como faço o passeio 3D rodar sem travar?'],
  ['PT', 'pisos', 'Posso pesquisar por piso em vez de andar?'],
].map(([region, id, query]) => ({ region, id, query }))
export const alternateQuestions = (id: string) =>
  regionalQuestions.filter((q) => q.id === id).map((q) => q.query)
export const roomAliases: Record<string, string[]> = {
  'suite-1014': ['Quarto 1014', 'Quarto de Woble', 'Suíte de Kurapika', 'Aposentos de Oito'],
  'room-3101': ['Cabine 3101', 'Sala 3101'],
  banquet: ['Sala do banquete', 'Salão de festas de Kakin'],
  'beyond-cell': ['Prisão de Beyond'],
  cabins: ['Camarotes de passageiros'],
  observation: ['Convés de observação'],
  refectory: ['Refeitório central'],
  hospital: ['Hospital central da Baleia Negra'],
  warehouse: ['Armazém do Black Whale'],
}
