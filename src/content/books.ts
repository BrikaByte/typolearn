import type { Book } from './types.ts'

// Public-domain excerpts only (authors dead > 70 years / published before 1929).
// To add a book: append an entry; language, author, genre and difficulty filters pick it up.
const gutenberg = (n: number) => `https://www.gutenberg.org/ebooks/${n}`
const search = (site: string, q: string) => `https://${site}/w/index.php?search=${encodeURIComponent(q)}`

export const BOOKS: Book[] = [
  {
    id: 'aesop-fables', title: "Aesop's Fables", author: 'Aesop (tr. G. F. Townsend)', year: 1867, lang: 'en',
    genre: 'Fable', difficulty: 'beginner', source: 'Project Gutenberg #21', sourceUrl: gutenberg(21),
    text: `A Hare one day ridiculed the short feet and slow pace of the Tortoise, who replied, laughing: "Though you be swift as the wind, I will beat you in a race." The Hare, believing her assertion to be simply impossible, assented to the proposal; and they agreed that the Fox should choose the course and fix the goal. On the day appointed for the race the two started together. The Tortoise never for a moment stopped, but went on with a slow but steady pace straight to the end of the course. The Hare, lying down by the wayside, fell fast asleep. At last waking up, and moving as fast as he could, he saw the Tortoise had reached the goal, and was comfortably dozing after her fatigue. Slow but steady wins the race.
A famished Fox saw some clusters of ripe black grapes hanging from a trellised vine. She resorted to all her tricks to get at them, but wearied herself in vain, for she could not reach them. At last she turned away, hiding her disappointment and saying: "The Grapes are sour, and not ripe as I thought."`,
    vocab: [
      { word: 'ridiculed', definition: 'made fun of someone in an unkind way', translations: { fr: 'se moquer de', ar: 'سَخِرَ من' }, example: 'They ridiculed his old car, until it won the race.' },
      { word: 'assented', definition: 'agreed to a proposal', translations: { fr: 'consentit', ar: 'وافق' }, example: 'The teacher assented to a short break.' },
      { word: 'steady', definition: 'regular, even and continuous', translations: { fr: 'régulier', ar: 'ثابت' }, example: 'Steady practice beats occasional effort.' },
      { word: 'famished', definition: 'extremely hungry', translations: { fr: 'affamé', ar: 'جائع جدًا' }, example: 'After the long hike we were famished.' },
    ],
    questions: [
      { q: 'Who won the race?', options: ['The Tortoise', 'The Hare', 'The Fox', 'Nobody'], answer: 0 },
      { q: 'Why did the Fox call the grapes sour?', options: ['To hide her disappointment', 'She had tasted them', 'A farmer told her', 'They were green'], answer: 0 },
    ],
  },
  {
    id: 'pride-prejudice', title: 'Pride and Prejudice', author: 'Jane Austen', year: 1813, lang: 'en',
    genre: 'Novel', difficulty: 'intermediate', source: 'Project Gutenberg #1342', sourceUrl: gutenberg(1342),
    text: `It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters. "My dear Mr. Bennet," said his lady to him one day, "have you heard that Netherfield Park is let at last?" Mr. Bennet replied that he had not. "But it is," returned she; "for Mrs. Long has just been here, and she told me all about it." Mr. Bennet made no answer. "Do you not want to know who has taken it?" cried his wife impatiently. "You want to tell me, and I have no objection to hearing it." This was invitation enough.`,
    vocab: [
      { word: 'acknowledged', definition: 'accepted or admitted as true', translations: { fr: 'reconnu', ar: 'مُعترَف به' }, example: 'Her talent was widely acknowledged by critics.' },
      { word: 'fortune', definition: 'a large amount of money or property', translations: { fr: 'fortune', ar: 'ثروة' }, example: 'He made his fortune in shipping.' },
      { word: 'neighbourhood', definition: 'the area around a place where people live', translations: { fr: 'voisinage', ar: 'حيّ' }, example: 'A new family moved into the neighbourhood.' },
      { word: 'impatiently', definition: 'in a way that shows you do not want to wait', translations: { fr: 'avec impatience', ar: 'بنفاد صبر' }, example: 'She tapped her foot impatiently.' },
    ],
    questions: [
      { q: 'What news does Mrs. Bennet bring?', options: ['Netherfield Park has been let', 'Mrs. Long is ill', 'A daughter is engaged', 'They must move house'], answer: 0 },
      { q: 'A rich single man is assumed to want…', options: ['a wife', 'a larger house', 'a business partner', 'a quiet life'], answer: 0 },
    ],
  },
  {
    id: 'alice', title: "Alice's Adventures in Wonderland", author: 'Lewis Carroll', year: 1865, lang: 'en',
    genre: 'Fantasy', difficulty: 'intermediate', source: 'Project Gutenberg #11', sourceUrl: gutenberg(11),
    text: `Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, "and what is the use of a book," thought Alice "without pictures or conversations?" So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.`,
    vocab: [
      { word: 'peeped', definition: 'looked quickly and secretly', translations: { fr: 'jeta un coup d’œil', ar: 'اختلس النظر' }, example: 'The child peeped through the keyhole.' },
      { word: 'considering', definition: 'thinking carefully about something', translations: { fr: 'réfléchissant à', ar: 'يفكّر في' }, example: 'She is considering a new job.' },
      { word: 'daisy-chain', definition: 'daisies linked together into a string', translations: { fr: 'guirlande de pâquerettes', ar: 'عقد من زهر الأقحوان' }, example: 'They spent the afternoon making a daisy-chain.' },
    ],
    questions: [
      { q: "Why was Alice bored by her sister's book?", options: ['It had no pictures or conversations', 'It was in French', 'It was too long', 'It was about rabbits'], answer: 0 },
      { q: 'What ran close by Alice?', options: ['A White Rabbit with pink eyes', 'A black cat', 'Her sister', 'A dog'], answer: 0 },
    ],
  },
  {
    id: 'sherlock-scandal', title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', year: 1892, lang: 'en',
    genre: 'Mystery', difficulty: 'advanced', source: 'Project Gutenberg #1661', sourceUrl: gutenberg(1661),
    text: `To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind.`,
    vocab: [
      { word: 'eclipses', definition: 'makes something else seem less important by comparison', translations: { fr: 'éclipse', ar: 'يطغى على' }, example: 'Her success eclipsed her brother’s.' },
      { word: 'akin', definition: 'similar in character', translations: { fr: 'semblable', ar: 'شبيه بـ' }, example: 'The feeling was akin to fear.' },
      { word: 'abhorrent', definition: 'causing strong dislike or disgust', translations: { fr: 'odieux', ar: 'بغيض' }, example: 'Cruelty is abhorrent to her.' },
      { word: 'precise', definition: 'exact and accurate', translations: { fr: 'précis', ar: 'دقيق' }, example: 'Give me the precise time.' },
    ],
    questions: [
      { q: 'Who is "the woman" to Holmes?', options: ['Irene Adler', 'Mrs. Hudson', 'Mary Morstan', 'His sister'], answer: 0 },
      { q: 'Did Holmes love her?', options: ['No, emotions were abhorrent to him', 'Yes, deeply', 'Only at first', 'The text does not say'], answer: 0 },
    ],
  },
  {
    id: 'two-cities', title: 'A Tale of Two Cities', author: 'Charles Dickens', year: 1859, lang: 'en',
    genre: 'Historical', difficulty: 'advanced', source: 'Project Gutenberg #98', sourceUrl: gutenberg(98),
    text: `It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way—in short, the period was so far like the present period, that some of its noisiest authorities insisted on its being received, for good or for evil, in the superlative degree of comparison only.`,
    vocab: [
      { word: 'epoch', definition: 'a distinct period of history', translations: { fr: 'époque', ar: 'حقبة' }, example: 'The printing press began a new epoch.' },
      { word: 'incredulity', definition: 'inability or unwillingness to believe something', translations: { fr: 'incrédulité', ar: 'عدم التصديق' }, example: 'She stared at the bill in incredulity.' },
      { word: 'despair', definition: 'complete loss of hope', translations: { fr: 'désespoir', ar: 'يأس' }, example: 'In despair, he gave up the search.' },
      { word: 'superlative', definition: 'of the highest degree or quality', translations: { fr: 'superlatif', ar: 'صيغة التفضيل' }, example: 'The reviews were full of superlatives.' },
    ],
    questions: [
      { q: 'What device drives this opening?', options: ['Pairs of opposites', 'Rhyming couplets', 'A dialogue', 'A list of dates'], answer: 0 },
      { q: 'The period was said to be like…', options: ['the present period', 'a dream', 'the far future', 'ancient Rome'], answer: 0 },
    ],
  },
  {
    id: 'moby-dick', title: 'Moby-Dick', author: 'Herman Melville', year: 1851, lang: 'en',
    genre: 'Adventure', difficulty: 'expert', source: 'Project Gutenberg #2701', sourceUrl: gutenberg(2701),
    text: `Call me Ishmael. Some years ago—never mind how long precisely—having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world. It is a way I have of driving off the spleen and regulating the circulation. Whenever I find myself growing grim about the mouth; whenever it is a damp, drizzly November in my soul; whenever I find myself involuntarily pausing before coffin warehouses, and bringing up the rear of every funeral I meet; and especially whenever my hypos get such an upper hand of me, that it requires a strong moral principle to prevent me from deliberately stepping into the street, and methodically knocking people's hats off—then, I account it high time to get to sea as soon as I can.`,
    vocab: [
      { word: 'spleen', definition: '(literary) bad temper or low spirits', translations: { fr: 'spleen, mélancolie', ar: 'الكآبة' }, example: 'He walked off his spleen along the shore.' },
      { word: 'drizzly', definition: 'with light, fine rain', translations: { fr: 'bruineux', ar: 'ذو رذاذ' }, example: 'A drizzly morning kept everyone indoors.' },
      { word: 'involuntarily', definition: 'without meaning to', translations: { fr: 'involontairement', ar: 'لا إراديًا' }, example: 'She laughed involuntarily.' },
      { word: 'hypos', definition: '(archaic) fits of gloom, from "hypochondria"', translations: { fr: 'idées noires', ar: 'السوداوية' }, example: 'When the hypos came, he went to sea.' },
    ],
    questions: [
      { q: 'What does the narrator do when gloomy?', options: ['Goes to sea', 'Sees a doctor', 'Writes letters', 'Stays in bed'], answer: 0 },
      { q: 'What should we call the narrator?', options: ['Ishmael', 'Ahab', 'Queequeg', 'Starbuck'], answer: 0 },
    ],
  },
  {
    id: 'cigale-fourmi', title: 'La Cigale et la Fourmi', author: 'Jean de La Fontaine', year: 1668, lang: 'fr',
    genre: 'Fable', difficulty: 'beginner', source: 'Fables, livre I — Wikisource', sourceUrl: search('fr.wikisource.org', 'La Cigale et la Fourmi'),
    text: `La Cigale, ayant chanté
Tout l'été,
Se trouva fort dépourvue
Quand la bise fut venue :
Pas un seul petit morceau
De mouche ou de vermisseau.
Elle alla crier famine
Chez la Fourmi sa voisine,
La priant de lui prêter
Quelque grain pour subsister
Jusqu'à la saison nouvelle.
« Je vous paierai, lui dit-elle,
Avant l'août, foi d'animal,
Intérêt et principal. »
La Fourmi n'est pas prêteuse :
C'est là son moindre défaut.
« Que faisiez-vous au temps chaud ?
Dit-elle à cette emprunteuse.
— Nuit et jour à tout venant
Je chantais, ne vous déplaise.
— Vous chantiez ? j'en suis fort aise.
Eh bien ! dansez maintenant. »`,
    vocab: [
      { word: 'dépourvue', definition: "qui manque de l'essentiel", translations: { en: 'destitute, lacking', ar: 'مُعدَمة' }, example: 'Elle se trouva dépourvue de tout.' },
      { word: 'bise', definition: 'vent froid soufflant du nord', translations: { en: 'cold north wind', ar: 'ريح الشمال الباردة' }, example: 'La bise soufflait sur la plaine.' },
      { word: 'subsister', definition: 'continuer à vivre, se nourrir', translations: { en: 'to subsist, survive', ar: 'يقتات' }, example: 'Ils avaient à peine de quoi subsister.' },
      { word: 'prêteuse', definition: 'qui prête volontiers', translations: { en: 'lender', ar: 'مُقرِضة' }, example: "Ma voisine n'est pas prêteuse." },
    ],
    questions: [
      { q: "Que faisait la Cigale pendant l'été ?", options: ['Elle chantait', 'Elle travaillait', 'Elle dormait', 'Elle voyageait'], answer: 0 },
      { q: 'Que répond la Fourmi à la fin ?', options: ['« Dansez maintenant. »', '« Voici du grain. »', '« Revenez demain. »', '« Chantons ensemble. »'], answer: 0 },
    ],
  },
  {
    id: 'vingt-mille-lieues', title: 'Vingt mille lieues sous les mers', author: 'Jules Verne', year: 1870, lang: 'fr',
    genre: 'Adventure', difficulty: 'intermediate', source: 'Wikisource', sourceUrl: search('fr.wikisource.org', 'Vingt mille lieues sous les mers'),
    text: `L'année 1866 fut marquée par un événement bizarre, un phénomène inexpliqué et inexplicable que personne n'a sans doute oublié. Sans parler des rumeurs qui agitaient les populations des ports et surexcitaient l'esprit public à l'intérieur des continents, les gens de mer furent particulièrement émus.`,
    vocab: [
      { word: 'bizarre', definition: 'étrange, inhabituel', translations: { en: 'strange', ar: 'غريب' }, example: 'Un bruit bizarre venait de la cave.' },
      { word: 'inexplicable', definition: "qu'on ne peut pas expliquer", translations: { en: 'inexplicable', ar: 'لا يمكن تفسيره' }, example: 'Sa disparition reste inexplicable.' },
      { word: 'surexcitaient', definition: "excitaient à l'extrême", translations: { en: 'overexcited', ar: 'أثارت بشدّة' }, example: 'Les rumeurs surexcitaient la ville.' },
      { word: 'émus', definition: 'troublés par une émotion', translations: { en: 'stirred, moved', ar: 'متأثّرون' }, example: 'Les marins furent émus par la nouvelle.' },
    ],
    questions: [
      { q: "En quelle année se passe l'événement ?", options: ['1866', '1815', '1900', '1870'], answer: 0 },
      { q: 'Qui fut particulièrement ému ?', options: ['Les gens de mer', 'Les enfants', 'Les savants', 'Le roi'], answer: 0 },
    ],
  },
  {
    id: 'miserables', title: 'Les Misérables', author: 'Victor Hugo', year: 1862, lang: 'fr',
    genre: 'Novel', difficulty: 'advanced', source: 'Wikisource', sourceUrl: search('fr.wikisource.org', 'Les Misérables'),
    text: `En 1815, M. Charles-François-Bienvenu Myriel était évêque de Digne. C'était un vieillard d'environ soixante-quinze ans ; il occupait le siège de Digne depuis 1806. Quoique ce détail ne touche en aucune manière au fond même de ce que nous avons à raconter, il n'est peut-être pas inutile, ne fût-ce que pour être exact en tout, d'indiquer ici les bruits et les propos qui avaient couru sur son compte au moment où il était arrivé dans le diocèse.`,
    vocab: [
      { word: 'évêque', definition: 'prélat qui dirige un diocèse', translations: { en: 'bishop', ar: 'أسقف' }, example: "L'évêque accueillit le voyageur." },
      { word: 'vieillard', definition: 'homme très âgé', translations: { en: 'old man', ar: 'شيخ' }, example: 'Le vieillard marchait lentement.' },
      { word: 'propos', definition: 'paroles échangées, discours', translations: { en: 'remarks, talk', ar: 'أقوال' }, example: 'Ses propos furent mal compris.' },
      { word: 'diocèse', definition: "territoire placé sous l'autorité d'un évêque", translations: { en: 'diocese', ar: 'أبرشية' }, example: 'Il visita toutes les églises du diocèse.' },
    ],
    questions: [
      { q: 'Quelle fonction occupe M. Myriel en 1815 ?', options: ['Évêque de Digne', 'Maire de Digne', 'Juge à Paris', 'Soldat'], answer: 0 },
      { q: 'Quel âge a-t-il environ ?', options: ['Soixante-quinze ans', 'Quarante ans', 'Cinquante ans', 'Quatre-vingt-dix ans'], answer: 0 },
    ],
  },
  {
    id: 'swann', title: 'Du côté de chez Swann', author: 'Marcel Proust', year: 1913, lang: 'fr',
    genre: 'Novel', difficulty: 'expert', source: 'Wikisource', sourceUrl: search('fr.wikisource.org', 'Du côté de chez Swann'),
    text: `Longtemps, je me suis couché de bonne heure. Parfois, à peine ma bougie éteinte, mes yeux se fermaient si vite que je n'avais pas le temps de me dire : « Je m'endors. » Et, une demi-heure après, la pensée qu'il était temps de chercher le sommeil m'éveillait ; je voulais poser le volume que je croyais avoir encore dans les mains et souffler ma lumière ; je n'avais pas cessé en dormant de faire des réflexions sur ce que je venais de lire, mais ces réflexions avaient pris un tour un peu particulier ; il me semblait que j'étais moi-même ce dont parlait l'ouvrage : une église, un quatuor, la rivalité de François Ier et de Charles Quint.`,
    vocab: [
      { word: 'bougie', definition: 'cylindre de cire muni d’une mèche', translations: { en: 'candle', ar: 'شمعة' }, example: 'Elle alluma une bougie.' },
      { word: 'sommeil', definition: "état de repos pendant lequel on dort", translations: { en: 'sleep', ar: 'نوم' }, example: 'Le sommeil tardait à venir.' },
      { word: 'quatuor', definition: 'œuvre musicale pour quatre instruments', translations: { en: 'quartet', ar: 'رباعية موسيقية' }, example: 'Ils jouèrent un quatuor de Beethoven.' },
      { word: 'rivalité', definition: 'concurrence entre deux personnes ou groupes', translations: { en: 'rivalry', ar: 'تنافس' }, example: 'La rivalité entre les deux rois dura des années.' },
    ],
    questions: [
      { q: 'Que fait le narrateur depuis longtemps ?', options: ['Il se couche de bonne heure', 'Il voyage beaucoup', 'Il écrit des lettres', 'Il travaille la nuit'], answer: 0 },
      { q: 'En dormant, le narrateur croit être…', options: ['ce dont parlait le livre', 'un autre homme', 'un enfant', 'un roi'], answer: 0 },
    ],
  },
  {
    id: 'arabic-proverbs', title: 'أمثال عربية', author: 'تراث شعبي', year: 0, lang: 'ar',
    genre: 'Proverbs', difficulty: 'beginner', source: 'Traditional proverbs (public domain)', sourceUrl: search('ar.wikisource.org', 'أمثال عربية'),
    text: `الوقت كالسيف إن لم تقطعه قطعك. من جدّ وجد، ومن زرع حصد. العلم في الصغر كالنقش على الحجر. الصديق وقت الضيق. القناعة كنز لا يفنى. خير الكلام ما قلّ ودلّ. في التأني السلامة، وفي العجلة الندامة. ربّ أخ لك لم تلده أمك. لكل جواد كبوة.`,
    vocab: [
      { word: 'جدّ', definition: 'اجتهد وعمل بعزم', translations: { en: 'worked hard', fr: "s'appliqua" }, example: 'جدّ الطالب في دراسته فنجح.' },
      { word: 'القناعة', definition: 'الرضا بما يملكه الإنسان', translations: { en: 'contentment', fr: 'le contentement' }, example: 'القناعة تجعل الحياة أبسط.' },
      { word: 'التأني', definition: 'التمهّل وعدم الاستعجال', translations: { en: 'patience, deliberation', fr: 'la patience' }, example: 'التأني في القرار يجنّبك الخطأ.' },
      { word: 'كبوة', definition: 'سقطة أو عثرة', translations: { en: 'a stumble', fr: 'un faux pas' }, example: 'لكل جواد كبوة، فلا تيأس.' },
    ],
    questions: [
      { q: 'بماذا يُشبَّه الوقت في المثل؟', options: ['بالسيف', 'بالكنز', 'بالحجر', 'بالجواد'], answer: 0 },
      { q: 'ما الذي وُصف بأنه كنز لا يفنى؟', options: ['القناعة', 'العلم', 'الصديق', 'الوقت'], answer: 0 },
    ],
  },
  {
    id: 'shawqi', title: 'مختارات من الشوقيات', author: 'أحمد شوقي', year: 1898, lang: 'ar',
    genre: 'Poetry', difficulty: 'intermediate', source: 'الشوقيات — Wikisource', sourceUrl: search('ar.wikisource.org', 'أحمد شوقي'),
    text: `قُم لِلمُعَلِّمِ وَفِّهِ التَبجيلا، كادَ المُعَلِّمُ أَن يَكونَ رَسولا. أَعَلِمتَ أَشرَفَ أَو أَجَلَّ مِنَ الَّذي، يَبني وَيُنشِئُ أَنفُسًا وَعُقولا. وَما نَيلُ المَطالِبِ بِالتَمَنّي، وَلَكِن تُؤخَذُ الدُنيا غِلابا. وَإِنَّما الأُمَمُ الأَخلاقُ ما بَقِيَت، فَإِن هُمُ ذَهَبَت أَخلاقُهُم ذَهَبوا.`,
    vocab: [
      { word: 'التبجيل', definition: 'التعظيم والاحترام الشديد', translations: { en: 'reverence', fr: 'la vénération' }, example: 'يستحق المعلم التبجيل.' },
      { word: 'ينشئ', definition: 'يُربّي ويُكوّن', translations: { en: 'raises, forms', fr: 'forme, élève' }, example: 'تنشئ المدرسة أجيالًا واعية.' },
      { word: 'غلابا', definition: 'بالمغالبة والجهد', translations: { en: 'by struggle', fr: 'par la lutte' }, example: 'تؤخذ الدنيا غلابا لا بالتمني.' },
    ],
    questions: [
      { q: 'بماذا يوصي الشاعر تجاه المعلم؟', options: ['القيام له وتبجيله', 'الابتعاد عنه', 'مجادلته', 'تقليده'], answer: 0 },
      { q: 'كيف تُنال المطالب بحسب الشاعر؟', options: ['بالجهد والمغالبة', 'بالتمني', 'بالحظ', 'بالانتظار'], answer: 0 },
    ],
  },
  {
    id: 'gibran-wings', title: 'الأجنحة المتكسرة', author: 'جبران خليل جبران', year: 1912, lang: 'ar',
    genre: 'Novel', difficulty: 'advanced', source: 'Wikisource', sourceUrl: search('ar.wikisource.org', 'الأجنحة المتكسرة'),
    text: `كنت في الثامنة عشرة من عمري عندما فتح الحب عينيّ بأشعته السحرية، ولمس نفسي لأول مرة بأصابعه النارية، وكانت سلمى كرامة المرأة الأولى التي أيقظت روحي بمحاسنها، ومشت أمامي إلى جنة العواطف العلوية حيث تمر الأيام كالأحلام وتنقضي الليالي كالأعراس.`,
    vocab: [
      { word: 'السحرية', definition: 'المنسوبة إلى السحر، الفاتنة', translations: { en: 'magical', fr: 'magique' }, example: 'للموسيقى قوة سحرية.' },
      { word: 'محاسن', definition: 'صفات الجمال والفضل', translations: { en: 'charms, virtues', fr: 'les charmes' }, example: 'تحدّث عن محاسن المدينة.' },
      { word: 'العلوية', definition: 'السامية الرفيعة', translations: { en: 'lofty, heavenly', fr: 'céleste' }, example: 'سمت روحه إلى عوالم علوية.' },
      { word: 'تنقضي', definition: 'تمضي وتنتهي', translations: { en: 'pass, come to an end', fr: "s'écoulent" }, example: 'تنقضي العطلة بسرعة.' },
    ],
    questions: [
      { q: 'كم كان عمر الراوي حين عرف الحب؟', options: ['ثماني عشرة سنة', 'عشرون سنة', 'خمس عشرة سنة', 'ثلاثون سنة'], answer: 0 },
      { q: 'من التي أيقظت روحه؟', options: ['سلمى كرامة', 'ليلى', 'أمه', 'أخته'], answer: 0 },
    ],
  },
  {
    id: 'mutanabbi', title: 'من ديوان المتنبي', author: 'أبو الطيب المتنبي', year: 960, lang: 'ar',
    genre: 'Poetry', difficulty: 'expert', source: 'ديوان المتنبي — Wikisource', sourceUrl: search('ar.wikisource.org', 'المتنبي'),
    text: `الخَيلُ وَاللَيلُ وَالبَيداءُ تَعرِفُني، وَالسَيفُ وَالرُمحُ وَالقِرطاسُ وَالقَلَمُ. أَنا الَّذي نَظَرَ الأَعمى إِلى أَدَبي، وَأَسمَعَت كَلِماتي مَن بِهِ صَمَمُ. إِذا غامَرتَ في شَرَفٍ مَرومِ، فَلا تَقنَع بِما دونَ النُجومِ. عَلى قَدرِ أَهلِ العَزمِ تَأتي العَزائِمُ، وَتَأتي عَلى قَدرِ الكِرامِ المَكارِمُ. ما كُلُّ ما يَتَمَنّى المَرءُ يُدرِكُهُ، تَجري الرِياحُ بِما لا تَشتَهي السُفُنُ.`,
    vocab: [
      { word: 'البيداء', definition: 'الصحراء الواسعة', translations: { en: 'the desert', fr: 'le désert' }, example: 'قطع المسافر البيداء على ناقته.' },
      { word: 'القرطاس', definition: 'الورق الذي يُكتب عليه', translations: { en: 'paper, parchment', fr: 'le parchemin' }, example: 'كتب الشاعر قصيدته على القرطاس.' },
      { word: 'مروم', definition: 'مطلوب مرغوب فيه', translations: { en: 'sought-after', fr: 'convoité' }, example: 'المجد هدف مروم.' },
      { word: 'العزائم', definition: 'الإرادات القوية الماضية', translations: { en: 'resolve, determination', fr: 'les résolutions' }, example: 'بالعزائم تتحقق الأحلام.' },
    ],
    questions: [
      { q: 'بماذا ينصح الشاعر من يغامر في طلب الشرف؟', options: ['ألا يقنع بما دون النجوم', 'أن يعود سريعًا', 'أن يطلب المال', 'أن يستشير الناس'], answer: 0 },
      { q: 'ما معنى «تجري الرياح بما لا تشتهي السفن»؟', options: ['لا ينال المرء كل ما يتمناه', 'البحر خطير', 'السفن سريعة', 'الرياح تساعد البحارة'], answer: 0 },
    ],
  },
  {
    id: 'quijote', title: 'Don Quijote de la Mancha', author: 'Miguel de Cervantes', year: 1605, lang: 'es',
    genre: 'Novel', difficulty: 'advanced', source: 'Project Gutenberg #2000', sourceUrl: gutenberg(2000),
    text: `En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor. Una olla de algo más vaca que carnero, salpicón las más noches, duelos y quebrantos los sábados, lantejas los viernes, algún palomino de añadidura los domingos, consumían las tres partes de su hacienda.`,
    vocab: [
      { word: 'hidalgo', definition: 'noble de categoría inferior', translations: { en: 'minor nobleman', fr: 'gentilhomme', ar: 'نبيل من الطبقة الدنيا' }, example: 'El hidalgo vivía con modestia.' },
      { word: 'rocín', definition: 'caballo de mala traza, flaco', translations: { en: 'nag, worn-out horse', fr: 'rosse', ar: 'حصان هزيل' }, example: 'Montaba un rocín viejo.' },
      { word: 'adarga', definition: 'escudo de cuero, ovalado', translations: { en: 'leather shield', fr: 'bouclier de cuir', ar: 'ترس جلدي' }, example: 'Colgó la adarga en la pared.' },
      { word: 'hacienda', definition: 'conjunto de bienes y riquezas', translations: { en: 'wealth, estate', fr: 'biens, fortune', ar: 'ثروة' }, example: 'Gastó toda su hacienda en libros.' },
    ],
    questions: [
      { q: '¿Dónde vivía el hidalgo?', options: ['En un lugar de la Mancha', 'En Madrid', 'En Sevilla', 'En el mar'], answer: 0 },
      { q: '¿Qué comía los viernes?', options: ['Lantejas', 'Palomino', 'Salpicón', 'Duelos y quebrantos'], answer: 0 },
    ],
  },
  {
    id: 'verwandlung', title: 'Die Verwandlung', author: 'Franz Kafka', year: 1915, lang: 'de',
    genre: 'Novella', difficulty: 'expert', source: 'Project Gutenberg #22367', sourceUrl: gutenberg(22367),
    text: `Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt. Er lag auf seinem panzerartig harten Rücken und sah, wenn er den Kopf ein wenig hob, seinen gewölbten, braunen, von bogenförmigen Versteifungen geteilten Bauch, auf dessen Höhe sich die Bettdecke, zum gänzlichen Niedergleiten bereit, kaum noch erhalten konnte. Seine vielen, im Vergleich zu seinem sonstigen Umfang kläglich dünnen Beine flimmerten ihm hilflos vor den Augen.`,
    vocab: [
      { word: 'Ungeziefer', definition: 'schädliche Insekten oder Kleintiere', translations: { en: 'vermin', fr: 'vermine', ar: 'هوام' }, example: 'Im Keller gab es Ungeziefer.' },
      { word: 'panzerartig', definition: 'hart wie ein Panzer', translations: { en: 'armour-like', fr: 'comme une cuirasse', ar: 'كالدرع' }, example: 'Der Käfer hat einen panzerartigen Rücken.' },
      { word: 'gewölbt', definition: 'nach außen gebogen', translations: { en: 'domed, arched', fr: 'bombé', ar: 'مقوّس' }, example: 'Die Decke ist gewölbt.' },
      { word: 'kläglich', definition: 'jämmerlich, erbärmlich', translations: { en: 'pitiful(ly)', fr: 'pitoyablement', ar: 'بشكل يُرثى له' }, example: 'Der Versuch scheiterte kläglich.' },
    ],
    questions: [
      { q: 'Was ist mit Gregor Samsa passiert?', options: ['Er wurde in ein Ungeziefer verwandelt', 'Er hat verschlafen', 'Er wurde krank', 'Er verlor seine Arbeit'], answer: 0 },
      { q: 'Wie sind seine Beine?', options: ['Kläglich dünn', 'Lang und stark', 'Gebrochen', 'Unsichtbar'], answer: 0 },
    ],
  },
  {
    id: 'treasure-island', title: 'Treasure Island', author: 'Robert Louis Stevenson', year: 1883, lang: 'en',
    genre: 'Adventure', difficulty: 'intermediate', source: 'Project Gutenberg #120', sourceUrl: gutenberg(120),
    text: `I remember him as if it were yesterday, as he came plodding to the inn door, his sea-chest following behind him in a hand-barrow—a tall, strong, heavy, nut-brown man, his tarry pigtail falling over the shoulder of his soiled blue coat, his hands ragged and scarred, with black, broken nails, and the sabre cut across one cheek, a dirty, livid white. I remember him looking round the cove and whistling to himself as he did so, and then breaking out in that old sea-song that he sang so often afterwards: "Fifteen men on the dead man's chest—Yo-ho-ho, and a bottle of rum!" in the high, old tottering voice that seemed to have been tuned and broken at the capstan bars.`,
    vocab: [
      { word: 'plodding', definition: 'walking slowly and heavily', translations: { fr: 'marchant d’un pas lourd', ar: 'يمشي بتثاقل' }, example: 'We were plodding through deep snow.' },
      { word: 'soiled', definition: 'dirty, stained', translations: { fr: 'souillé', ar: 'متّسخ' }, example: 'He wiped his soiled hands on a rag.' },
      { word: 'cove', definition: 'a small sheltered bay', translations: { fr: 'crique', ar: 'خليج صغير' }, example: 'The boat was hidden in a quiet cove.' },
      { word: 'tottering', definition: 'shaky, about to give way', translations: { fr: 'chevrotant', ar: 'مرتعش' }, example: 'The tottering fence fell in the storm.' },
    ],
    questions: [
      { q: 'What followed the man in a hand-barrow?', options: ['His sea-chest', 'A barrel of rum', 'A parrot', 'A map'], answer: 0 },
      { q: 'What mark did he have on his cheek?', options: ['A sabre cut', 'A tattoo', 'A burn', 'A birthmark'], answer: 0 },
    ],
  },
  {
    id: 'frankenstein', title: 'Frankenstein', author: 'Mary Shelley', year: 1818, lang: 'en',
    genre: 'Novel', difficulty: 'expert', source: 'Project Gutenberg #84', sourceUrl: gutenberg(84),
    text: `It was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet. It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs.
How can I describe my emotions at this catastrophe, or how delineate the wretch whom with such infinite pains and care I had endeavoured to form?`,
    vocab: [
      { word: 'dreary', definition: 'dull, dark and depressing', translations: { fr: 'lugubre', ar: 'كئيب' }, example: 'It rained all through that dreary week.' },
      { word: 'toils', definition: 'long, hard work', translations: { fr: 'labeurs', ar: 'مشاقّ' }, example: 'She rested at last from her toils.' },
      { word: 'infuse', definition: 'to fill something with a quality', translations: { fr: 'insuffler', ar: 'يبثّ' }, example: 'A good teacher can infuse a class with energy.' },
      { word: 'delineate', definition: 'to describe precisely', translations: { fr: 'dépeindre', ar: 'يصف بدقّة' }, example: 'The report delineates each step.' },
    ],
    questions: [
      { q: 'What was the first sign that the creature was alive?', options: ['Its dull yellow eye opened', 'It spoke', 'It stood up', 'It cried out'], answer: 0 },
      { q: 'What was the weather like?', options: ['Rainy', 'Snowy', 'Clear', 'Windy and dry'], answer: 0 },
    ],
  },
  {
    id: 'raven', title: 'The Raven', author: 'Edgar Allan Poe', year: 1845, lang: 'en',
    genre: 'Poetry', difficulty: 'advanced', source: 'Project Gutenberg #1065', sourceUrl: gutenberg(1065),
    text: `Once upon a midnight dreary, while I pondered, weak and weary,
Over many a quaint and curious volume of forgotten lore—
While I nodded, nearly napping, suddenly there came a tapping,
As of some one gently rapping, rapping at my chamber door.
"'Tis some visiter," I muttered, "tapping at my chamber door—
Only this and nothing more."
Ah, distinctly I remember it was in the bleak December,
And each separate dying ember wrought its ghost upon the floor.
Eagerly I wished the morrow;—vainly I had sought to borrow
From my books surcease of sorrow—sorrow for the lost Lenore—
For the rare and radiant maiden whom the angels name Lenore—
Nameless here for evermore.`,
    vocab: [
      { word: 'pondered', definition: 'thought about something carefully', translations: { fr: 'méditait', ar: 'تأمّل' }, example: 'She pondered the question for a day.' },
      { word: 'quaint', definition: 'attractively odd and old-fashioned', translations: { fr: 'pittoresque', ar: 'طريف عتيق' }, example: 'They stayed in a quaint little village.' },
      { word: 'lore', definition: 'traditional knowledge and stories', translations: { fr: 'savoir ancien', ar: 'معارف قديمة' }, example: 'Sailors have their own lore about storms.' },
      { word: 'surcease', definition: 'an end or a pause (old word)', translations: { fr: 'répit', ar: 'انقطاع' }, example: 'He found no surcease of worry.' },
    ],
    questions: [
      { q: 'What interrupted the narrator?', options: ['A tapping at his door', 'A scream', 'Thunder', 'A falling book'], answer: 0 },
      { q: 'Whom does the narrator miss?', options: ['Lenore', 'His brother', 'An old teacher', 'The raven'], answer: 0 },
    ],
  },
  {
    id: 'chanson-automne', title: 'Chanson d’automne', author: 'Paul Verlaine', year: 1866, lang: 'fr',
    genre: 'Poetry', difficulty: 'beginner', source: 'Poèmes saturniens — Wikisource', sourceUrl: search('fr.wikisource.org', 'Chanson d’automne Verlaine'),
    text: `Les sanglots longs
Des violons
De l'automne
Blessent mon cœur
D'une langueur
Monotone.
Tout suffocant
Et blême, quand
Sonne l'heure,
Je me souviens
Des jours anciens
Et je pleure ;
Et je m'en vais
Au vent mauvais
Qui m'emporte
Deçà, delà,
Pareil à la
Feuille morte.`,
    vocab: [
      { word: 'sanglots', definition: 'respiration saccadée de quelqu’un qui pleure', translations: { en: 'sobs', ar: 'شهقات البكاء' }, example: 'On entendait ses sanglots derrière la porte.' },
      { word: 'langueur', definition: 'tristesse douce et rêveuse, manque d’énergie', translations: { en: 'languor', ar: 'فتور' }, example: 'La chaleur le plongeait dans la langueur.' },
      { word: 'blême', definition: 'très pâle', translations: { en: 'deathly pale', ar: 'شاحب' }, example: 'Il devint blême en lisant la lettre.' },
    ],
    questions: [
      { q: 'À quoi le poète se compare-t-il ?', options: ['À une feuille morte', 'À un violon', 'À un oiseau', 'À un nuage'], answer: 0 },
      { q: 'Que fait le poète quand sonne l’heure ?', options: ['Il se souvient et pleure', 'Il s’endort', 'Il chante', 'Il écrit'], answer: 0 },
    ],
  },
  {
    id: 'candide', title: 'Candide', author: 'Voltaire', year: 1759, lang: 'fr',
    genre: 'Novella', difficulty: 'intermediate', source: 'Project Gutenberg #4650', sourceUrl: gutenberg(4650),
    text: `Monsieur le baron était un des plus puissants seigneurs de la Westphalie, car son château avait une porte et des fenêtres. Sa grande salle même était ornée d'une tapisserie. Tous les chiens de ses basses-cours composaient une meute dans le besoin ; ses palefreniers étaient ses piqueurs ; le vicaire du village était son grand aumônier. Ils l'appelaient tous monseigneur, et ils riaient quand il faisait des contes.
Pangloss enseignait la métaphysico-théologo-cosmolonigologie. Il prouvait admirablement qu'il n'y a point d'effet sans cause, et que, dans ce meilleur des mondes possibles, le château de monseigneur le baron était le plus beau des châteaux, et madame la meilleure des baronnes possibles.`,
    vocab: [
      { word: 'meute', definition: 'troupe de chiens dressés pour la chasse', translations: { en: 'pack of hounds', ar: 'قطيع كلاب الصيد' }, example: 'La meute suivait la trace du cerf.' },
      { word: 'palefreniers', definition: 'personnes qui soignent les chevaux', translations: { en: 'grooms, stable hands', ar: 'سُوّاس الخيل' }, example: 'Les palefreniers brossent les chevaux.' },
      { word: 'aumônier', definition: 'prêtre attaché à une maison ou à une institution', translations: { en: 'chaplain', ar: 'قسّ خاص' }, example: 'L’aumônier de l’hôpital rend visite aux malades.' },
    ],
    questions: [
      { q: 'Pourquoi le baron passe-t-il pour puissant ?', options: ['Son château a une porte et des fenêtres', 'Il a une grande armée', 'Il est très riche', 'Il est l’ami du roi'], answer: 0 },
      { q: 'Que prouvait Pangloss ?', options: ['Qu’il n’y a point d’effet sans cause', 'Que la Terre est ronde', 'Que le baron est pauvre', 'Que le monde est mauvais'], answer: 0 },
    ],
  },
  {
    id: 'kalila', title: 'كليلة ودمنة: الحمامة المطوقة', author: 'عبد الله بن المقفع', year: 750, lang: 'ar',
    genre: 'Fable', difficulty: 'intermediate', source: 'كليلة ودمنة — Wikisource', sourceUrl: search('ar.wikisource.org', 'كليلة ودمنة باب الحمامة المطوقة'),
    text: `ثم إن الصياد نصب شبكته، ونثر عليها الحب، وكمن قريبا منها، فلم يلبث إلا قليلا، حتى مرت به حمامة يقال لها المطوقة، وكانت سيدة الحمام ومعها حمام كثير؛ فعميت هي وصواحبها عن الشرك، فوقعن على الحب يلتقطنه فعلقن في الشبكة كلهن؛ وأقبل الصياد فرحا مسرورا. فجعلت كل حمامة تضطرب في حبائلها وتلتمس الخلاص لنفسها. قالت المطوقة: لا تخاذلن في المعالجة ولا تكن نفس إحداكن أهم إليها من نفس صاحبتها؛ ولكن نتعاون جميعا فنقلع الشبكة فينجو بعضنا ببعض؛ فأقلعن الشبكة جميعهن بتعاونهن، وعلون في الجو.`,
    vocab: [
      { word: 'كمن', definition: 'اختبأ منتظرًا', translations: { en: 'lay in wait', fr: 's’embusqua' }, example: 'كمن القط قرب جحر الفأر.' },
      { word: 'الشرك', definition: 'الفخ الذي يُصاد به', translations: { en: 'the snare', fr: 'le piège' }, example: 'وقع الطائر في الشرك.' },
      { word: 'تلتمس', definition: 'تطلب وتبحث عن', translations: { en: 'seeks', fr: 'cherche' }, example: 'تلتمس الأم العذر لولدها.' },
      { word: 'تخاذلن', definition: 'ترك بعضهن نصرة بعض', translations: { en: 'let one another down', fr: 'se faire défaut' }, example: 'لو تخاذلن لما نجون من الصياد.' },
    ],
    questions: [
      { q: 'كيف نجا الحمام من الصياد؟', options: ['تعاون على قلع الشبكة وطار بها', 'ساعده الغراب', 'قطع الصياد الشبكة', 'أكل الحب وانصرف'], answer: 0 },
      { q: 'من كانت المطوقة؟', options: ['سيدة الحمام', 'زوجة الصياد', 'صديقة الصياد', 'أصغر الحمام'], answer: 0 },
    ],
  },
  {
    id: 'zorra-uvas', title: 'La zorra y las uvas', author: 'Félix María de Samaniego', year: 1781, lang: 'es',
    genre: 'Fable', difficulty: 'beginner', source: 'Fábulas — Wikisource', sourceUrl: search('es.wikisource.org', 'La zorra y las uvas Samaniego'),
    text: `Es voz común que a más del mediodía
En ayunas la zorra iba cazando.
Halla una parra; quédase mirando
De la alta vid el fruto que pendía.
Causábale mil ansias y congojas
No alcanzar a las uvas con la garra,
Al mostrar a sus dientes la alta parra
Negros racimos entre verdes hojas.
Miró, saltó y anduvo en probaduras;
Pero vio el imposible ya de fijo.
Entonces fue cuando la zorra dijo:
"No las quiero comer. No están maduras."`,
    vocab: [
      { word: 'parra', definition: 'vid que crece hacia lo alto, apoyada en un soporte', translations: { en: 'climbing vine', fr: 'treille', ar: 'دالية العنب' }, example: 'Comimos a la sombra de la parra.' },
      { word: 'congojas', definition: 'angustias, penas', translations: { en: 'anguish', fr: 'angoisses', ar: 'كروب' }, example: 'Me contó todas sus congojas.' },
      { word: 'racimos', definition: 'conjuntos de uvas unidas por un mismo tallo', translations: { en: 'bunches', fr: 'grappes', ar: 'عناقيد' }, example: 'Cortamos dos racimos de uvas.' },
      { word: 'maduras', definition: 'listas para comer', translations: { en: 'ripe', fr: 'mûres', ar: 'ناضجة' }, example: 'Las peras ya están maduras.' },
    ],
    questions: [
      { q: '¿Por qué dice la zorra que las uvas no están maduras?', options: ['Porque no puede alcanzarlas', 'Porque las ha probado', 'Porque son verdes', 'Porque no le gustan'], answer: 0 },
      { q: '¿De qué color son los racimos?', options: ['Negros', 'Verdes', 'Rojos', 'Blancos'], answer: 0 },
    ],
  },
  {
    id: 'golondrinas', title: 'Volverán las oscuras golondrinas', author: 'Gustavo Adolfo Bécquer', year: 1871, lang: 'es',
    genre: 'Poetry', difficulty: 'intermediate', source: 'Rimas, LIII — Wikisource', sourceUrl: search('es.wikisource.org', 'Volverán las oscuras golondrinas'),
    text: `Volverán las oscuras golondrinas
En tu balcón sus nidos a colgar,
Y otra vez con el ala a sus cristales
Jugando llamarán.
Pero aquellas que el vuelo refrenaban
Tu hermosura y mi dicha a contemplar,
Aquellas que aprendieron nuestros nombres...
Esas... ¡no volverán!
Volverán las tupidas madreselvas
De tu jardín las tapias a escalar,
Y otra vez a la tarde, aún más hermosas,
Sus flores se abrirán;
Pero aquellas cuajadas de rocío
Cuyas gotas mirábamos temblar
Y caer, como lágrimas del día...
Esas... ¡no volverán!`,
    vocab: [
      { word: 'golondrinas', definition: 'pájaros migratorios de cola en horquilla', translations: { en: 'swallows', fr: 'hirondelles', ar: 'طيور السنونو' }, example: 'Las golondrinas vuelven en primavera.' },
      { word: 'dicha', definition: 'felicidad', translations: { en: 'happiness', fr: 'bonheur', ar: 'سعادة' }, example: 'Fue una dicha volver a verte.' },
      { word: 'tupidas', definition: 'densas, espesas', translations: { en: 'dense', fr: 'touffues', ar: 'كثيفة' }, example: 'Caminaron entre tupidas zarzas.' },
      { word: 'rocío', definition: 'gotas de agua que cubren las plantas al amanecer', translations: { en: 'dew', fr: 'rosée', ar: 'ندى' }, example: 'La hierba estaba mojada de rocío.' },
    ],
    questions: [
      { q: '¿Qué golondrinas no volverán?', options: ['Las que aprendieron nuestros nombres', 'Las más jóvenes', 'Las que vuelan de noche', 'Ninguna volverá'], answer: 0 },
      { q: '¿Con qué compara el poeta las gotas de rocío?', options: ['Con lágrimas del día', 'Con perlas', 'Con estrellas', 'Con cristales'], answer: 0 },
    ],
  },
  {
    id: 'lazarillo', title: 'Lazarillo de Tormes', author: 'Anónimo', year: 1554, lang: 'es',
    genre: 'Novella', difficulty: 'expert', source: 'Project Gutenberg #320', sourceUrl: gutenberg(320),
    text: `Usaba poner cabe sí un jarrillo de vino cuando comíamos, y yo muy de presto le asía y daba un par de besos callados y tornábale a su lugar. Mas turóme poco, que en los tragos conocía la falta, y por reservar su vino a salvo nunca después desamparaba el jarro, antes lo tenía por el asa asido; mas no había piedra imán que así trajese a sí como yo con una paja larga de centeno, que para aquel menester tenía hecha, la cual metiéndola en la boca del jarro, chupando el vino lo dejaba a buenas noches.`,
    vocab: [
      { word: 'cabe', definition: 'cerca de, junto a (antiguo)', translations: { en: 'beside (archaic)', fr: 'auprès de (archaïque)', ar: 'بجانب' }, example: 'Se sentó cabe la lumbre.' },
      { word: 'asía', definition: 'agarraba, cogía con la mano', translations: { en: 'grabbed', fr: 'saisissait', ar: 'كان يمسك' }, example: 'El niño se asía a la mano de su madre.' },
      { word: 'centeno', definition: 'cereal parecido al trigo', translations: { en: 'rye', fr: 'seigle', ar: 'الجاودار' }, example: 'Compró pan de centeno.' },
      { word: 'menester', definition: 'tarea, necesidad', translations: { en: 'task, need', fr: 'besogne, besoin', ar: 'حاجة' }, example: 'Tenía una herramienta para cada menester.' },
    ],
    questions: [
      { q: '¿Con qué bebía Lázaro el vino a escondidas?', options: ['Con una paja de centeno', 'Con una cuchara', 'Con un vaso', 'Con un pan mojado'], answer: 0 },
      { q: '¿Cómo protegía el amo su jarro?', options: ['Lo tenía asido por el asa', 'Lo guardaba bajo llave', 'Lo escondía en la cama', 'Lo daba a un vecino'], answer: 0 },
    ],
  },
  {
    id: 'froschkoenig', title: 'Der Froschkönig', author: 'Brüder Grimm', year: 1857, lang: 'de',
    genre: 'Fable', difficulty: 'beginner', source: 'Kinder- und Hausmärchen — Wikisource', sourceUrl: search('de.wikisource.org', 'Der Froschkönig oder der eiserne Heinrich 1857'),
    text: `In den alten Zeiten, wo das Wünschen noch geholfen hat, lebte ein König, dessen Töchter waren alle schön, aber die jüngste war so schön, daß die Sonne selber, die doch so vieles gesehen hat, sich verwunderte, so oft sie ihr ins Gesicht schien. Nahe bei dem Schlosse des Königs lag ein großer dunkler Wald, und in dem Walde unter einer alten Linde war ein Brunnen: wenn nun der Tag recht heiß war, so ging das Königskind hinaus in den Wald und setzte sich an den Rand des kühlen Brunnens: und wenn sie Langeweile hatte, so nahm sie eine goldene Kugel, warf sie in die Höhe und fing sie wieder; und das war ihr liebstes Spielwerk.`,
    vocab: [
      { word: 'verwunderte', definition: 'staunte, war überrascht', translations: { en: 'was amazed', fr: 's’étonnait', ar: 'تعجّبت' }, example: 'Sie verwunderte sich über die Stille.' },
      { word: 'Linde', definition: 'Laubbaum mit herzförmigen Blättern', translations: { en: 'lime tree, linden', fr: 'tilleul', ar: 'شجرة الزيزفون' }, example: 'Im Hof steht eine alte Linde.' },
      { word: 'Brunnen', definition: 'Anlage, aus der man Wasser schöpft', translations: { en: 'well', fr: 'puits', ar: 'بئر' }, example: 'Der Brunnen ist sehr tief.' },
      { word: 'Langeweile', definition: 'Gefühl, nichts Interessantes zu tun zu haben', translations: { en: 'boredom', fr: 'ennui', ar: 'ملل' }, example: 'Aus Langeweile zählte er die Autos.' },
    ],
    questions: [
      { q: 'Womit spielte die Königstochter?', options: ['Mit einer goldenen Kugel', 'Mit einer Puppe', 'Mit einem Frosch', 'Mit einem Ring'], answer: 0 },
      { q: 'Wo war der Brunnen?', options: ['Unter einer alten Linde', 'Im Schloss', 'Auf einem Berg', 'Am Meer'], answer: 0 },
    ],
  },
  {
    id: 'erlkoenig', title: 'Erlkönig', author: 'Johann Wolfgang von Goethe', year: 1782, lang: 'de',
    genre: 'Poetry', difficulty: 'intermediate', source: 'Goethes Werke — Wikisource', sourceUrl: search('de.wikisource.org', 'Erlkönig Goethe'),
    text: `Wer reitet so spät durch Nacht und Wind?
Es ist der Vater mit seinem Kind;
Er hat den Knaben wohl in dem Arm,
Er faßt ihn sicher, er hält ihn warm.
Mein Sohn, was birgst du so bang dein Gesicht?
Siehst, Vater, du den Erlkönig nicht?
Den Erlenkönig mit Kron' und Schweif?
Mein Sohn, es ist ein Nebelstreif.
"Du liebes Kind, komm, geh mit mir!
Gar schöne Spiele spiel' ich mit dir;
Manch' bunte Blumen sind an dem Strand,
Meine Mutter hat manch gülden Gewand."
Mein Vater, mein Vater, und hörest du nicht,
Was Erlenkönig mir leise verspricht?
Sei ruhig, bleibe ruhig, mein Kind;
In dürren Blättern säuselt der Wind.`,
    vocab: [
      { word: 'birgst', definition: 'versteckst (von: bergen)', translations: { en: 'hide', fr: 'caches', ar: 'تخبّئ' }, example: 'Warum birgst du den Brief in der Hand?' },
      { word: 'Schweif', definition: 'langer Schwanz oder Schleppe', translations: { en: 'tail, train', fr: 'traîne', ar: 'ذيل' }, example: 'Das Pferd hat einen schwarzen Schweif.' },
      { word: 'Gewand', definition: 'festliches Kleidungsstück', translations: { en: 'robe', fr: 'vêtement d’apparat', ar: 'رداء' }, example: 'Die Königin trug ein rotes Gewand.' },
      { word: 'säuselt', definition: 'rauscht ganz leise', translations: { en: 'rustles softly', fr: 'murmure', ar: 'يهمس' }, example: 'Der Wind säuselt in den Bäumen.' },
    ],
    questions: [
      { q: 'Wer reitet durch die Nacht?', options: ['Ein Vater mit seinem Kind', 'Der Erlkönig', 'Ein Bote', 'Zwei Brüder'], answer: 0 },
      { q: 'Wie erklärt der Vater die Gestalt des Erlkönigs?', options: ['Es ist ein Nebelstreif', 'Es ist ein Baum', 'Es ist ein Traum', 'Es ist ein Reiter'], answer: 0 },
    ],
  },
  {
    id: 'werther', title: 'Die Leiden des jungen Werther', author: 'Johann Wolfgang von Goethe', year: 1774, lang: 'de',
    genre: 'Novel', difficulty: 'advanced', source: 'Project Gutenberg #2407', sourceUrl: gutenberg(2407),
    text: `Eine wunderbare Heiterkeit hat meine ganze Seele eingenommen, gleich den süßen Frühlingsmorgen, die ich mit ganzem Herzen genieße. Ich bin allein und freue mich meines Lebens in dieser Gegend, die für solche Seelen geschaffen ist wie die meine. Ich bin so glücklich, mein Bester, so ganz in dem Gefühle von ruhigem Dasein versunken, daß meine Kunst darunter leidet. Ich könnte jetzt nicht zeichnen, nicht einen Strich, und bin nie ein größerer Maler gewesen als in diesen Augenblicken.`,
    vocab: [
      { word: 'Heiterkeit', definition: 'fröhliche, gelöste Stimmung', translations: { en: 'serenity, cheerfulness', fr: 'sérénité', ar: 'صفاء وبهجة' }, example: 'Seine Heiterkeit steckte alle an.' },
      { word: 'Dasein', definition: 'das Leben, die Existenz', translations: { en: 'existence', fr: 'existence', ar: 'وجود' }, example: 'Er führte ein ruhiges Dasein.' },
      { word: 'versunken', definition: 'ganz in etwas vertieft', translations: { en: 'absorbed, immersed', fr: 'plongé', ar: 'غارق' }, example: 'Sie war in ihr Buch versunken.' },
    ],
    questions: [
      { q: 'Worunter leidet die Kunst des Erzählers?', options: ['Unter seinem Glück', 'Unter Geldnot', 'Unter dem Lärm', 'Unter einer Krankheit'], answer: 0 },
      { q: 'Mit wem lebt er in dieser Gegend?', options: ['Er ist allein', 'Mit seiner Mutter', 'Mit einem Freund', 'Mit anderen Malern'], answer: 0 },
    ],
  },
  {
    id: 'wizard-of-oz', title: 'The Wonderful Wizard of Oz', author: 'L. Frank Baum', year: 1900, lang: 'en',
    genre: 'Fantasy', difficulty: 'beginner', source: 'Project Gutenberg #55', sourceUrl: gutenberg(55),
    text: `Dorothy lived in the midst of the great Kansas prairies, with Uncle Henry, who was a farmer, and Aunt Em, who was the farmer’s wife. Their house was small, for the lumber to build it had to be carried by wagon many miles. There were four walls, a floor and a roof, which made one room; and this room contained a rusty looking cookstove, a cupboard for the dishes, a table, three or four chairs, and the beds. Uncle Henry and Aunt Em had a big bed in one corner, and Dorothy a little bed in another corner.`,
    vocab: [
      { word: 'midst', definition: 'the middle part of a place', translations: { fr: 'milieu', ar: 'وسط' }, example: 'A small lake lies in the midst of the forest.' },
      { word: 'prairies', definition: 'wide, flat areas covered in grass', translations: { fr: 'prairies', ar: 'البراري' }, example: 'Bison once roamed the prairies.' },
      { word: 'lumber', definition: 'wood cut into boards for building', translations: { fr: 'bois de construction', ar: 'خشب البناء' }, example: 'The truck was loaded with lumber.' },
      { word: 'rusty', definition: 'covered with the reddish coating that forms on old iron', translations: { fr: 'rouillé', ar: 'صدئ' }, example: 'The rusty gate would not open.' },
    ],
    questions: [
      { q: 'Why was the house small?', options: ['The lumber had to be carried many miles', 'The family was poor at building', 'The town allowed only small houses', 'A storm had destroyed half of it'], answer: 0 },
      { q: 'How many rooms did the house have?', options: ['One', 'Two', 'Three', 'Four'], answer: 0 },
    ],
  },
  {
    id: 'tiger', title: 'The Tiger', author: 'William Blake', year: 1794, lang: 'en',
    genre: 'Poetry', difficulty: 'beginner', source: 'Project Gutenberg #1934', sourceUrl: gutenberg(1934),
    text: `Tiger, tiger, burning bright
In the forests of the night,
What immortal hand or eye
Could frame thy fearful symmetry?
In what distant deeps or skies
Burnt the fire of thine eyes?
On what wings dare he aspire?
What the hand dare seize the fire?
And what shoulder and what art
Could twist the sinews of thy heart?
And, when thy heart began to beat,
What dread hand and what dread feet?`,
    vocab: [
      { word: 'immortal', definition: 'living for ever, never dying', translations: { fr: 'immortel', ar: 'خالد' }, example: 'The old stories tell of immortal gods.' },
      { word: 'symmetry', definition: 'a balance in which two halves match', translations: { fr: 'symétrie', ar: 'تناظر' }, example: 'The symmetry of a snowflake is perfect.' },
      { word: 'seize', definition: 'to take hold of suddenly', translations: { fr: 'saisir', ar: 'يمسك بقوة' }, example: 'Seize the rope and pull!' },
      { word: 'sinews', definition: 'tough bands that join muscle to bone', translations: { fr: 'tendons', ar: 'أوتار' }, example: 'The runner strained every one of his sinews.' },
    ],
    questions: [
      { q: 'What does the poet keep asking?', options: ['Who could have made the tiger', 'Where the tiger is going', 'How to catch the tiger', 'What the tiger eats'], answer: 0 },
      { q: 'What do the tiger’s eyes burn with?', options: ['Fire', 'Tears', 'Moonlight', 'Fear'], answer: 0 },
    ],
  },
  {
    id: 'christmas-carol', title: 'A Christmas Carol', author: 'Charles Dickens', year: 1843, lang: 'en',
    genre: 'Novella', difficulty: 'intermediate', source: 'Project Gutenberg #46', sourceUrl: gutenberg(46),
    text: `External heat and cold had little influence on Scrooge. No warmth could warm, no wintry weather chill him. No wind that blew was bitterer than he, no falling snow was more intent upon its purpose, no pelting rain less open to entreaty. Foul weather didn't know where to have him. The heaviest rain, and snow, and hail, and sleet, could boast of the advantage over him in only one respect. They often "came down" handsomely, and Scrooge never did. Nobody ever stopped him in the street to say, with gladsome looks, "My dear Scrooge, how are you? When will you come to see me?"`,
    vocab: [
      { word: 'pelting', definition: 'falling hard and fast', translations: { fr: 'battante', ar: 'منهمر بغزارة' }, example: 'We ran home through the pelting rain.' },
      { word: 'entreaty', definition: 'a serious, emotional request', translations: { fr: 'supplication', ar: 'توسل' }, example: 'He ignored every entreaty for help.' },
      { word: 'sleet', definition: 'a mixture of rain and snow', translations: { fr: 'neige fondue', ar: 'مطر ثلجي' }, example: 'The sleet made the road slippery.' },
      { word: 'gladsome', definition: 'cheerful, full of joy (old word)', translations: { fr: 'joyeux', ar: 'مبتهج' }, example: 'They welcomed us with gladsome faces.' },
    ],
    questions: [
      { q: 'What was bitterer than the wind?', options: ['Scrooge himself', 'The snow', 'The hail', 'The street'], answer: 0 },
      { q: 'In what one respect did rain and snow beat Scrooge?', options: ['They came down handsomely', 'They were colder', 'They made more noise', 'They stayed longer'], answer: 0 },
    ],
  },
  {
    id: 'peter-pan', title: 'Peter Pan', author: 'J. M. Barrie', year: 1911, lang: 'en',
    genre: 'Fantasy', difficulty: 'intermediate', source: 'Project Gutenberg #16', sourceUrl: gutenberg(16),
    text: `All children, except one, grow up. They soon know that they will grow up, and the way Wendy knew was this. One day when she was two years old she was playing in a garden, and she plucked another flower and ran with it to her mother. I suppose she must have looked rather delightful, for Mrs. Darling put her hand to her heart and cried, “Oh, why can’t you remain like this for ever!” This was all that passed between them on the subject, but henceforth Wendy knew that she must grow up. You always know after you are two. Two is the beginning of the end.`,
    vocab: [
      { word: 'plucked', definition: 'picked by pulling', translations: { fr: 'cueillit', ar: 'قطفت' }, example: 'She plucked an apple from the tree.' },
      { word: 'delightful', definition: 'very pleasing or charming', translations: { fr: 'ravissant', ar: 'مبهج' }, example: 'We spent a delightful evening together.' },
      { word: 'remain', definition: 'to stay the same or in the same place', translations: { fr: 'rester', ar: 'يبقى' }, example: 'Please remain in your seats.' },
      { word: 'henceforth', definition: 'from this time on', translations: { fr: 'désormais', ar: 'من الآن فصاعدًا' }, example: 'Henceforth the gate will be locked at night.' },
    ],
    questions: [
      { q: 'How old was Wendy when she learned she must grow up?', options: ['Two', 'Four', 'Seven', 'Ten'], answer: 0 },
      { q: 'What did Wendy run to her mother with?', options: ['A flower', 'A toy', 'A letter', 'A bird'], answer: 0 },
    ],
  },
  {
    id: 'war-of-the-worlds', title: 'The War of the Worlds', author: 'H. G. Wells', year: 1898, lang: 'en',
    genre: 'Novel', difficulty: 'expert', source: 'Project Gutenberg #36', sourceUrl: gutenberg(36),
    text: `No one would have believed in the last years of the nineteenth century that this world was being watched keenly and closely by intelligences greater than man’s and yet as mortal as his own; that as men busied themselves about their various concerns they were scrutinised and studied, perhaps almost as narrowly as a man with a microscope might scrutinise the transient creatures that swarm and multiply in a drop of water. With infinite complacency men went to and fro over this globe about their little affairs, serene in their assurance of their empire over matter.`,
    vocab: [
      { word: 'scrutinised', definition: 'examined very carefully', translations: { fr: 'scrutés', ar: 'مُدقَّق فيهم' }, example: 'Every signature was scrutinised.' },
      { word: 'transient', definition: 'lasting only a short time', translations: { fr: 'éphémère', ar: 'عابر' }, example: 'Fame can be a transient thing.' },
      { word: 'complacency', definition: 'a careless satisfaction with how things are', translations: { fr: 'suffisance', ar: 'رضا مفرط عن النفس' }, example: 'Success led the team into complacency.' },
      { word: 'serene', definition: 'calm and untroubled', translations: { fr: 'serein', ar: 'هادئ مطمئن' }, example: 'She stayed serene in the crisis.' },
    ],
    questions: [
      { q: 'To what are the watched humans compared?', options: ['Creatures in a drop of water', 'Ants in a garden', 'Stars in the sky', 'Fish in a net'], answer: 0 },
      { q: 'How did men feel at that time?', options: ['Sure of themselves', 'Afraid of the sky', 'Tired of progress', 'Curious about their watchers'], answer: 0 },
    ],
  },
  {
    id: 'corbeau-renard', title: 'Le Corbeau et le Renard', author: 'Jean de La Fontaine', year: 1668, lang: 'fr',
    genre: 'Fable', difficulty: 'beginner', source: 'Fables, livre I — Wikisource', sourceUrl: search('fr.wikisource.org', 'Le Corbeau et le Renard'),
    text: `Maître corbeau, sur un arbre perché,
Tenait en son bec un fromage.
Maître renard, par l’odeur alléché,
Lui tint à peu près ce langage :
Hé ! bonjour, monsieur du corbeau.
Que vous êtes joli ! que vous me semblez beau !
Sans mentir, si votre ramage
Se rapporte à votre plumage,
Vous êtes le phénix des hôtes de ces bois.
À ces mots le corbeau ne se sent pas de joie ;
Et, pour montrer sa belle voix,
Il ouvre un large bec, laisse tomber sa proie.
Le renard s’en saisit, et dit : Mon bon monsieur,
Apprenez que tout flatteur
Vit aux dépens de celui qui l’écoute :
Cette leçon vaut bien un fromage, sans doute.
Le corbeau, honteux et confus,
Jura, mais un peu tard, qu’on ne l’y prendrait plus.`,
    vocab: [
      { word: 'alléché', definition: 'attiré par quelque chose d’appétissant', translations: { en: 'enticed', ar: 'مُغرًى' }, example: 'Alléché par le parfum, il entra dans la boulangerie.' },
      { word: 'ramage', definition: 'chant des oiseaux', translations: { en: 'birdsong', ar: 'تغريد' }, example: 'Le ramage des oiseaux nous réveilla.' },
      { word: 'proie', definition: 'ce qu’un animal chasse ou emporte pour le manger', translations: { en: 'prey', ar: 'فريسة' }, example: 'L’aigle fondit sur sa proie.' },
      { word: 'flatteur', definition: 'personne qui complimente par intérêt', translations: { en: 'flatterer', ar: 'متملّق' }, example: 'Méfie-toi de ce flatteur.' },
    ],
    questions: [
      { q: 'Pourquoi le corbeau ouvre-t-il le bec ?', options: ['Pour montrer sa belle voix', 'Pour manger le fromage', 'Pour appeler à l’aide', 'Pour mordre le renard'], answer: 0 },
      { q: 'Quelle est la leçon du renard ?', options: ['Le flatteur vit aux dépens de qui l’écoute', 'Il faut partager son repas', 'Le fromage est mauvais pour les oiseaux', 'Il ne faut pas monter aux arbres'], answer: 0 },
    ],
  },
  {
    id: 'demain-des-laube', title: 'Demain, dès l’aube', author: 'Victor Hugo', year: 1856, lang: 'fr',
    genre: 'Poetry', difficulty: 'intermediate', source: 'Les Contemplations — Wikisource', sourceUrl: search('fr.wikisource.org', 'Demain, dès l’aube'),
    text: `Demain, dès l’aube, à l’heure où blanchit la campagne,
Je partirai. Vois-tu, je sais que tu m’attends.
J’irai par la forêt, j’irai par la montagne.
Je ne puis demeurer loin de toi plus longtemps.
Je marcherai les yeux fixés sur mes pensées,
Sans rien voir au dehors, sans entendre aucun bruit,
Seul, inconnu, le dos courbé, les mains croisées,
Triste, et le jour pour moi sera comme la nuit.
Je ne regarderai ni l’or du soir qui tombe,
Ni les voiles au loin descendant vers Harfleur,
Et quand j’arriverai, je mettrai sur ta tombe
Un bouquet de houx vert et de bruyère en fleur.`,
    vocab: [
      { word: 'aube', definition: 'première lumière du jour', translations: { en: 'dawn', ar: 'فجر' }, example: 'Les pêcheurs partent à l’aube.' },
      { word: 'demeurer', definition: 'rester', translations: { en: 'to stay, remain', ar: 'يبقى' }, example: 'Il préfère demeurer chez lui.' },
      { word: 'courbé', definition: 'plié vers l’avant', translations: { en: 'bent, bowed', ar: 'منحنٍ' }, example: 'Le vieil homme marchait courbé.' },
      { word: 'bruyère', definition: 'petite plante sauvage à fleurs violettes ou roses', translations: { en: 'heather', ar: 'نبات الخلنج' }, example: 'La bruyère couvre la lande.' },
    ],
    questions: [
      { q: 'Où se rend le poète ?', options: ['Sur une tombe', 'À un mariage', 'Au marché de Harfleur', 'Au bord d’un lac'], answer: 0 },
      { q: 'Que déposera-t-il en arrivant ?', options: ['Un bouquet', 'Une lettre', 'Un livre', 'Une bougie'], answer: 0 },
    ],
  },
  {
    id: 'bovary', title: 'Madame Bovary', author: 'Gustave Flaubert', year: 1857, lang: 'fr',
    genre: 'Novel', difficulty: 'advanced', source: 'Project Gutenberg #14155', sourceUrl: gutenberg(14155),
    text: `Resté dans l’angle, derrière la porte, si bien qu’on l’apercevait à peine, le nouveau était un gars de la campagne, d’une quinzaine d’années environ, et plus haut de taille qu’aucun de nous tous. Il avait les cheveux coupés droit sur le front, comme un chantre de village, l’air raisonnable et fort embarrassé. Quoiqu’il ne fût pas large des épaules, son habit-veste de drap vert à boutons noirs devait le gêner aux entournures et laissait voir, par la fente des parements, des poignets rouges habitués à être nus.`,
    vocab: [
      { word: 'chantre', definition: 'personne qui chante pendant les offices à l’église', translations: { en: 'church singer', ar: 'مرتّل الكنيسة' }, example: 'Le chantre avait une voix grave.' },
      { word: 'embarrassé', definition: 'mal à l’aise, gêné', translations: { en: 'embarrassed', ar: 'مُحرَج' }, example: 'Il souriait d’un air embarrassé.' },
      { word: 'drap', definition: 'tissu de laine épais', translations: { en: 'woollen cloth', ar: 'جوخ' }, example: 'Il portait un manteau de drap noir.' },
      { word: 'entournures', definition: 'partie d’un vêtement où s’attache la manche', translations: { en: 'armholes', ar: 'فتحتا الكمّين' }, example: 'Cette veste me serre aux entournures.' },
    ],
    questions: [
      { q: 'Où se tient le nouveau ?', options: ['Dans l’angle, derrière la porte', 'Au premier rang', 'Près de la fenêtre', 'Dans la cour'], answer: 0 },
      { q: 'D’où vient-il ?', options: ['De la campagne', 'De Paris', 'De l’étranger', 'D’une autre classe'], answer: 0 },
    ],
  },
  {
    id: 'trois-mousquetaires', title: 'Les Trois Mousquetaires', author: 'Alexandre Dumas', year: 1844, lang: 'fr',
    genre: 'Historical', difficulty: 'advanced', source: 'Project Gutenberg #13951', sourceUrl: gutenberg(13951),
    text: `En ce temps-là les paniques étaient fréquentes, et peu de jours se passaient sans qu’une ville ou l’autre enregistrât sur ses archives quelque événement de ce genre. Il y avait les seigneurs qui guerroyaient entre eux ; il y avait le roi qui faisait la guerre au cardinal ; il y avait l’Espagnol qui faisait la guerre au roi. Puis, outre ces guerres sourdes ou publiques, secrètes ou patentes, il y avait encore les voleurs, les mendiants, les huguenots, les loups et les laquais, qui faisaient la guerre à tout le monde.`,
    vocab: [
      { word: 'guerroyaient', definition: 'se faisaient la guerre', translations: { en: 'waged war', ar: 'كانوا يتحاربون' }, example: 'Les deux familles guerroyaient depuis des années.' },
      { word: 'patentes', definition: 'visibles pour tous, évidentes', translations: { en: 'open, evident', ar: 'علنية واضحة' }, example: 'Ses erreurs étaient patentes.' },
      { word: 'mendiants', definition: 'personnes qui demandent l’aumône', translations: { en: 'beggars', ar: 'متسولون' }, example: 'Des mendiants attendaient devant l’église.' },
      { word: 'laquais', definition: 'valets en uniforme', translations: { en: 'footmen, lackeys', ar: 'خدم' }, example: 'Deux laquais ouvrirent la porte du carrosse.' },
    ],
    questions: [
      { q: 'À qui le roi faisait-il la guerre ?', options: ['Au cardinal', 'Aux loups', 'Aux bourgeois', 'Aux archives'], answer: 0 },
      { q: 'Qui faisait la guerre au roi ?', options: ['L’Espagnol', 'Le cardinal', 'Les mendiants', 'Les seigneurs'], answer: 0 },
    ],
  },
  {
    id: 'marti-versos', title: 'Versos sencillos', author: 'José Martí', year: 1891, lang: 'es',
    genre: 'Poetry', difficulty: 'beginner', source: 'Versos sencillos, I — Wikisource', sourceUrl: search('es.wikisource.org', 'Versos sencillos I'),
    text: `Yo soy un hombre sincero
De donde crece la palma.
Y antes de morirme quiero
Echar mis versos del alma.
Yo vengo de todas partes,
Y hacia todas partes voy:
Arte soy entre las artes,
En los montes, monte soy.
Yo sé los nombres extraños
De las yerbas y las flores,
Y de mortales engaños,
Y de sublimes dolores.
Yo he visto en la noche oscura
Llover sobre mi cabeza
Los rayos de lumbre pura
De la divina belleza.`,
    vocab: [
      { word: 'sincero', definition: 'que dice lo que siente y piensa', translations: { en: 'sincere', fr: 'sincère', ar: 'صادق' }, example: 'Me dio un consejo sincero.' },
      { word: 'yerbas', definition: 'plantas pequeñas y verdes (también «hierbas»)', translations: { en: 'herbs, grasses', fr: 'herbes', ar: 'أعشاب' }, example: 'La abuela conocía todas las yerbas del campo.' },
      { word: 'engaños', definition: 'mentiras que hacen creer algo falso', translations: { en: 'deceptions', fr: 'tromperies', ar: 'خدع' }, example: 'Estaba cansada de tantos engaños.' },
      { word: 'lumbre', definition: 'luz, o fuego encendido', translations: { en: 'light, fire', fr: 'lumière, feu', ar: 'نور، نار' }, example: 'Nos calentamos junto a la lumbre.' },
    ],
    questions: [
      { q: '¿Qué quiere hacer el poeta antes de morir?', options: ['Echar sus versos del alma', 'Volver a los montes', 'Plantar una palma', 'Aprender los nombres de las flores'], answer: 0 },
      { q: '¿De dónde viene?', options: ['De todas partes', 'De una ciudad lejana', 'Del mar', 'De ninguna parte'], answer: 0 },
    ],
  },
  {
    id: 'burro-flautista', title: 'El burro flautista', author: 'Tomás de Iriarte', year: 1782, lang: 'es',
    genre: 'Fable', difficulty: 'beginner', source: 'Fábulas literarias, VIII, ortografía moderna — Wikisource', sourceUrl: search('es.wikisource.org', 'El burro flautista'),
    text: `Esta fabulilla,
Salga bien o mal,
Me ha ocurrido ahora
Por casualidad.
Cerca de unos prados
Que hay en mi lugar
Pasaba un borrico
Por casualidad.
Una flauta en ellos
Halló, que un zagal
Se dejó olvidada
Por casualidad.
Acercose a olerla
El dicho animal,
Y dio un resoplido
Por casualidad.
En la flauta el aire
Se hubo de colar,
Y sonó la flauta
Por casualidad.
¡Oh!, dijo el borrico,
¡qué bien sé tocar!
¡Y dirán que es mala
La música asnal!
Sin reglas del arte
Borriquitos hay
Que una vez aciertan
Por casualidad.`,
    vocab: [
      { word: 'casualidad', definition: 'hecho que ocurre sin haberlo previsto', translations: { en: 'chance, coincidence', fr: 'hasard', ar: 'صدفة' }, example: 'Nos encontramos por casualidad.' },
      { word: 'borrico', definition: 'burro, asno', translations: { en: 'donkey', fr: 'âne', ar: 'حمار' }, example: 'El borrico cargaba la leña.' },
      { word: 'zagal', definition: 'pastor joven', translations: { en: 'shepherd boy', fr: 'jeune berger', ar: 'راعٍ شاب' }, example: 'El zagal cuidaba las ovejas.' },
      { word: 'resoplido', definition: 'aire expulsado con fuerza y ruido', translations: { en: 'snort', fr: 'ébrouement', ar: 'نفخة قوية' }, example: 'El caballo dio un resoplido.' },
    ],
    questions: [
      { q: '¿Por qué sonó la flauta?', options: ['El burro resopló sobre ella', 'La tocó el zagal', 'El viento la movió', 'El burro aprendió a tocar'], answer: 0 },
      { q: '¿Qué enseña la fábula?', options: ['Se puede acertar una vez por casualidad', 'Los animales aman la música', 'No hay que olvidar las cosas', 'La práctica no sirve'], answer: 0 },
    ],
  },
  {
    id: 'martin-fierro', title: 'Martín Fierro', author: 'José Hernández', year: 1872, lang: 'es',
    genre: 'Poetry', difficulty: 'intermediate', source: 'Project Gutenberg #14765', sourceUrl: gutenberg(14765),
    text: `Aquí me pongo a cantar
Al compás de la vigüela,
Que el hombre que lo desvela
Una pena estraordinaria
Como la ave solitaria
Con el cantar se consuela.
Pido a los Santos del Cielo
Que ayuden mi pensamiento;
Les pido en este momento
Que voy a cantar mi historia
Me refresquen la memoria
Y aclaren mi entendimiento.
Vengan Santos milagrosos,
Vengan todos en mi ayuda,
Que la lengua se me añuda
Y se me turba la vista;
Pido a Dios que me asista
En una ocasión tan ruda.`,
    vocab: [
      { word: 'compás', definition: 'ritmo de una música', translations: { en: 'beat, rhythm', fr: 'mesure, rythme', ar: 'إيقاع' }, example: 'Bailaban al compás del tambor.' },
      { word: 'vigüela', definition: 'guitarra, en el habla de los gauchos', translations: { en: 'guitar (gaucho word)', fr: 'guitare (mot gaucho)', ar: 'قيثارة' }, example: 'El gaucho afinó su vigüela.' },
      { word: 'desvela', definition: 'quita el sueño', translations: { en: 'keeps awake', fr: 'empêche de dormir', ar: 'يؤرّق' }, example: 'Esa preocupación me desvela.' },
      { word: 'añuda', definition: 'se hace un nudo (forma antigua de «anuda»)', translations: { en: 'knots up', fr: 'se noue', ar: 'ينعقد' }, example: 'La voz se me añuda en la garganta.' },
    ],
    questions: [
      { q: '¿Con qué se consuela el hombre que sufre?', options: ['Con el cantar', 'Con el vino', 'Con el sueño', 'Con el viaje'], answer: 0 },
      { q: '¿A quién pide ayuda?', options: ['A los Santos del Cielo', 'A sus amigos', 'A otros cantores', 'A nadie'], answer: 0 },
    ],
  },
  {
    id: 'marianela', title: 'Marianela', author: 'Benito Pérez Galdós', year: 1878, lang: 'es',
    genre: 'Novel', difficulty: 'intermediate', source: 'Project Gutenberg #17340', sourceUrl: gutenberg(17340),
    text: `Se puso el sol. Tras el breve crepúsculo vino tranquila y oscura la noche, en cuyo negro seno murieron poco a poco los últimos rumores de la tierra soñolienta, y el viajero siguió adelante en su camino, apresurando su paso a medida que avanzaba la noche. Iba por angosta vereda, de esas que sobre el césped traza el constante pisar de hombres y brutos, y subía sin cansancio por un cerro en cuyas vertientes se alzaban pintorescos grupos de guinderos, hayas y robles.`,
    vocab: [
      { word: 'crepúsculo', definition: 'luz débil después de ponerse el sol', translations: { en: 'twilight', fr: 'crépuscule', ar: 'شفق' }, example: 'Paseamos durante el crepúsculo.' },
      { word: 'soñolienta', definition: 'que tiene sueño', translations: { en: 'sleepy', fr: 'somnolente', ar: 'ناعسة' }, example: 'Respondió con voz soñolienta.' },
      { word: 'vereda', definition: 'camino estrecho', translations: { en: 'path', fr: 'sentier', ar: 'درب ضيق' }, example: 'La vereda lleva hasta el río.' },
      { word: 'hayas', definition: 'árboles altos de tronco gris y liso', translations: { en: 'beech trees', fr: 'hêtres', ar: 'أشجار الزان' }, example: 'El bosque de hayas se vuelve rojo en otoño.' },
    ],
    questions: [
      { q: '¿Qué hace el viajero al avanzar la noche?', options: ['Apresura el paso', 'Se detiene a dormir', 'Vuelve atrás', 'Enciende un fuego'], answer: 0 },
      { q: '¿Por dónde sube?', options: ['Por un cerro', 'Por una escalera', 'Por la torre', 'Por la orilla del mar'], answer: 0 },
    ],
  },
  {
    id: 'regenta', title: 'La Regenta', author: 'Leopoldo Alas «Clarín»', year: 1884, lang: 'es',
    genre: 'Novel', difficulty: 'expert', source: 'Project Gutenberg #17073', sourceUrl: gutenberg(17073),
    text: `La heroica ciudad dormía la siesta. El viento Sur, caliente y perezoso, empujaba las nubes blanquecinas que se rasgaban al correr hacia el Norte. En las calles no había más ruido que el rumor estridente de los remolinos de polvo, trapos, pajas y papeles que iban de arroyo en arroyo, de acera en acera, de esquina en esquina revolando y persiguiéndose, como mariposas que se buscan y huyen y que el aire envuelve en sus pliegues invisibles.`,
    vocab: [
      { word: 'blanquecinas', definition: 'de color casi blanco', translations: { en: 'whitish', fr: 'blanchâtres', ar: 'ضاربة إلى البياض' }, example: 'Unas nubes blanquecinas cubrían el cielo.' },
      { word: 'estridente', definition: 'agudo y desagradable al oído', translations: { en: 'shrill', fr: 'strident', ar: 'حادّ مزعج' }, example: 'Sonó un silbato estridente.' },
      { word: 'remolinos', definition: 'movimientos rápidos en círculo del aire o del agua', translations: { en: 'whirls, eddies', fr: 'tourbillons', ar: 'دوّامات' }, example: 'El viento formaba remolinos de hojas.' },
      { word: 'pliegues', definition: 'dobleces de una tela o un papel', translations: { en: 'folds', fr: 'plis', ar: 'طيّات' }, example: 'Alisó los pliegues de la falda.' },
    ],
    questions: [
      { q: '¿Con qué se comparan los papeles que vuelan?', options: ['Con mariposas', 'Con pájaros', 'Con hojas secas', 'Con nubes'], answer: 0 },
      { q: '¿Qué hacía la ciudad?', options: ['Dormía la siesta', 'Celebraba una fiesta', 'Se preparaba para la guerra', 'Trabajaba sin descanso'], answer: 0 },
    ],
  },
  {
    id: 'bremer-stadtmusikanten', title: 'Die Bremer Stadtmusikanten', author: 'Brüder Grimm', year: 1857, lang: 'de',
    genre: 'Fable', difficulty: 'beginner', source: 'Kinder- und Hausmärchen, Schreibung modernisiert — Wikisource', sourceUrl: search('de.wikisource.org', 'Die Bremer Stadtmusikanten'),
    text: `Es hatte ein Mann einen Esel, der schon lange Jahre die Säcke unverdrossen zur Mühle getragen hatte, dessen Kräfte aber nun zu Ende gingen, so daß er zur Arbeit immer untauglicher ward. Da dachte der Herr daran, ihn aus dem Futter zu schaffen, aber der Esel merkte, daß kein guter Wind wehte, lief fort und machte sich auf den Weg nach Bremen: dort, meinte er, könnte er ja Stadtmusikant werden. Als er ein Weilchen fortgegangen war, fand er einen Jagdhund auf dem Wege liegen, der jappte wie einer, der sich müde gelaufen hat.`,
    vocab: [
      { word: 'unverdrossen', definition: 'ohne die Lust zu verlieren', translations: { en: 'tirelessly', fr: 'sans se lasser', ar: 'بلا كلل' }, example: 'Sie arbeitete unverdrossen weiter.' },
      { word: 'untauglicher', definition: 'weniger geeignet', translations: { en: 'less fit', fr: 'plus inapte', ar: 'أقل صلاحية' }, example: 'Das alte Werkzeug wurde immer untauglicher.' },
      { word: 'Futter', definition: 'Nahrung für Tiere', translations: { en: 'animal feed', fr: 'fourrage', ar: 'علف' }, example: 'Der Bauer gibt den Kühen Futter.' },
      { word: 'jappte', definition: 'schnappte nach Luft', translations: { en: 'panted', fr: 'haletait', ar: 'كان يلهث' }, example: 'Der Hund jappte nach dem langen Lauf.' },
    ],
    questions: [
      { q: 'Was will der Esel in Bremen werden?', options: ['Stadtmusikant', 'Müller', 'Jäger', 'Bäcker'], answer: 0 },
      { q: 'Wen trifft er unterwegs?', options: ['Einen Jagdhund', 'Einen Wolf', 'Seinen Herrn', 'Ein Pferd'], answer: 0 },
    ],
  },
  {
    id: 'loreley', title: 'Die Lore-Lei', author: 'Heinrich Heine', year: 1827, lang: 'de',
    genre: 'Poetry', difficulty: 'intermediate', source: 'Project Gutenberg #3498', sourceUrl: gutenberg(3498),
    text: `Ich weiß nicht, was soll es bedeuten,
Daß ich so traurig bin;
Ein Märchen aus alten Zeiten,
Das kommt mir nicht aus dem Sinn.
Die Luft ist kühl und es dunkelt,
Und ruhig fließt der Rhein;
Der Gipfel des Berges funkelt
Im Abendsonnenschein.
Die schönste Jungfrau sitzet
Dort oben wunderbar,
Ihr goldnes Geschmeide blitzet,
Sie kämmt ihr goldenes Haar.
Sie kämmt es mit goldenem Kamme,
Und singt ein Lied dabei;
Das hat eine wundersame,
Gewaltige Melodei.`,
    vocab: [
      { word: 'Gipfel', definition: 'höchster Punkt eines Berges', translations: { en: 'summit', fr: 'sommet', ar: 'قمة' }, example: 'Wir erreichten den Gipfel am Mittag.' },
      { word: 'funkelt', definition: 'leuchtet in kleinen Blitzen', translations: { en: 'sparkles', fr: 'étincelle', ar: 'يتلألأ' }, example: 'Der Stern funkelt am Himmel.' },
      { word: 'Geschmeide', definition: 'kostbarer Schmuck', translations: { en: 'jewellery', fr: 'parure, bijoux', ar: 'حلي' }, example: 'Die Königin trug ein goldenes Geschmeide.' },
      { word: 'wundersame', definition: 'seltsam und zauberhaft', translations: { en: 'wondrous', fr: 'merveilleuse', ar: 'عجيبة' }, example: 'Er erzählte eine wundersame Geschichte.' },
    ],
    questions: [
      { q: 'Was tut die Jungfrau auf dem Berg?', options: ['Sie kämmt ihr Haar und singt', 'Sie schläft in der Sonne', 'Sie ruft um Hilfe', 'Sie sammelt Blumen'], answer: 0 },
      { q: 'Welcher Fluss wird genannt?', options: ['Der Rhein', 'Die Donau', 'Die Elbe', 'Der Main'], answer: 0 },
    ],
  },
  {
    id: 'prozess', title: 'Der Prozess', author: 'Franz Kafka', year: 1925, lang: 'de',
    genre: 'Novel', difficulty: 'advanced', source: 'Project Gutenberg #69327', sourceUrl: gutenberg(69327),
    text: `Jemand mußte Josef K. verleumdet haben, denn ohne daß er etwas Böses getan hätte, wurde er eines Morgens verhaftet. Die Köchin der Frau Grubach, seiner Zimmervermieterin, die ihm jeden Tag gegen acht Uhr früh das Frühstück brachte, kam diesmal nicht. Das war noch niemals geschehen. K. wartete noch ein Weilchen, sah von seinem Kopfkissen aus die alte Frau, die ihm gegenüber wohnte und die ihn mit einer an ihr ganz ungewöhnlichen Neugierde beobachtete, dann aber, gleichzeitig befremdet und hungrig, läutete er.`,
    vocab: [
      { word: 'verleumdet', definition: 'durch falsche Behauptungen schlechtgemacht', translations: { en: 'slandered', fr: 'calomnié', ar: 'افتُري عليه' }, example: 'Er wurde von einem Kollegen verleumdet.' },
      { word: 'verhaftet', definition: 'von der Polizei festgenommen', translations: { en: 'arrested', fr: 'arrêté', ar: 'اعتُقل' }, example: 'Der Dieb wurde noch am Abend verhaftet.' },
      { word: 'Neugierde', definition: 'der Wunsch, etwas zu erfahren', translations: { en: 'curiosity', fr: 'curiosité', ar: 'فضول' }, example: 'Aus Neugierde öffnete sie den Brief.' },
      { word: 'befremdet', definition: 'unangenehm überrascht', translations: { en: 'taken aback', fr: 'déconcerté', ar: 'مستغرب' }, example: 'Sie sah ihn befremdet an.' },
    ],
    questions: [
      { q: 'Was geschieht Josef K. eines Morgens?', options: ['Er wird verhaftet', 'Er wird krank', 'Er verliert sein Geld', 'Er zieht um'], answer: 0 },
      { q: 'Wer kommt diesmal nicht?', options: ['Die Köchin', 'Der Briefträger', 'Die Nachbarin', 'Der Arzt'], answer: 0 },
    ],
  },
  {
    id: 'zarathustra', title: 'Also sprach Zarathustra', author: 'Friedrich Nietzsche', year: 1883, lang: 'de',
    genre: 'Novel', difficulty: 'expert', source: 'Project Gutenberg #7205, Schreibung modernisiert', sourceUrl: gutenberg(7205),
    text: `Als Zarathustra dreißig Jahr alt war, verließ er seine Heimat und den See seiner Heimat und ging in das Gebirge. Hier genoß er seines Geistes und seiner Einsamkeit und wurde dessen zehn Jahr nicht müde. Endlich aber verwandelte sich sein Herz, und eines Morgens stand er mit der Morgenröte auf, trat vor die Sonne hin und sprach zu ihr also: „Du großes Gestirn! Was wäre dein Glück, wenn du nicht die hättest, welchen du leuchtest! Zehn Jahre kamst du hier herauf zu meiner Höhle: du würdest deines Lichtes und dieses Weges satt geworden sein, ohne mich, meinen Adler und meine Schlange.“`,
    vocab: [
      { word: 'Einsamkeit', definition: 'das Alleinsein', translations: { en: 'solitude', fr: 'solitude', ar: 'عزلة' }, example: 'Er suchte die Einsamkeit der Berge.' },
      { word: 'Morgenröte', definition: 'rote Färbung des Himmels vor Sonnenaufgang', translations: { en: 'dawn', fr: 'aurore', ar: 'حُمرة الفجر' }, example: 'Bei Morgenröte brachen sie auf.' },
      { word: 'Gestirn', definition: 'leuchtender Himmelskörper', translations: { en: 'star, heavenly body', fr: 'astre', ar: 'جرم سماوي' }, example: 'Kein Gestirn war in dieser Nacht zu sehen.' },
      { word: 'satt', definition: 'überdrüssig, genug von etwas', translations: { en: 'weary, fed up', fr: 'las', ar: 'سئم' }, example: 'Sie war das Warten satt.' },
    ],
    questions: [
      { q: 'Wie lange lebte Zarathustra im Gebirge?', options: ['Zehn Jahre', 'Ein Jahr', 'Dreißig Jahre', 'Einen Winter'], answer: 0 },
      { q: 'Zu wem spricht er am Morgen?', options: ['Zur Sonne', 'Zum Adler', 'Zu seinen Schülern', 'Zum See'], answer: 0 },
    ],
  },
  {
    id: 'shabbi', title: 'إرادة الحياة', author: 'أبو القاسم الشابي', year: 1933, lang: 'ar',
    genre: 'Poetry', difficulty: 'intermediate', source: 'إرادة الحياة — Wikisource', sourceUrl: search('ar.wikisource.org', 'إرادة الحياة'),
    text: `إذا الشعب يوما أراد الحياة، فلا بد أن يستجيب القدر.
ولا بد لليل أن ينجلي، ولا بد للقيد أن ينكسر.
ومن لم يعانقه شوق الحياة، تبخر في جوها واندثر.
فويل لمن لم تشقه الحياة، من صفعة العدم المنتصر.
كذلك قالت لي الكائنات، وحدثني روحها المستتر.
ودمدمت الريح بين الفجاج، وفوق الجبال وتحت الشجر:
إذا ما طمحت إلى غاية، ركبت المنى ونسيت الحذر.
ولم أتجنب وعور الشعاب، ولا كبة اللهب المستعر.
ومن لا يحب صعود الجبال، يعش أبد الدهر بين الحفر.`,
    vocab: [
      { word: 'ينجلي', definition: 'ينكشف ويزول', translations: { en: 'to clear away, lift', fr: 'se dissiper' }, example: 'بدأ الضباب ينجلي مع الصباح.' },
      { word: 'القدر', definition: 'ما كُتب للإنسان أن يحدث له', translations: { en: 'fate', fr: 'le destin' }, example: 'جمعهما القدر من جديد.' },
      { word: 'اندثر', definition: 'زال ولم يبق له أثر', translations: { en: 'vanished', fr: 'a disparu' }, example: 'اندثر ذلك البيت القديم منذ زمن.' },
      { word: 'الفجاج', definition: 'الطرق الواسعة بين الجبال', translations: { en: 'mountain passes', fr: 'les défilés' }, example: 'سارت القافلة بين الفجاج.' },
    ],
    questions: [
      { q: 'ماذا يحدث إذا أراد الشعب الحياة؟', options: ['يستجيب القدر', 'يطول الليل', 'تهب الريح', 'يسقط المطر'], answer: 0 },
      { q: 'كيف يعيش من لا يحب صعود الجبال؟', options: ['بين الحفر', 'فوق القمم', 'قرب البحر', 'تحت الشجر'], answer: 0 },
    ],
  },
  {
    id: 'shafii', title: 'دع الأيام تفعل ما تشاء', author: 'الإمام الشافعي', year: 810, lang: 'ar',
    genre: 'Poetry', difficulty: 'advanced', source: 'ديوان الشافعي — Wikisource', sourceUrl: search('ar.wikisource.org', 'دع الأيام تفعل ما تشاء'),
    text: `دع الأيام تفعل ما تشاء، وطب نفسا إذا حكم القضاء.
ولا تجزع لنازلة الليالي، فما لحوادث الدنيا بقاء.
وكن رجلا على الأهوال جلدا، وشيمتك السماحة والوفاء.
وإن كثرت عيوبك في البرايا، وسرك أن يكون لها غطاء.
تستر بالسخاء فكل عيب، يغطيه كما قيل السخاء.
ولا تر للأعادي قط ذلا، فإن شماتة الأعدا بلاء.
ولا ترج السماحة من بخيل، فما في النار للظمآن ماء.
ورزقك ليس ينقصه التأني، وليس يزيد في الرزق العناء.
ولا حزن يدوم ولا سرور، ولا بؤس عليك ولا رخاء.`,
    vocab: [
      { word: 'تجزع', definition: 'تفقد الصبر عند المصيبة', translations: { en: 'to despair, lose patience', fr: 'se désespérer' }, example: 'لا تجزع إن تأخر النجاح.' },
      { word: 'جلدا', definition: 'صبورا قويا على الشدائد', translations: { en: 'steadfast', fr: 'endurant' }, example: 'كان الفلاح جلدا على التعب.' },
      { word: 'شيمتك', definition: 'خلقك وطبعك', translations: { en: 'your character', fr: 'ta nature' }, example: 'الكرم شيمتك التي نعرفها.' },
      { word: 'للظمآن', definition: 'لمن اشتد عطشه', translations: { en: 'for the thirsty', fr: 'pour l’assoiffé' }, example: 'قدّم الماء للظمآن.' },
    ],
    questions: [
      { q: 'لماذا لا ينبغي أن نجزع من المصائب؟', options: ['لأن حوادث الدنيا لا تبقى', 'لأنها لا تصيب أحدا', 'لأن المال يمنعها', 'لأن الليالي طويلة'], answer: 0 },
      { q: 'بماذا يشبه الشاعر طلب السماحة من البخيل؟', options: ['بطلب الماء من النار', 'بالمشي في الليل', 'بركوب البحر', 'بانتظار الربيع'], answer: 0 },
    ],
  },
  {
    id: 'ibn-battuta', title: 'رحلة ابن بطوطة', author: 'ابن بطوطة', year: 1355, lang: 'ar',
    genre: 'Adventure', difficulty: 'advanced', source: 'تحفة النظار في غرائب الأمصار — Wikisource', sourceUrl: search('ar.wikisource.org', 'رحلة ابن بطوطة الخروج من طنجة'),
    text: `كان خروجي من طنجة مسقط رأسي في يوم الخميس الثاني من شهر الله رجب الفرد عام خمسة وعشرين وسبعمائة، معتمدا حج بيت الله الحرام، وزيارة قبر الرسول عليه أفضل الصلاة والسلام. منفردا عن رفيق آنس بصحبته، وراكب أكون في جملته، لباعث على النفس شديد العزائم، وشوق إلى تلك المعاهد الشريفة كامن في الحيازم. فحزمت أمري على هجر الأحباب من الإناث والذكور، وفارقت وطني مفارقة الطيور للوكور. وكان والداي بقيد الحياة فتحملت لبعدهما وصبا، ولقيت كما لقيا من الفراق نصبا وسني يومئذ اثنتان وعشرون سنة.`,
    vocab: [
      { word: 'منفردا', definition: 'وحده بلا رفيق', translations: { en: 'alone', fr: 'seul' }, example: 'سافر الشاب منفردا إلى المدينة.' },
      { word: 'كامن', definition: 'خفي مستتر', translations: { en: 'hidden, latent', fr: 'latent, caché' }, example: 'في كل طفل إبداع كامن.' },
      { word: 'الحيازم', definition: 'الصدور', translations: { en: 'the breasts, hearts', fr: 'les poitrines' }, example: 'بقي الشوق في الحيازم سنين.' },
      { word: 'للوكور', definition: 'لأعشاش الطيور', translations: { en: 'for the nests', fr: 'pour les nids' }, example: 'عادت النسور للوكور عند المساء.' },
    ],
    questions: [
      { q: 'من أين بدأ ابن بطوطة رحلته؟', options: ['من طنجة', 'من فاس', 'من تونس', 'من القاهرة'], answer: 0 },
      { q: 'كم كان عمره عند خروجه؟', options: ['اثنتان وعشرون سنة', 'خمس وعشرون سنة', 'ثلاثون سنة', 'خمس عشرة سنة'], answer: 0 },
    ],
  },
  {
    id: 'ibn-khaldun', title: 'مقدمة ابن خلدون', author: 'ابن خلدون', year: 1377, lang: 'ar',
    genre: 'Historical', difficulty: 'expert', source: 'مقدمة ابن خلدون — Wikisource', sourceUrl: search('ar.wikisource.org', 'مقدمة ابن خلدون القسم الأول'),
    text: `اعلم أن فن التأريخ فن عزيز المذهب جم الفوائد شريف الغاية إذ هو يوقفنا على أحوال الماضين من الأمم في أخلاقهم. والأنبياء في سيرهم. والملوك في دولهم وسياستهم. حتى تتم فائدة الاقتداء في ذلك لمن يرومه في أحوال الدين والدنيا فهو محتاج إلى مآخذ متعددة ومعارف متنوعة وحسن نظر وتثبت يفضيان بصاحبهما إلى الحق وينكبان به عن المزلات والمغالط.`,
    vocab: [
      { word: 'جم', definition: 'كثير', translations: { en: 'abundant', fr: 'abondant' }, example: 'هذا كتاب جم الفوائد.' },
      { word: 'الاقتداء', definition: 'اتباع مثال حسن', translations: { en: 'following an example', fr: 'le fait de suivre un exemple' }, example: 'يستحق المعلم الصالح الاقتداء به.' },
      { word: 'يرومه', definition: 'يطلبه ويقصده', translations: { en: 'seeks it', fr: 'le recherche' }, example: 'بلغ الطالب ما كان يرومه.' },
      { word: 'المزلات', definition: 'مواضع الخطأ والزلل', translations: { en: 'pitfalls', fr: 'les faux pas' }, example: 'يحذّرنا الحكيم من المزلات.' },
    ],
    questions: [
      { q: 'على ماذا يوقفنا فن التأريخ؟', options: ['على أحوال الماضين من الأمم', 'على حركة النجوم', 'على أسعار السلع', 'على لغات الطير'], answer: 0 },
      { q: 'إلى ماذا يحتاج المؤرخ؟', options: ['إلى مآخذ متعددة وتثبت', 'إلى مال كثير', 'إلى جيش قوي', 'إلى صوت جميل'], answer: 0 },
    ],
  },
]

export const bookById = (id: string) => BOOKS.find((b) => b.id === id)
