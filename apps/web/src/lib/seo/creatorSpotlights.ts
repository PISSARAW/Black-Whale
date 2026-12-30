import type { CreatorLanguage } from './creatorLanguages'

// An editorial selection is valid only while these exact revisions are visible
// and credited to the same profile. A later correction must be reviewed afresh.
type Portrait = {
  editions: string[]
  text: Record<CreatorLanguage, [subject: string, introduction: string]>
}

export const spotlights: Portrait[] = [
  {
    editions: ['bw-109/1', 'bw-092/1'],
    text: {
      fr: [
        'Tserriednich et Beyond Netero',
        'Yollix se demande si Tserriednich pourrait réellement échapper à la mort. Une autre piste suit les alliés susceptibles d’aider Beyond Netero à s’évader.',
      ],
      en: [
        'Tserriednich and Beyond Netero',
        'Could Tserriednich really escape death? Yollix explores the limits of the prince’s protection and, in a separate theory, who might help Beyond Netero escape.',
      ],
      es: [
        'Tserriednich y Beyond Netero',
        'Yollix se pregunta si Tserriednich podría burlar a la muerte. En otra teoría, analiza quién podría ayudar a Beyond Netero a escapar.',
      ],
      'pt-br': [
        'Tserriednich e Beyond Netero',
        'Yollix investiga se Tserriednich poderia escapar da morte. Outra teoria examina quem poderia ajudar Beyond Netero a fugir.',
      ],
      it: [
        'Tserriednich e Beyond Netero',
        'Yollix si chiede se Tserriednich possa davvero sfuggire alla morte. Un’altra teoria esamina chi potrebbe aiutare Beyond Netero a evadere.',
      ],
      de: [
        'Tserriednich und Beyond Netero',
        'Kann Tserriednich dem Tod entkommen? Yollix untersucht die Grenzen seines Schutzes und fragt in einer weiteren Theorie, wer Beyond Netero zur Flucht verhelfen könnte.',
      ],
      id: [
        'Tserriednich dan Beyond Netero',
        'Yollix membahas kemungkinan Tserriednich lolos dari kematian. Teori lainnya menelusuri siapa yang mungkin membantu Beyond Netero melarikan diri.',
      ],
      ar: [
        'تسيريدنيخ وبيوند نيتيرو',
        'يتساءل Yollix إن كان بإمكان تسيريدنيخ الإفلات من الموت فعلًا. وفي نظرية أخرى يبحث في هوية من قد يساعد بيوند نيتيرو على الهرب.',
      ],
      ru: [
        'Церридних и Бейонд Нетеро',
        'Может ли Церридних избежать смерти? Yollix разбирает пределы защиты принца и в другой теории выясняет, кто мог бы помочь Бейонду Нетеро бежать.',
      ],
      ja: [
        'ツェリードニヒとビヨンド＝ネテロ',
        'ツェリードニヒは本当に死を免れ得るのか。Yollixは王子を守る力の限界を探り、別の考察ではビヨンド＝ネテロの脱走を手助けしそうな人物を挙げる。',
      ],
      zh: [
        '切利多尼希與比楊德·尼特羅',
        '切利多尼希真的能逃過死亡嗎？Yollix 探討王子受到的保護有何極限，另一篇推論則分析誰可能協助比楊德·尼特羅逃脫。',
      ],
      ko: [
        '체리드니히와 비욘드 네테로',
        '체리드니히는 정말 죽음을 피할 수 있을까? Yollix는 왕자를 지키는 힘의 한계를 짚고, 또 다른 글에서는 비욘드 네테로의 탈출을 도울 만한 인물을 살핀다.',
      ],
    },
  },
  {
    editions: ['bw-128/1', 'bw-123/1'],
    text: {
      fr: [
        'Hisoka et le clan Kurta',
        'Pour Nrick21, Hisoka pourrait devenir l’adversaire principal à la fin de la traversée. En revenant sur le massacre des Kurta, Nrick21 envisage aussi que Sheila ait alerté la Brigade.',
      ],
      en: [
        'Hisoka and the Kurta clan',
        'Nrick21 considers whether Hisoka could become the main antagonist at the end of the voyage. Looking back at the Kurta massacre, Nrick21 also asks whether Sheila warned the Troupe.',
      ],
      es: [
        'Hisoka y el clan Kurta',
        'Nrick21 plantea que Hisoka podría ser el rival principal al final del viaje. Al revisar la masacre de los Kurta, también se pregunta si Sheila avisó a la Brigada.',
      ],
      'pt-br': [
        'Hisoka e o clã Kurta',
        'Para Nrick21, Hisoka pode se tornar o principal adversário no fim da viagem. Ao revisitar o massacre dos Kurta, Nrick21 também pergunta se Sheila avisou a Trupe.',
      ],
      it: [
        'Hisoka e il clan Kurta',
        'Nrick21 ipotizza che Hisoka diventi il principale avversario alla fine del viaggio. Tornando sul massacro dei Kurta, si chiede anche se Sheila abbia avvertito la Brigata.',
      ],
      de: [
        'Hisoka und der Kurta-Clan',
        'Nrick21 sieht in Hisoka einen möglichen Hauptgegner am Ende der Reise. Beim Blick auf das Massaker am Kurta-Clan geht es auch darum, ob Sheila die Truppe gewarnt hat.',
      ],
      id: [
        'Hisoka dan klan Kurta',
        'Menurut Nrick21, Hisoka bisa menjadi lawan utama di akhir pelayaran. Saat meninjau pembantaian klan Kurta, Nrick21 juga mempertanyakan apakah Sheila sempat memperingatkan Genei Ryodan.',
      ],
      ar: [
        'هيسوكا وعشيرة الكورتا',
        'يرى Nrick21 أن هيسوكا قد يصبح الخصم الرئيسي في نهاية الرحلة. وعند مراجعة أحداث مذبحة الكورتا يتساءل أيضًا إن كانت شيلا قد حذرت الفرقة.',
      ],
      ru: [
        'Хисока и клан Курта',
        'По версии Nrick21, Хисока может стать главным противником в конце плавания. Возвращаясь к резне клана Курта, Nrick21 также задаётся вопросом, предупредила ли Шейла Труппу.',
      ],
      ja: [
        'ヒソカとクルタ族',
        'Nrick21は航海の終盤でヒソカが最大の敵になる可能性を考える。クルタ族虐殺を巡っては、シーラが旅団に警告した可能性にも注目する。',
      ],
      zh: [
        '西索與窟盧塔族',
        'Nrick21 推測西索可能在航程尾聲成為最大的對手。回顧窟盧塔族慘案時，Nrick21 也探討了希拉是否曾向旅團示警。',
      ],
      ko: [
        '히소카와 쿠르타족',
        'Nrick21은 항해 막바지에 히소카가 최대의 적이 될 수 있다고 본다. 쿠르타족 학살을 되짚으며 실라가 여단에 경고했을 가능성도 살핀다.',
      ],
    },
  },
  {
    editions: ['bw-094/1', 'bw-095/1'],
    text: {
      fr: [
        'Hisoka et Beyond Netero',
        'En s’appuyant sur les travaux de Nrick21, Gouste se demande si Hisoka pourrait être un fils de Beyond. Une autre hypothèse relie son comportement à bord à une malédiction qui aurait pris effet à la Tour Céleste.',
      ],
      en: [
        'Hisoka and Beyond Netero',
        'Drawing on work by Nrick21, Gouste asks whether Hisoka could be Beyond’s son. A second theory traces Hisoka’s behaviour on board to a possible curse at Heavens Arena.',
      ],
      es: [
        'Hisoka y Beyond Netero',
        'A partir del trabajo de Nrick21, Gouste se pregunta si Hisoka podría ser hijo de Beyond. Otra teoría vincula su conducta a bordo con una posible maldición en la Torre Celestial.',
      ],
      'pt-br': [
        'Hisoka e Beyond Netero',
        'Com base no trabalho de Nrick21, Gouste pergunta se Hisoka poderia ser filho de Beyond. Outra hipótese liga seu comportamento a bordo a uma possível maldição na Torre Celestial.',
      ],
      it: [
        'Hisoka e Beyond Netero',
        'Partendo dal lavoro di Nrick21, Gouste si chiede se Hisoka possa essere figlio di Beyond. Un’altra ipotesi collega il suo comportamento a bordo a una possibile maledizione nell’Arena Celeste.',
      ],
      de: [
        'Hisoka und Beyond Netero',
        'Ausgehend von Nrick21s Überlegungen fragt Gouste, ob Hisoka Beyonds Sohn sein könnte. Eine zweite Theorie führt Hisokas Verhalten an Bord auf einen möglichen Fluch in der Himmelsarena zurück.',
      ],
      id: [
        'Hisoka dan Beyond Netero',
        'Berdasarkan pembahasan Nrick21, Gouste bertanya apakah Hisoka mungkin anak Beyond. Teori lain mengaitkan perilakunya di kapal dengan kutukan yang mungkin aktif di Arena Langit.',
      ],
      ar: [
        'هيسوكا وبيوند نيتيرو',
        'انطلاقًا من طرح Nrick21، يتساءل Gouste إن كان هيسوكا ابن بيوند. وتربط فرضية أخرى سلوكه على السفينة بلعنة ربما بدأت في حلبة السماء.',
      ],
      ru: [
        'Хисока и Бейонд Нетеро',
        'Опираясь на работы Nrick21, Gouste задаётся вопросом, может ли Хисока быть сыном Бейонда. Другая гипотеза связывает его поведение на борту с возможным проклятием на Небесной арене.',
      ],
      ja: [
        'ヒソカとビヨンド＝ネテロ',
        'GousteはNrick21の考察を踏まえ、ヒソカがビヨンドの息子である可能性を探る。別の説では船内での行動を天空闘技場で発動したかもしれない呪いと結び付ける。',
      ],
      zh: [
        '西索與比楊德·尼特羅',
        'Gouste 從 Nrick21 的分析出發，探討西索是否可能是比楊德的兒子。另一個假說則將西索在船上的舉動與可能在天空競技場生效的詛咒聯繫起來。',
      ],
      ko: [
        '히소카와 비욘드 네테로',
        'Gouste는 Nrick21의 분석을 바탕으로 히소카가 비욘드의 아들일 가능성을 짚는다. 다른 가설에서는 배에서의 행동을 천공격투장에서 발동했을지도 모르는 저주와 연결한다.',
      ],
    },
  },
  {
    editions: ['bw-018/1'],
    text: {
      fr: [
        'Tserriednich et les Kurta',
        'Hunter 404 compare deux visages, celui qui apparaît parmi les yeux écarlates et celui que l’on distingue dans la gueule de la bête du prince. S’agit-il de Pairo, et quel rôle Tserriednich aurait-il joué dans le massacre des Kurta ?',
      ],
      en: [
        'Tserriednich and the Kurta',
        'Hunter 404 compares the face among the Scarlet Eyes with the one in the jaws of the prince’s beast. Could it be Pairo, and what part might Tserriednich have played in the Kurta massacre?',
      ],
      es: [
        'Tserriednich y los Kurta',
        'Hunter 404 compara el rostro entre los ojos escarlata con el que asoma en la boca de la bestia del príncipe. ¿Es Pairo? ¿Qué papel pudo tener Tserriednich en la masacre de los Kurta?',
      ],
      'pt-br': [
        'Tserriednich e os Kurta',
        'Hunter 404 compara o rosto entre os olhos escarlates com o que aparece na boca da fera do príncipe. Seria Pairo? Que papel Tserriednich teria no massacre dos Kurta?',
      ],
      it: [
        'Tserriednich e i Kurta',
        'Hunter 404 confronta il volto tra gli occhi scarlatti con quello tra le fauci della bestia del principe. È Pairo? Quale ruolo potrebbe aver avuto Tserriednich nel massacro dei Kurta?',
      ],
      de: [
        'Tserriednich und die Kurta',
        'Hunter 404 vergleicht das Gesicht zwischen den scharlachroten Augen mit dem im Maul der Bestie des Prinzen. Ist es Pairo? Welche Rolle könnte Tserriednich beim Massaker an den Kurta gespielt haben?',
      ],
      id: [
        'Tserriednich dan klan Kurta',
        'Hunter 404 membandingkan wajah di antara mata merah dengan wajah di mulut binatang sang pangeran. Mungkinkah itu Pairo? Apa peran Tserriednich dalam pembantaian klan Kurta?',
      ],
      ar: [
        'تسيريدنيخ والكورتا',
        'يقارن Hunter 404 الوجه بين العيون القرمزية بالوجه الظاهر في فم وحش الأمير. هل هو بايرو؟ وما الدور الذي ربما أداه تسيريدنيخ في مذبحة الكورتا؟',
      ],
      ru: [
        'Церридних и клан Курта',
        'Hunter 404 сравнивает лицо среди алых глаз с лицом в пасти зверя принца. Может ли это быть Пайро? Какую роль Церридних мог сыграть в резне клана Курта?',
      ],
      ja: [
        'ツェリードニヒとクルタ族',
        'Hunter 404は緋の眼と並ぶ顔と、王子の念獣の口の中に見える顔を見比べる。パイロなのか。ツェリードニヒはクルタ族虐殺にどう関わったのか。',
      ],
      zh: [
        '切利多尼希與窟盧塔族',
        'Hunter 404 比較了火紅眼之間的臉與王子念獸口中的臉。那是派羅嗎？切利多尼希可能在窟盧塔族慘案中扮演了什麼角色？',
      ],
      ko: [
        '체리드니히와 쿠르타족',
        'Hunter 404는 붉은 눈 사이의 얼굴과 왕자의 넨수 입속에 보이는 얼굴을 비교한다. 파이로일까? 체리드니히는 쿠르타족 학살에 어떤 역할을 했을까?',
      ],
    },
  },
  {
    editions: ['bw-114/1', 'bw-110/1'],
    text: {
      fr: [
        'Beyond Netero et Feitan',
        'NewWorldReview avance deux hypothèses sur le passé des passagers. Beyond aurait dompté la maladie de Zobae grâce au Nen, et Feitan pourrait avoir la même mère que Kalluto.',
      ],
      en: [
        'Beyond Netero and Feitan',
        'NewWorldReview looks into two passengers’ pasts. Could Beyond have controlled the Zobae disease through Nen? Could Feitan and Kalluto have the same mother?',
      ],
      es: [
        'Beyond Netero y Feitan',
        'NewWorldReview investiga el pasado de dos pasajeros. ¿Pudo Beyond controlar la enfermedad de Zobae con el Nen? ¿Podrían Feitan y Kalluto ser hijos de la misma madre?',
      ],
      'pt-br': [
        'Beyond Netero e Feitan',
        'NewWorldReview investiga o passado de dois passageiros. Beyond teria controlado a doença de Zobae com o Nen? Feitan e Kalluto teriam a mesma mãe?',
      ],
      it: [
        'Beyond Netero e Feitan',
        'NewWorldReview indaga sul passato di due passeggeri. Beyond potrebbe aver tenuto a bada la malattia di Zobae con il Nen? Feitan e Kalluto potrebbero avere la stessa madre?',
      ],
      de: [
        'Beyond Netero und Feitan',
        'NewWorldReview blickt in die Vergangenheit zweier Passagiere. Hat Beyond die Zobae-Krankheit mit Nen eingedämmt? Haben Feitan und Kalluto dieselbe Mutter?',
      ],
      id: [
        'Beyond Netero dan Feitan',
        'NewWorldReview menelusuri masa lalu dua penumpang. Mungkinkah Beyond mengendalikan penyakit Zobae dengan Nen? Apakah Feitan dan Kalluto memiliki ibu yang sama?',
      ],
      ar: [
        'بيوند نيتيرو وفيتان',
        'يبحث NewWorldReview في ماضي اثنين من الركاب. هل استطاع بيوند السيطرة على مرض زوباي بالنين؟ وهل فيتان وكالوتو من أم واحدة؟',
      ],
      ru: [
        'Бейонд Нетеро и Фейтан',
        'NewWorldReview исследует прошлое двух пассажиров. Мог ли Бейонд сдержать болезнь Зобае с помощью нэн? Может ли у Фейтана и Каллуто быть одна мать?',
      ],
      ja: [
        'ビヨンド＝ネテロとフェイタン',
        'NewWorldReviewは二人の乗客の過去をたどる。ビヨンドは念でゾバエ病を抑え込んだのか。フェイタンとカルトは母親が同じなのか。',
      ],
      zh: [
        '比楊德·尼特羅與飛坦',
        'NewWorldReview 追溯兩名乘客的過去。比楊德是否曾靠念控制佐巴艾病？飛坦和柯特是否有同一位母親？',
      ],
      ko: [
        '비욘드 네테로와 페이탄',
        'NewWorldReview는 두 승객의 과거를 추적한다. 비욘드는 넨으로 조바에병을 억제했을까? 페이탄과 카르트는 어머니가 같을까?',
      ],
    },
  },
  {
    editions: ['bw-004/1', 'bw-052/1'],
    text: {
      fr: [
        'Silent Majority et Contagion',
        'Comment le Nen se transmet-il ? ちーどる relie la poupée de Silent Majority au père de Shimano et imagine comment Borksen pourrait faire évoluer Contagion au fil des générations.',
      ],
      en: [
        'Silent Majority and Contagion',
        'How is Nen passed on? ちーどる connects the Silent Majority doll to Shimano’s father and considers how Borksen might change Contagion with each generation.',
      ],
      es: [
        'Silent Majority y Contagion',
        '¿Cómo se transmite el Nen? ちーどる vincula la muñeca de Silent Majority con el padre de Shimano y estudia cómo Borksen podría transformar Contagion con cada generación.',
      ],
      'pt-br': [
        'Silent Majority e Contagion',
        'Como o Nen é transmitido? ちーどる liga a boneca de Silent Majority ao pai de Shimano e analisa como Borksen poderia transformar Contagion a cada geração.',
      ],
      it: [
        'Silent Majority e Contagion',
        'Come si trasmette il Nen? ちーどる collega la bambola di Silent Majority al padre di Shimano e si chiede come Borksen potrebbe far evolvere Contagion a ogni generazione.',
      ],
      de: [
        'Silent Majority und Contagion',
        'Wie wird Nen weitergegeben? ちーどる bringt die Puppe von Silent Majority mit Shimanos Vater in Verbindung und fragt, wie Borksen Contagion mit jeder Generation verändern könnte.',
      ],
      id: [
        'Silent Majority dan Contagion',
        'Bagaimana Nen diwariskan? ちーどる mengaitkan boneka Silent Majority dengan ayah Shimano dan membahas bagaimana Borksen bisa mengubah Contagion dari generasi ke generasi.',
      ],
      ar: [
        'الأغلبية الصامتة والعدوى',
        'كيف ينتقل النين؟ يربط ちーどる دمية الأغلبية الصامتة بوالد شيمانو ويبحث كيف يمكن لبوركسن تطوير قدرة العدوى جيلًا بعد جيل.',
      ],
      ru: [
        'Silent Majority и Contagion',
        'Как передаётся нэн? ちーどる связывает куклу Silent Majority с отцом Симано и разбирает, как Борксен могла бы менять Contagion с каждым поколением.',
      ],
      ja: [
        'サイレントマジョリティーとサイキンオセン',
        '念はどう受け継がれるのか。ちーどるはサイレントマジョリティーの人形とシマノの父親を結び付け、ボークセンが世代ごとにサイキンオセンを変えていく可能性を探る。',
      ],
      zh: [
        '沉默的多數與戀之病',
        '念如何傳承？ちーどる 將「沉默的多數」的人偶與島野的父親聯繫起來，也探討波克森如何讓「戀之病」逐代進化。',
      ],
      ko: [
        '사일런트 머저리티와 컨테이전',
        '넨은 어떻게 전해질까? ちーどる는 사일런트 머저리티의 인형과 시마노의 아버지를 연결하고, 보크센이 세대를 거듭하며 컨테이전을 변화시킬 가능성을 살핀다.',
      ],
    },
  },
]
