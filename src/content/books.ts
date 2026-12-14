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
]

export const bookById = (id: string) => BOOKS.find((b) => b.id === id)
