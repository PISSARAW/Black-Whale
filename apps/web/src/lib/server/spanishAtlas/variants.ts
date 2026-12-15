export const regionalQuestions = [
  ['ES', 'movil', '¿Puedo visitar la Ballena Negra con el móvil?'],
  ['MX', 'instalar', '¿Tengo que bajar una app para entrar desde mi celular?'],
  ['AR', 'buscar', '¿Cómo hacés para encontrar una pieza por su número?'],
  ['CO', 'mapa', '¿Cómo abro el plano del barco en el computador?'],
  ['CL', 'rendimiento', '¿Cómo hago para que el recorrido 3D me ande más fluido?'],
  ['PE', 'pisos', '¿Es lo mismo buscar por piso que por cubierta?'],
].map(([region, id, query]) => ({ region, id, query }))
export const alternateQuestions = (id: string) =>
  regionalQuestions.filter((q) => q.id === id).map((q) => q.query)
export const roomAliases: Record<string, string[]> = {
  'suite-1014': ['Cuarto 1014', 'Habitacion de Woble', 'Suite de Kurapika', 'Sala 1014'],
  'room-3101': ['Pieza 3101', 'Cuarto 3101'],
  banquet: ['Sala del banquete', 'Salón de banquetes'],
  'beyond-cell': ['Prisión de Beyond'],
  cabins: ['Cabinas de pasajeros'],
  observation: ['Cubierta de observación'],
  refectory: ['Comedor central'],
}
