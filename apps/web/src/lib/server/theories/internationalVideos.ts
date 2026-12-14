export type Publication = {
  id: string
  author: string
  language: string
  chapter: number
  published: string
  originalTitle: string
  label: { fr: string; en: string }
  links: string[]
  time?: string
}

// Country is the channel setting, not a claim about a person's nationality.
export const channels = new Map<string, { country: string; channelId: string }>([
  ['Borhom', { country: 'EG', channelId: 'UCCo1nogTr2ScayIz_uJPS-A' }],
  ['Shaba7 I الشبح', { country: 'MA', channelId: 'UCIyRFqzs_BR3pBMX-ofUeLw' }],
  ['ピソカの「静めなきゃ◆」', { country: 'JP', channelId: 'UCWYzIAfgaHK7rUKYB6X0Ohg' }],
  ['덕바비', { country: 'KR', channelId: 'UCgTwSyuSyReChoqTERBMPwA' }],
  ['沐易部落', { country: 'TW', channelId: 'UCvrEWI6_9uSZCEH1QmHBjBA' }],
  ['Manganime Official', { country: 'VN', channelId: 'UC7pWlw6zWITmN78OZPgfUeg' }],
  ['Uncanny Boy', { country: 'TH', channelId: 'UCVilQFIYcwRhITlBp6eyHMQ' }],
  ['Killutaku', { country: 'AT', channelId: 'UCUA8Rf6EW_kIHArKQHYMqWA' }],
  ['HiNoMe', { country: 'NL', channelId: 'UC_Nl6J0EHnku5fVeuN6OC0w' }],
  ['Aleczandxr', { country: 'CA', channelId: 'UCUUYiPd9TKE62mUn-lJ29AQ' }],
  ['Anime Balls Deep', { country: 'US', channelId: 'UCgR3SrM8T6GCFUTuxSFlR7A' }],
  ['TheCiple', { country: 'US', channelId: 'UCWCMGcP_sfmBHZI8j3L53UA' }],
  ['Lizlo', { country: 'CL', channelId: 'UC0hzICTXCy0oT5giE83hZpA' }],
  ['Chapéus de Palha', { country: 'BR', channelId: 'UCUfWm_-hLG8NGc8iLmwjJcQ' }],
  ['The Hunter [Mendes]', { country: 'BR', channelId: 'UCCVil8gXjCsa0sJj-ll55Ew' }],
  ['Bruno Bandeira', { country: 'BR', channelId: 'UCIjlGd41ojJAxQ1AmM8t3Hw' }],
  ['The Canipa Effect', { country: 'AU', channelId: 'UCz4ZjuO7HrynjRrRlur1yWg' }],
])

