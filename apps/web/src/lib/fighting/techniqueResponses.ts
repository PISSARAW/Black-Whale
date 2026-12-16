import { COUNTERPLAY_TEXT } from './counterplayText'

type Advice = readonly [string, string]
const responses = new Map<string, Advice>()
function register(ids: string, fr: string, en: string) {
  for (const id of ids.split(' ')) responses.set(id, [fr, en])
}
register('feitan:finisher', ...COUNTERPLAY_TEXT.heat)
register('melody:neutralSpecial', ...COUNTERPLAY_TEXT.music)
register('hanzo:neutralSpecial hanzo:finisher', ...COUNTERPLAY_TEXT['sleeping-body'])
register('hisoka:forwardSpecial', ...COUNTERPLAY_TEXT.tether)
register(
  'kurapika:downSpecial',
  'Gardez la pression pendant le soin si vous êtes à portée.',
  'Keep up pressure during healing if in range.',
)
register(
  'kurapika:neutralSpecial kurapika:backSpecial kurapika:finisher',
  'Sortez de la trajectoire de la chaîne avant le contact. Punissez un échec.',
  'Evade the chain before contact. Punish a miss.',
)
register(
  'hisoka:neutralSpecial hisoka:finisher hisoka:backSpecial',
  'Évitez la première attache. Utilisez Gyo pour repérer les liens cachés.',
  'Avoid the initial attachment. Use Gyo to spot concealed links.',
)
register(
  'hisoka:downSpecial',
  'Vérifiez les apparences avec Gyo avant de vous engager.',
  'Check appearances with Gyo before committing.',
)
register(
  'chrollo:neutralSpecial chrollo:backSpecial chrollo:downSpecial chrollo:finisher',
  'Surveillez la page active. Profitez du changement de page pour reprendre la pression.',
  'Watch the active page. Resume pressure during a page change.',
)
register(
  'chrollo:forwardSpecial',
  'Évitez le contact de la paume avec le livre.',
  'Keep your palm away from the book.',
)
register(
  'benjamin:forwardSpecial benjamin:backSpecial musse:neutralSpecial musse:downSpecial',
  'Évitez le marquage initial. Après le contact, limitez les informations révélées.',
  'Avoid the initial mark. After contact, limit the information you reveal.',
)
register(
  'benjamin:downSpecial benjamin:finisher',
  'Sortez du rectangle avant la capture et surveillez les cartes disponibles.',
  'Leave the rectangle before capture and watch available cards.',
)
register(
  'tserriednich:neutralSpecial tserriednich:finisher',
  'Pressez pendant la préparation du Zetsu. Variez votre rythme après la réouverture des yeux.',
  'Pressure during Zetsu preparation. Change timing once the eyes reopen.',
)
register(
  'feitan:neutralSpecial',
  'Éloignez-vous pendant la préparation et surveillez le rayon de chaleur.',
  'Retreat during preparation and watch the heat radius.',
)
register(
  'biscuit:neutralSpecial',
  'Reprenez de la distance avant le premier direct après transformation.',
  'Create space before the first straight punch after transformation.',
)
register(
  'phinks:neutralSpecial phinks:finisher',
  'Pressez pendant la rotation ou reculez avant la libération.',
  'Pressure during the wind-up or retreat before release.',
)
register(
  'machi:neutralSpecial',
  'Pressez pendant la suture si la distance le permet.',
  'Pressure during stitching if within range.',
)
register(
  'machi:forwardSpecial machi:downSpecial machi:backSpecial machi:finisher',
  'Évitez la pose du fil. Surveillez la tension avant de reculer.',
  'Avoid thread placement. Check tension before retreating.',
)
register(
  'illumi:neutralSpecial illumi:downSpecial illumi:forwardSpecial',
  'Restez hors de portée de la pose initiale avant tout ordre.',
  'Stay clear of the initial implant before orders become possible.',
)
register(
  'illumi:backSpecial bonolenov:downSpecial',
  'Suivez le déplacement pendant le changement d’apparence.',
  'Track movement through the change in appearance.',
)
register(
  'kalluto:neutralSpecial kalluto:forwardSpecial kalluto:downSpecial kalluto:backSpecial kalluto:finisher',
  'Évitez le papier au sol et changez de trajectoire avant la convergence.',
  'Avoid paper on the ground and change direction before convergence.',
)
register(
  'bonolenov:neutralSpecial bonolenov:backSpecial bonolenov:finisher',
  'Pressez pendant la danse et sortez de la zone avant la fin du morceau.',
  'Pressure during the dance and leave the area before the piece ends.',
)
register(
  'shizuku:neutralSpecial shizuku:downSpecial shizuku:backSpecial',
  'Écartez-vous des objets pouvant être aspirés puis rejetés.',
  'Stay clear of objects that can be vacuumed up and released.',
)
register(
  'shizuku:finisher',
  'Évitez les blessures qui rendent possible l’aspiration du sang.',
  'Avoid wounds that enable blood suction.',
)
register(
  'hinrigh:neutralSpecial hinrigh:downSpecial',
  'Surveillez la trajectoire du pigeon et évitez le contact avec les menottes.',
  'Track the pigeon and avoid contact with the cuffs.',
)
register(
  'mizaistom:neutralSpecial',
  'Respectez la consigne annoncée après le carton jaune.',
  'Follow the announced instruction after the yellow card.',
)
register(
  'leorio:neutralSpecial',
  'Déplacez-vous dès le départ du coup à distance.',
  'Move as the remote strike starts.',
)
register(
  'rihan:neutralSpecial rihan:forwardSpecial rihan:downSpecial rihan:backSpecial rihan:finisher',
  'Limitez les manifestations visibles et pressez pendant l’analyse.',
  'Limit visible manifestations and pressure during analysis.',
)
register(
  'zakuro:neutralSpecial zakuro:forwardSpecial zakuro:downSpecial zakuro:backSpecial',
  'Contournez les gouttes visibles et surveillez le trajet du rappel.',
  'Avoid visible droplets and watch the return path.',
)
register(
  'basho:neutralSpecial',
  'Réduisez la distance pendant l’écriture du poème.',
  'Close the gap while the poem is being written.',
)
register(
  'halkenburg:neutralSpecial halkenburg:forwardSpecial halkenburg:downSpecial halkenburg:backSpecial halkenburg:finisher',
  'Surveillez le rassemblement et quittez la ligne de tir avant le départ.',
  'Watch the gathering and move off the line before release.',
)
register(
  'lynch:neutralSpecial',
  'Évitez le coup qui accompagne la question.',
  'Evade the strike accompanying the question.',
)
register(
  'luini:neutralSpecial voconte:neutralSpecial',
  'Surveillez les sorties et ne restez pas devant un seuil.',
  'Watch the exits and avoid standing in a doorway.',
)
register(
  'bill:neutralSpecial',
  'Éloignez le duel de la cible de soutien pendant la préparation.',
  'Draw the duel away from the support target during preparation.',
)
register(
  'furykov:neutralSpecial',
  'Privilégiez les coups physiques pour ne pas signaler de ciblage caché.',
  'Prefer physical strikes to avoid revealing hidden targeting.',
)
register(
  'cluck:neutralSpecial',
  'Gardez la pression au sol pendant l’envoi du pigeon.',
  'Maintain ground pressure while the pigeon is dispatched.',
)
register(
  'longhi:neutralSpecial',
  'Lisez les clauses avant d’accepter. Vous pouvez refuser le pacte.',
  'Read the terms before accepting. You can decline the pact.',
)
register(
  'padaille:backSpecial',
  'Gardez vos distances à la reprise de la main droite.',
  'Keep your distance as the right hand returns.',
)
register(
  'sayird:neutralSpecial',
  'Repérez le petit animal et déplacez-vous hors de son champ de vision.',
  'Locate the small animal and move out of its field of view.',
)
register(
  'terebellum:neutralSpecial terebellum:forwardSpecial terebellum:downSpecial terebellum:backSpecial terebellum:finisher',
  'Surveillez les contacts des deux mains et éloignez-vous du réceptacle.',
  'Watch both hands and stay away from the transfer target.',
)
register(
  'yokotani:neutralSpecial',
  'Évitez de remplir les conditions de juridiction. Les gardes sont invulnérables.',
  'Avoid meeting jurisdiction conditions. The guards are invulnerable.',
)
export function techniqueResponse(id: string) {
  return responses.get(id)
}
