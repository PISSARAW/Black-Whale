# Partager la visite avec les communautés arabophones

La [page de partage](https://exploreblackwhale.com/ar/black-whale/tour/share) donne les liens directs et les références en arabe. Avant diffusion, ouvrir la destination publiée sur mobile et vérifier le chapitre à partir duquel la fiche est accessible. Pour une présentation générale, privilégier le guide de visite. Pour une explication précise, proposer le lieu concerné.

## Brouillons pour les créateurs et les modérateurs

Les publications ci-dessous illustrent des sujets déjà traités. Aucun accord de publication ni partenariat n’est présumé. Vérifier les règles actuelles, privilégier le canal de contact public indiqué par le créateur et éviter les commentaires promotionnels sous les vidéos.

### 1. Se repérer pendant les chapitres 366 et 367

[Shaba7 et les difficultés de Kurapika](https://www.youtube.com/watch?v=M17FeKDxF3c) · La fiche du salon 1014 est disponible à partir du chapitre 363. Prévenir que la visite libre peut montrer des lieux ultérieurs.

> أهلًا شبح، أنا مطوّر Explore Black Whale. في شرحك للفصلين 366 و367 تتناول وضع كورابيكا على السفينة. أعددتُ نموذجًا لصالون الجناح 1014 يبيّن موضع الهاتف والطاولة، مع توضيح ما أخذناه من المانغا وما قدّرناه. هل يفيدك في شرح حركة كورابيكا داخل الجناح؟ إذا وجدتَه مفيدًا، يمكنك وضع رابط الغرفة في وصف الفيديو. قد تظهر في الجولة الحرّة تفاصيل من فصول لاحقة.
>
> https://exploreblackwhale.com/ar/black-whale/tour/suite-1014

### 2. Situer les personnages sur les cinq étages

[ARAMAKI et les personnages du navire](https://www.youtube.com/watch?v=B1IvtB4u4Cw) · Proposer la carte pour situer les lieux pendant une discussion sur les personnages.

> مرحبًا، أنا مطوّر Explore Black Whale. لفتني موضوع مقطعك عن أقوى الشخصيات على متن السفينة. صمّمتُ خريطة عربية تتيح للقارئ الانتقال بين الطوابق ومراجعة علاقات الشخصيات حسب الفصل. هل تساعد الخريطة متابعيك على فهم أيّ الشخصيات يمكن أن تلتقي؟ يسعدني أن تجرّبها وتشارك رابطها إذا ناسبت الشرح.
>
> https://exploreblackwhale.com/ar/black-whale/map

### 3. Introduire la traversée

[MEDXD et le départ vers le continent sombre](https://www.youtube.com/watch?v=DD4dxIucHEE) · Montrer comment passer du récit du départ à l’exploration libre depuis le navigateur.

> أهلًا، أنا صاحب مشروع Explore Black Whale. عند بداية الرحلة في ملخّصك لأرك القارة المظلمة، قد يتساءل المشاهد كيف تبدو السفينة من الداخل. أعددتُ جولة عربية ثلاثية الأبعاد تعمل في المتصفّح، يختار فيها الزائر نقطة البداية من خمسة طوابق. إذا جرّبتها ووجدتها مناسبة، هل تودّ إضافة رابط الجولة بجانب توقيت بداية الرحلة؟
>
> https://exploreblackwhale.com/ar/black-whale/tour

### 4. Illustrer le secteur royal

[AMV MAKER et les princes de Kakin](https://www.youtube.com/watch?v=5O6kYVqsc5g) · Proposer la salle du banquet comme illustration spatiale. Les distances estimées ne prouvent aucune théorie.

> مرحبًا، أنا مطوّر مشروع للمعجبين اسمه Explore Black Whale. في سياق شرحك لأمراء كاكين، هل يفيدك أن تعرض القاعة التي اجتمع فيها ضيوف حفل الانطلاق؟ هذه صفحة عربية تتيح الوقوف بين الطاولات والنظر نحو المنصّة، وتشرح كيف قدّرنا المسافات من الرسم. يمكنك إحالة المشاهدين إليها إذا استخدمتها.
>
> https://exploreblackwhale.com/ar/black-whale/tour/banquet

### 5. Demander l’avis d’une communauté de lecteurs

[Discussion sur la densité du manga dans r/SAcomics](https://www.reddit.com/r/SAcomics/comments/1i7jkj6/) · Message destiné aux modérateurs. Attendre leur réponse avant de proposer un nouveau fil. Ne pas relancer l’ancien fil avec un lien.

> السلام عليكم، أنا مطوّر موقع غير رسمي عن حرب الخلافة في هنتر. أودّ طرح نقاش عن صعوبة تتبّع الأماكن في السفينة، مع مثال من قاعة الوليمة يوضّح الفرق بين مخطط المانغا وإعادة البناء ثلاثية الأبعاد. هل تسمح قواعد المجتمع بإرفاق رابط للمثال مع توضيح أنني صاحب المشروع ووضع تنبيه للحرق؟ يسعدني إرسال معاينة لكم أولًا.

## Vérifier les liens entrants

1. Vérifier manuellement que la page publique contient un lien cliquable vers la destination annoncée. Une demande envoyée, une mention textuelle et une visite issue du domaine ne suffisent pas.
2. Conserver les vérifications dans un tableau JSON local hors du dépôt. Utiliser uniquement des URL publiques sans jeton, coordonnées ni données privées. Les exemples ci-dessous sont fictifs.
3. En cas de retrait, ajouter une entrée `removed` pour la même paire de pages. La date la plus récente l’emporte. À date égale, la dernière entrée prévaut.

```json
[
  {
    "source": "https://example.org/article",
    "target": "https://exploreblackwhale.com/ar/black-whale/tour",
    "checked": "2026-12-15",
    "status": "verified"
  }
]
```

```sh
node scripts/visibility/community-links.mjs ~/liens-verifies.json
```

Le bilan regroupe les pages vérifiées par hôte et destination sans afficher les URL sources complètes. Il ne vérifie pas automatiquement les pages et ne mesure pas leur indexation. Le journal de trafic décrit dans [les opérations de découverte](discovery-operations.md#community-links) sert à mesurer séparément les visites.