export const videos: Publication[] = [
  {
    id: 'gDcwzhwnjl8',
    author: 'Borhom',
    language: 'ar',
    chapter: 400,
    published: '2024-08-30',
    originalTitle:
      '! أهم نظرية فى عالم هانتر | معركة هيسوكا وكرولو والعناكب فى الطريق للقارة المظلمة',
    label: {
      fr: 'Hisoka et Chrollo sur le Black Whale',
      en: 'Hisoka and Chrollo aboard the Black Whale',
    },
    links: [],
    time: '26:48',
  },
  {
    id: 'UinxToy0RyI',
    author: 'Borhom',
    language: 'ar',
    chapter: 400,
    published: '2022-12-26',
    originalTitle:
      'مانجا هانتر : العناكب لم يكونوا أشرار ؟ حكاية كرولو وكورابيكا التى لم تعرفها فى الأنمى !',
    label: {
      fr: 'Chrollo et Kurapika face aux tragédies de leur enfance',
      en: 'How Chrollo and Kurapika respond to childhood tragedy',
    },
    links: [],
  },
  {
    id: 'M17FeKDxF3c',
    author: 'Shaba7 I الشبح',
    language: 'ar',
    chapter: 367,
    published: '2022-08-23',
    originalTitle:
      'مانجا hunter x hunter الفصل 366-367 | ظهور كرولو في السفينة و تعقد الامور على كورابيكا',
    label: {
      fr: 'L’arrivée de Chrollo et les difficultés de Kurapika',
      en: 'Chrollo’s arrival and Kurapika’s predicament',
    },
    links: [],
  },
  {
    id: 'pdchxFs2qRc',
    author: 'Shaba7 I الشبح',
    language: 'ar',
    chapter: 390,
    published: '2021-01-16',
    originalTitle:
      'نظريات مانجا hunter x hunter | الزولديك يدرب غون لإعادة النين له | مهمة الزولديك و غون لإنقاذ العالم',
    label: {
      fr: 'Les Zoldyck aideraient Gon à retrouver son Nen',
      en: 'The Zoldycks might help Gon recover his Nen',
    },
    links: [],
  },
  {
    id: 'Fb_2XIeJZfo',
    author: 'ピソカの「静めなきゃ◆」',
    language: 'ja',
    chapter: 412,
    published: '2026-07-11',
    originalTitle:
      '【1分おさらい】ワブル王子はビヨンドの子供？412話の核心を考察！【ハンターハンター暗黒大陸編】【徹底解剖】',
    label: { fr: 'Woble serait l’enfant de Beyond', en: 'Woble might be Beyond’s child' },
    links: ['bw-129'],
  },
  {
    id: 'wi2IcBp4yw0',
    author: '덕바비',
    language: 'ko',
    chapter: 410,
    published: '2026-04-29',
    originalTitle: '[헌터x헌터] 여단공투설 확정, 히소카 vs 클로로 완벽 분석',
    label: {
      fr: 'La Brigade aurait aidé Chrollo pendant le duel',
      en: 'The Troupe may have assisted Chrollo during the duel',
    },
    links: ['bw-130'],
  },
  {
    id: 'neFI6Ss5kyg',
    author: '덕바비',
    language: 'ko',
    chapter: 420,
    published: '2026-11-20',
    originalTitle:
      '[헌터x헌터] 암흑대륙을 향한 조르딕가의 충격적인 계획｜미르키가 비욘드 탐사대에 잠입했다?',
    label: {
      fr: 'Milluki aurait infiltré l’expédition de Beyond',
      en: 'Milluki might have infiltrated Beyond’s expedition',
    },
    links: ['bw-131'],
  },
  {
    id: 'aEwDhN7e1ms',
    author: '덕바비',
    language: 'ko',
    chapter: 420,
    published: '2026-12-06',
    originalTitle: '[헌터x헌터] 클로로와 크라피카의 평행이론?!｜환영여단 회상편의 소름돋는 복선',
    label: {
      fr: 'Le parallèle entre Kurapika et les héros de Meteor City',
      en: 'Parallels between Kurapika and the heroes of Meteor City',
    },
    links: [],
    time: '08:03',
  },
  {
    id: 'K9KIR6SkXDU',
    author: '덕바비',
    language: 'ko',
    chapter: 410,
    published: '2026-06-02',
    originalTitle: '[헌터x헌터] 비욘드와 카킨의 관계… 암흑대륙을 위한 설계였다',
    label: { fr: 'Les liens entre Beyond et Kakin', en: 'Beyond’s ties to Kakin' },
    links: [],
  },
  {
    id: 'cGCt8W7El9I',
    author: '沐易部落',
    language: 'zh',
    chapter: 412,
    published: '2026-07-06',
    originalTitle: '全職獵人：黑色背影的真相，希瑪努名字的追溯',
    label: {
      fr: 'La silhouette noire et le nom de Shimano',
      en: 'The dark silhouette and Shimano’s name',
    },
    links: [],
  },
  {
    id: '9gwao6BpfVA',
    author: '沐易部落',
    language: 'zh',
    chapter: 417,
    published: '2026-08-08',
    originalTitle: '全職獵人：四王子的10秒，如何騙過壹王子？',
    label: {
      fr: 'Le rôle du Zetsu dans la perception des témoins',
      en: 'How Zetsu affects what witnesses see',
    },
    links: ['bw-132'],
  },
  {
    id: '8YuX8CX7ixY',
    author: '沐易部落',
    language: 'zh',
    chapter: 410,
    published: '2024-12-12',
    originalTitle: '全職獵人：九王子的全盤計劃猜想！',
    label: {
      fr: 'Le plan de Halkenburg et la contamination de Benjamin',
      en: 'Halkenburg’s plan and Benjamin’s infection',
    },
    links: [],
  },
  {
    id: 'Bi_DR0hYr9Y',
    author: '沐易部落',
    language: 'zh',
    chapter: 407,
    published: '2024-11-19',
    originalTitle: '全職獵人：墨蓮娜，三個能力和三個盟友',
    label: {
      fr: 'À qui appartient le jeu de négociation de Morena ?',
      en: 'Whose ability is Morena’s negotiation game?',
    },
    links: [],
  },
  {
    id: 'cPE_7ttTsz0',
    author: 'Manganime Official',
    language: 'vi',
    chapter: 410,
    published: '2026-01-18',
    originalTitle:
      'Xếp Hạng Khả Năng Chiến Thắng Của Các Hoàng Tử Trong Cuộc Chiến Kế Vị (Hunter x Hunter 2026)',
    label: {
      fr: 'Les chances de victoire des princes',
      en: 'Ranking the princes’ chances of winning',
    },
    links: [],
  },
  {
    id: 'TOpB5yCnRyY',
    author: 'Uncanny Boy',
    language: 'th',
    chapter: 420,
    published: '2026-08-18',
    originalTitle: 'พูดคุยเรื่องความซับซ้อนบนเรือวาฬดำ - Hunter×Hunter | Uncanny Boy',
    label: {
      fr: 'Les intrigues qui se croisent sur le navire',
      en: 'Interwoven storylines on board',
    },
    links: [],
  },
  {
    id: 'nvpCM4qqCCU',
    author: 'Uncanny Boy',
    language: 'th',
    chapter: 420,
    published: '2026-12-04',
    originalTitle:
      'หรือองค์ชาย 4 คือลูกชายของ บียอนด์ เนเทโร่?! [กาวเต็มถัง] - Hunter×Hunter | Uncanny Boy',
    label: {
      fr: 'Le quatrième prince serait le fils de Beyond',
      en: 'The fourth prince could be Beyond’s son',
    },
    links: ['bw-012'],
  },
  {
    id: '4G_-yjHxW_Q',
    author: 'Killutaku',
    language: 'de',
    chapter: 400,
    published: '2024-07-15',
    originalTitle:
      'Die dunkle Wahrheit über Chrollo und das Kurta Clan Massaker! Hunter X Hunter Theorie Deutsch',
    label: { fr: 'Chrollo et le massacre du clan Kurta', en: 'Chrollo and the Kurta massacre' },
    links: [],
  },
  {
    id: 'TJjuiI_RvPo',
    author: 'Killutaku',
    language: 'de',
    chapter: 420,
    published: '2026-11-27',
    originalTitle: 'Feitan Zoldyck? Hunter X Hunter Theorie',
    label: { fr: 'Feitan ferait-il partie des Zoldyck ?', en: 'Could Feitan be a Zoldyck?' },
    links: ['bw-086'],
  },
  {
    id: '29hRlRRwGhk',
    author: 'HiNoMe',
    language: 'ar',
    chapter: 402,
    published: '2024-10-14',
    originalTitle: 'من هو ابن بيوند؟ انطباع وتحليل مانجا هنتر هنتر 402',
    label: { fr: 'L’identité de l’enfant de Beyond', en: 'The identity of Beyond’s child' },
    links: [],
    time: '15:48',
  },
  {
    id: 'n5Wzf-aCfqc',
    author: 'HiNoMe',
    language: 'ar',
    chapter: 390,
    published: '2021-01-10',
    originalTitle: 'حرق مانجا هنتر | نظرية باريستون وعلاقته بقتل نيتيرو وبمجزرة قبيلة كورابيكا',
    label: {
      fr: 'Le rôle possible de Pariston dans le massacre des Kurta',
      en: 'Pariston’s possible role in the Kurta massacre',
    },
    links: ['bw-133'],
  },
  {
    id: 'B14095NtSCs',
    author: 'HiNoMe',
    language: 'ar',
    chapter: 390,
    published: '2021-08-26',
    originalTitle:
      'من أقوى ميريوم أم نانيكا؟ |  انتاج استوديو مابا لهنتر | نظرية فيتان زولديك - الإجابة على أسئلتكم',
    label: {
      fr: 'Discussion de la théorie Feitan Zoldyck',
      en: 'Discussing the Feitan Zoldyck theory',
    },
    links: ['bw-086'],
  },
  {
    id: 'Z5FG7I8KW0o',
    author: 'Aleczandxr',
    language: 'en',
    chapter: 410,
    published: '2025-10-03',
    originalTitle: '5 BIG Predictions For Hunter x Hunter’s Succession War',
    label: {
      fr: 'Cinq prédictions pour la succession',
      en: 'Five predictions for the succession contest',
    },
    links: [],
  },
  {
    id: 'MiqHoO1sJ3A',
    author: 'Anime Balls Deep',
    language: 'en',
    chapter: 411,
    published: '2026-06-28',
    originalTitle:
      "TOGASHI LIED TO US FOR 12 YEARS! Kurapika's BOMBSHELL Changes Hunter x Hunter Forever!",
    label: {
      fr: 'Beyond face à Kurapika et les filiations d’Oito et du quatrième prince',
      en: 'Beyond versus Kurapika and the parentage of Oito and the fourth prince',
    },
    links: ['bw-134', 'bw-012', 'bw-056'],
  },
  {
    id: 'g_q0AA4mHDA',
    author: 'TheCiple',
    language: 'en',
    chapter: 400,
    published: '2022-12-20',
    originalTitle: "Hunter X Hunter's Mystery Assassin Revealed! | Silent Majority Theory",
    label: { fr: 'Les suspects de Silent Majority', en: 'Suspects behind Silent Majority' },
    links: [],
  },
  {
    id: '1kal13IwRUE',
    author: 'Lizlo',
    language: 'es',
    chapter: 401,
    published: '2026-06-21',
    originalTitle: '¿Quién es Silent Majority?  | El Misterio del Ballena Negra en HxH | Lizlo',
    label: {
      fr: 'Lizlo privilégie Belerainte et crédite The Hunter Society pour la piste des servantes',
      en: 'Lizlo favours Belerainte and credits The Hunter Society for the maid theory',
    },
    links: ['bw-005'],
  },
  {
    id: 'tWAOCroIXqI',
    author: 'Lizlo',
    language: 'es',
    chapter: 411,
    published: '2026-07-01',
    originalTitle: '¿Por qué Woble no califica? | Análisis: Cap. 411 Hunter x Hunter | Lizlo',
    label: {
      fr: 'Pourquoi Woble ne remplit-elle pas les conditions ?',
      en: 'Why is Woble ineligible?',
    },
    links: [],
  },
  {
    id: '44p03XHOaCs',
    author: 'Lizlo',
    language: 'es',
    chapter: 420,
    published: '2026-11-12',
    originalTitle: 'La teoría que une a Chrollo, Kurapika y Kakin | Hunter x Hunter',
    label: {
      fr: 'Sarasa, les Kurta et la collection du quatrième prince',
      en: 'Sarasa, the Kurta and the fourth prince’s collection',
    },
    links: ['bw-135'],
  },
  {
    id: 'iQKb_Yqlurw',
    author: 'Chapéus de Palha',
    language: 'pt',
    chapter: 395,
    published: '2022-11-15',
    originalTitle:
      'A MELHOR TEORIA DE HUNTER X HUNTER QUE VOCÊ JÁ VIU!! ACREDITE, HISOKA E CHROLLO SÃO A MESMA PESSOA!!',
    label: {
      fr: 'Chrollo sous les traits de Hisoka, théorie attribuée à u/DarkSouls_simp',
      en: 'Chrollo posing as Hisoka, credited to u/DarkSouls_simp',
    },
    links: ['bw-024'],
  },
  {
    id: 'dJCBByUySJA',
    author: 'The Hunter [Mendes]',
    language: 'pt',
    chapter: 417,
    published: '2026-08-06',
    originalTitle:
      'BENJAMIM EXECUTA TSERRIEDNICH PELA 2ª VEZ! Mas a técnica do 4º Príncipe realmente falhou? | HxH 417',
    label: {
      fr: 'La survie du quatrième prince grâce à sa vision',
      en: 'The fourth prince’s survival through foresight',
    },
    links: ['bw-136'],
  },
  {
    id: 'FIJGilg88MA',
    author: 'Bruno Bandeira',
    language: 'pt',
    chapter: 400,
    published: '2024-10-02',
    originalTitle:
      'COMO KURAPIKA IRÁ MORRER NO FINAL DE HUNTER x HUNTER (Pelos Seus Próprios Poderes!)',
    label: {
      fr: 'Le prix fatal des pouvoirs de Kurapika',
      en: 'The fatal cost of Kurapika’s abilities',
    },
    links: ['bw-137'],
  },
  {
    id: 'l5bFHIgUpNM',
    author: 'The Canipa Effect',
    language: 'en',
    chapter: 400,
    published: '2023-02-27',
    originalTitle: 'What Would a NEW HUNTER X HUNTER Anime Look Like?',
    label: {
      fr: 'Adaptation animée possible du manga',
      en: 'A possible anime adaptation of the manga',
    },
    links: [],
  },
]
