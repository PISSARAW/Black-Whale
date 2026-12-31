;(() => {
  const root = document.getElementById('greed-atlas')
  const select = root.querySelector('#gi-location')
  const markers = root.querySelector('#gi-markers')
  const callouts = root.querySelector('#gi-callouts')
  const certainty = root.querySelector('#gi-certainty')
  const detail = root.querySelector('#gi-detail')
  const source = root.querySelector('#gi-source')
  const model = root.querySelector('#gi-model')
  const modelForPlace = {
    Antokiba: 'antokiba',
    'Arbre de Shiso': 'shiso',
    Rubicuta: 'rubicuta',
    Masadora: 'masadora',
    'Lac de l’itinéraire': 'lac-de-masadora',
    'Port de sortie': 'port-de-sortie',
    'Forêt, relief et zone rocheuse': 'zone-rocheuse',
    Dorias: 'dorias',
    Soufrabi: 'soufrabi',
    'Plage de Soufrabi': 'plage-biscuit-bara',
    'Hameau sur pilotis de Killua et Sub': 'hameau-killua-sub',
    'Rive du rendez-vous avec Tsezguerra': 'rive-tsezguerra',
    'Canyon près de Soufrabi': 'canyon-soufrabi',
    'Forêt des loups vers le port': 'foret-loups',
    'Galeries de la zone rocheuse': 'galerie-entrainement',
    'Parvis de Masadora': 'parvis-masadora',
    'Lisière de Masadora': 'lisiere-masadora',
    'Berge avant Masadora': 'berge-masadora',
    'Tourelles et chemin de Dorias': 'tourelles-dorias',
    'Ville du bilan de collecte': 'ville-bilan-collecte',
    'Restaurant du recrutement': 'salon-goreinu',
    Bunzen: 'bunzen',
    Aiai: 'aiai',
    Limeiro: 'limeiro',
  }
  const manga134 = 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-134/chapter/10315'
  const manga = (n) =>
    `https://www.viz.com/shonenjump/hunter-x-hunter-chapter-${n}/chapter/${10181 + n}`
  const states = {
    known: 'Position lue sur la carte',
    estimate: 'Position approximative',
    unknown: 'Identité incertaine',
    relative: 'Rattachement local',
    unplaced: 'Position indéterminée',
  }
  const places = [
    {
      name: 'Antokiba',
      point: [498, 822],
      tag: [522, 817],
      status: 'known',
      details:
        'Le nom et le symbole figurent sur la carte générale. La ville est au nord immédiat de Shiso.',
      ref: 'Ch. 134, p. 106',
      url: manga134,
    },
    {
      name: 'Arbre de Shiso',
      point: [500, 839],
      tag: [523, 846],
      status: 'known',
      details:
        'Point de départ, au pied de la zone de relief. Le losange figure sur la carte générale et sur le détail de Rubicuta. Le plan de Ging avec Gon bébé montre le bâtiment depuis un promontoire rocheux, probablement dans les environs (2011, ép. 76, 00:08). Goreinu a aussi un poste en hauteur avec vue sur la tour (ch. 174).',
      ref: 'Ch. 134, p. 106 et 110',
      url: manga134,
    },
    {
      name: 'Rubicuta',
      point: [490, 860],
      tag: [476, 878],
      side: 'left',
      status: 'known',
      details:
        'La ville est nommée sur le cadrage de Shalnark, au sud-sud-ouest de l’arbre. Le report sur le grand contour est approximatif. La Brigade se retrouve dans un quartier pavé. L’OVA montre un grand bâtiment illuminé près de la balustrade.',
      ref: 'Ch. 134, p. 110 et OVA 76, 15:36',
      url: manga134,
    },
    {
      name: 'Masadora',
      point: [489, 676],
      tag: [472, 647],
      side: 'left',
      status: 'estimate',
      details:
        'Le marchand donne environ 80 km plein nord après le relief, puis un contournement du lac par le nord-ouest. Le point rouge de l’épisode 62 confirme que Masadora est à l’ouest du petit lac. Le report reste approximatif.',
      ref: 'Ch. 134, p. 107 et 117',
      url: manga134,
    },
    {
      name: 'Lac de l’itinéraire',
      point: [530, 681],
      tag: [549, 686],
      short: 'Lac sans nom',
      status: 'estimate',
      details:
        'Le petit plan d’eau figure sur la p. 117. Son report sur le grand contour dépend du raccord entre les deux cadrages.',
      ref: 'Ch. 134, p. 107 et 117',
      url: manga134,
    },
    {
      name: 'Port de sortie',
      area: [424, 752],
      tag: [411, 780],
      short: 'Port ?',
      status: 'estimate',
      details:
        'Le manga indique environ 50 km vers l’ouest. La version 2011 entoure un point sur la rive intérieure de la baie occidentale. La zone hachurée reporte ce secteur sur le contour du manga. Le manga montre un passage boisé entre Masadora et le quai.',
      ref: '2011, ép. 65 vers 06:24',
      url: 'https://www.ntv.co.jp/hunterhunter/story/065.html',
    },
    {
      name: 'Forêt, relief et zone rocheuse',
      area: [515, 789],
      status: 'estimate',
      details:
        'Le groupe franchit le relief, rencontre les villageois malades puis les monstres du canyon. Le tracé pointillé exprime la succession. Les haltes et les galeries percées ne sont pas fixées.',
      ref: 'Ch. 134–136, route vers Masadora',
      url: manga(135),
    },
    {
      name: 'Dorias',
      area: [508, 908],
      status: 'estimate',
      details:
        'Biscuit emmène Gon et Killua au sud à partir du point de départ. La flèche indique la direction du trajet. À Dorias, une silhouette à tourelles domine le chemin boisé. Le casino et les tourelles restent sans position sur le contour.',
      ref: 'Ch. 150–151, trajet puis casino',
      url: manga(150),
    },
    {
      name: 'Deux repères entre Antokiba et le lac',
      point: [510, 740],
      extra: [515, 775],
      status: 'unknown',
      details:
        'Deux petits lieux sont dessinés entre le lac et le relief. Le dialogue annonce aussi deux haltes, mais leur correspondance reste ouverte.',
      ref: 'Ch. 134, p. 107 et 117',
      url: manga134,
    },
    {
      name: 'Repère oriental anonyme',
      point: [700, 776],
      tag: [714, 758],
      short: '?',
      status: 'unknown',
      details:
        'Un petit symbole figure à l’est sur le détail. Son nom et sa fonction demandent une lecture plus nette.',
      ref: 'Ch. 134, p. 117',
      url: manga134,
    },
    {
      name: 'Soufrabi',
      status: 'unplaced',
      details:
        'La ville est sur le littoral, avec le phare et la grotte du dieu de la mer. Killua situe le canyon de préparation à proximité. Le secteur de côte reste indéterminé.',
      ref: 'Ch. 155–156, 169, 174 et 177',
      url: manga(155),
    },
    {
      name: 'Plage de Soufrabi',
      status: 'relative',
      details:
        'Biscuit emmène Bara à Soufrabi. En 2011, un même plan montre la plage, la courbe du rivage et la ville. La plage est visible à l’échelle de Soufrabi.',
      ref: 'Ch. 177, p. 28–29 et 2011, ép. 73',
      url: manga(177),
    },
    {
      name: 'Hameau sur pilotis de Killua et Sub',
      status: 'unplaced',
      details:
        'Des huttes à toits coniques, montées sur pilotis, bordent le terrain du duel. Le hameau apparaît dans le manga et les deux animés. Son nom reste inconnu.',
      ref: 'Ch. 178, p. 39 · OVA 89, 13:04 · 2011, ép. 73, 17:13',
      url: manga(178),
    },
    {
      name: 'Rive du rendez-vous avec Tsezguerra',
      status: 'relative',
      details:
        'Le manga montre la négociation au bord de l’eau, puis cadre le phare au-delà de la lisière. La rive se rattache à Soufrabi par cette ligne de vue.',
      ref: 'Ch. 160, p. 130–131 et OVA 83, 17:19',
      url: manga(160),
    },
    {
      name: 'Canyon près de Soufrabi',
      status: 'relative',
      details:
        'Killua situe son groupe près de Soufrabi. Les Bombers les rejoignent dans le canyon. La distance, la direction et le lien avec le canyon de Binolt restent ouverts.',
      ref: 'Ch. 174, p. 174 et ch. 175',
      url: manga(174),
    },
    {
      name: 'Forêt des loups vers le port',
      status: 'relative',
      details:
        'Le trio traverse ce bois après avoir demandé son chemin à Masadora. Le bois appartient à l’itinéraire du port, à une distance inconnue des deux lieux.',
      ref: 'Ch. 146, p. 108–112',
      url: manga(146),
    },
    {
      name: 'Galeries de la zone rocheuse',
      status: 'relative',
      details:
        'Le manga cadre des passages dans deux masses distinctes. Les 5 km annoncés décrivent l’avancée de la journée. Les emplacements précis des galeries restent ouverts.',
      ref: 'Ch. 141, p. 23 · OVA 79, 08:53 · 2011, ép. 64, 07:04',
      url: manga(141),
    },
    {
      name: 'Parvis de Masadora',
      status: 'relative',
      details:
        'La place à damier mène à la boutique de sorts. Elle est bordée de pavillons ronds, de tours et de figures suspendues.',
      ref: 'Ch. 151, p. 194–197',
      url: manga(151),
    },
    {
      name: 'Lisière de Masadora',
      status: 'relative',
      details:
        'Depuis la clairière d’entraînement, le manga montre les tours de Masadora derrière la forêt. Le chapitre situe le décor aux abords de la ville.',
      ref: 'Ch. 147, p. 129',
      url: manga(147),
    },
    {
      name: 'Berge avant Masadora',
      status: 'relative',
      details:
        'La série 2011 montre cette berge peu avant les tours de Masadora. Son identité avec le lac de la carte reste à établir.',
      ref: '2011, ép. 63, 18:52–18:58',
      url: 'https://www.ntv.co.jp/hunterhunter/story/063.html',
    },
    {
      name: 'Tourelles et chemin de Dorias',
      status: 'relative',
      details:
        'Le manga cadre les tourelles derrière le chemin boisé. En OVA, la façade à tourelles précède le plan des machines à sous. La fonction de l’édifice reste ouverte.',
      ref: 'Ch. 151, p. 191 et OVA 81, 18:47–18:53',
      url: manga(151),
    },
    {
      name: 'Ville du bilan de collecte',
      status: 'unplaced',
      details:
        'Une vue urbaine introduit la discussion sur la suite de la collecte, dans le manga et l’OVA. Le nom de la ville reste ouvert.',
      ref: 'Ch. 152, p. 9 et OVA 82, 03:19–03:28',
      url: manga(152),
    },
    {
      name: 'Restaurant du recrutement',
      status: 'unplaced',
      details:
        'Le manga et l’OVA ouvrent sur un front d’eau nocturne avec une tour à horloge, puis montrent le groupe autour d’une table. Le nom de la ville reste ouvert.',
      ref: 'Ch. 158, p. 97 et OVA 83, 07:53–08:05',
      url: manga(158),
    },
    {
      name: 'Bunzen',
      status: 'unplaced',
      details:
        'Abengane arrive sur le chemin entre deux piliers avant de gagner la forêt. L’entrée et le lieu du rituel sont liés à Bunzen. La position de la ville reste ouverte.',
      ref: 'Ch. 147',
      url: manga(147),
    },
    {
      name: 'Aiai',
      status: 'unplaced',
      details:
        'La visite vient après la rencontre d’Hisoka au bord de l’eau. Le chemin sous le ballon en cœur et la lisière où passe Tsezguerra décrivent les abords de la ville. Sa position sur l’île reste ouverte.',
      ref: 'Ch. 158–159',
      url: manga(159),
    },
    {
      name: 'Limeiro',
      status: 'unplaced',
      details:
        'Le château domine la ville. Killua atteint ses abords par un sort de déplacement. Après le banquet, le choix des trois cartes se fait dans une pièce distincte à l’intérieur.',
      ref: 'Ch. 183–184',
      url: manga(183),
    },
    {
      name: 'Autres sites et lieux de cartes',
      status: 'unplaced',
      details:
        'Le relevé inclut le manoir de la Fille à la poudre d’or, les sites naturels et les locaux décrits par les cartes de service, dont le studio photo, le vidéoclub, le club et le restaurant virtuel.',
      ref: 'Catalogue Nippon TV',
      url: 'https://www.ntv.co.jp/hunterhunter/dictionary/gi.html',
    },
  ]
  const svgNS = 'http://www.w3.org/2000/svg'
  function choose(place, index) {
    select.value = String(index)
    show(place)
  }
  function mark(place, point, index) {
    const unknown = place.status === 'unknown'
    const item = document.createElementNS(svgNS, unknown ? 'rect' : 'circle')
    const [x, y] = point
    if (unknown) {
      item.setAttribute('x', String(x - 5))
      item.setAttribute('y', String(y - 5))
      item.setAttribute('width', '10')
      item.setAttribute('height', '10')
      item.setAttribute('transform', `rotate(45 ${x} ${y})`)
    } else {
      item.setAttribute('cx', String(x))
      item.setAttribute('cy', String(y))
      item.setAttribute('r', '6.5')
    }
    item.setAttribute('class', `gi-mark ${place.status}`)
    item.addEventListener('click', () => choose(place, index))
    markers.append(item)
  }
  places.forEach((place, index) => {
    select.add(new Option(place.name, String(index)))
    if (place.point) mark(place, place.point, index)
    if (place.extra) mark(place, place.extra, index)
    if (place.tag) {
      const label = document.createElement('button')
      label.type = 'button'
      label.setAttribute('aria-label', place.name)
      const supplementary = place.status === 'unknown' || place.name === 'Lac de l’itinéraire'
      label.className = `gi-caption text-small ${place.side || ''} ${supplementary ? 'supplementary' : ''}`
      label.style.left = `${((place.tag[0] - 160) / 760) * 100}%`
      label.style.top = `${((place.tag[1] - 142) / 1060) * 100}%`
      label.textContent = place.short || place.name
      label.addEventListener('click', () => choose(place, index))
      callouts.append(label)
    }
  })
  const focus = document.createElementNS(svgNS, 'circle')
  focus.setAttribute('class', 'gi-focus')
  focus.setAttribute('r', '13')
  markers.append(focus)
  function show(place) {
    const modelId = modelForPlace[place.name]
    model.hidden = !modelId
    if (modelId) model.href = '../lieux?lieu=' + encodeURIComponent(modelId)
    certainty.textContent = states[place.status]
    detail.textContent = place.details
    source.textContent = place.ref
    source.href = place.url
    const position = place.point || place.area
    focus.style.display = position ? '' : 'none'
    if (position) {
      focus.setAttribute('cx', String(position[0]))
      focus.setAttribute('cy', String(position[1]))
    }
  }
  select.value = '0'
  show(places[0])
  select.addEventListener('change', () => show(places[Number(select.value)]))
})()
