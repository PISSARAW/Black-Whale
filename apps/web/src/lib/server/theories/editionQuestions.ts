type Wording = {
  theory: string
  source: string
  topics: (name: string) => string
  archive: (name: string) => string
  posts: string
  unavailable: string
}

// Keep handles and publication dates verbatim. Questions refer to the
// publication, without assuming its author originated the idea.
export const questions = new Map<string, Wording>([
  [
    'es',
    {
      theory: '¿Qué hipótesis de Hunter × Hunter se plantea?',
      source: '¿Qué publicación se cita y de qué fecha es?',
      topics: (name) => `¿Qué teorías del Black Whale aparecen en las publicaciones de ${name}?`,
      archive: (name) => `¿Cuántas teorías y publicaciones de ${name} recoge el archivo?`,
      posts: 'Publicaciones distintas',
      unavailable: 'Transcripción no disponible.',
    },
  ],
  [
    'pt-BR',
    {
      theory: 'Qual é a hipótese sobre Hunter × Hunter?',
      source: 'Qual é a publicação citada e de quando ela é?',
      topics: (name) => `Quais teorias do Black Whale aparecem nas publicações de ${name}?`,
      archive: (name) => `Quantas teorias e publicações de ${name} estão no arquivo?`,
      posts: 'Publicações distintas',
      unavailable: 'Transcrição indisponível.',
    },
  ],
  [
    'it',
    {
      theory: 'Quale ipotesi su Hunter × Hunter viene proposta?',
      source: 'Quale pubblicazione viene citata e a quando risale?',
      topics: (name) => `Quali teorie sulla Black Whale compaiono nelle pubblicazioni di ${name}?`,
      archive: (name) => `Quante teorie e pubblicazioni di ${name} raccoglie l’archivio?`,
      posts: 'Pubblicazioni distinte',
      unavailable: 'Trascrizione non disponibile.',
    },
  ],
  [
    'de',
    {
      theory: 'Welche Vermutung zu Hunter × Hunter wird hier vorgestellt?',
      source: 'Welcher Beitrag wird zitiert und wann ist er erschienen?',
      topics: (name) => `Welche Theorien zur Black Whale kommen in Beiträgen von ${name} vor?`,
      archive: (name) => `Wie viele Theorien und Beiträge von ${name} enthält das Archiv?`,
      posts: 'Verschiedene Beiträge',
      unavailable: 'Kein Transkript verfügbar.',
    },
  ],
  [
    'id',
    {
      theory: 'Apa dugaan penggemar tentang Hunter × Hunter ini?',
      source: 'Publikasi apa yang dikutip dan kapan diterbitkan?',
      topics: (name) => `Teori Black Whale apa saja yang dibahas dalam publikasi ${name}?`,
      archive: (name) => `Berapa banyak teori dan publikasi ${name} yang tercatat di arsip?`,
      posts: 'Publikasi berbeda',
      unavailable: 'Transkrip tidak tersedia.',
    },
  ],
  [
    'ru',
    {
      theory: 'В чём состоит гипотеза читателей Hunter × Hunter?',
      source: 'Какая публикация цитируется и когда она появилась?',
      topics: (name) => `Какие теории о «Чёрном ките» встречаются в публикациях ${name}?`,
      archive: (name) => `Сколько теорий и публикаций ${name} представлено в архиве?`,
      posts: 'Отдельные публикации',
      unavailable: 'Расшифровка недоступна.',
    },
  ],
  [
    'ar',
    {
      theory: 'ما الفرضية المطروحة حول Hunter × Hunter؟',
      source: 'ما المنشور المُستشهد به ومتى نُشر؟',
      topics: (name) => `ما نظريات الحوت الأسود التي ترد في منشورات ${name}؟`,
      archive: (name) => `كم نظرية ومنشورًا لـ${name} يضم الأرشيف؟`,
      posts: 'منشورات منفصلة',
      unavailable: 'النص المفرغ غير متاح.',
    },
  ],
  [
    'ja',
    {
      theory: '『HUNTER×HUNTER』についてどんな仮説が提案されていますか？',
      source: '出典となった投稿と公開日は？',
      topics: (name) =>
        `${name}の投稿ではブラックホエール号についてどんな考察が紹介されていますか？`,
      archive: (name) => `${name}の考察と投稿はそれぞれ何件収録されていますか？`,
      posts: '重複を除いた投稿数',
      unavailable: '文字起こしは入手できません。',
    },
  ],
  [
    'ko',
    {
      theory: '헌터×헌터에 관한 이 가설의 내용은 무엇인가요?',
      source: '인용한 게시물과 게시 날짜는 무엇인가요?',
      topics: (name) => `${name}의 게시물에는 블랙 웨일호에 관한 어떤 이론이 등장하나요?`,
      archive: (name) => `기록된 ${name}의 이론과 게시물은 각각 몇 개인가요?`,
      posts: '중복을 제외한 게시물',
      unavailable: '대본을 확인할 수 없습니다.',
    },
  ],
  [
    'zh-Hant',
    {
      theory: '這篇《獵人》讀者推論提出了什麼假說？',
      source: '引用的是哪篇作品？何時發表？',
      topics: (name) => `${name} 的作品提到哪些關於黑鯨號的推論？`,
      archive: (name) => `這裡收錄了 ${name} 的幾項推論及幾篇作品？`,
      posts: '不重複的作品數',
      unavailable: '無法取得逐字稿。',
    },
  ],
])
