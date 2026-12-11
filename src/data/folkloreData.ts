import { CulturalHotspot, FolkloreTheme, MoldovanProverb } from "../types";

export const HERO_SITTING_IMAGE_PATH = "/src/assets/images/hero_moldovan_meadow_1796997066087.jpg";
export const HERO_STAGE_IMAGE_PATH = "/src/assets/images/hero_meadow_stage_1796997741819.jpg";
export const BOY_JUMP_SPRITE_PATH = "/src/assets/images/boy_jump_pose_1796998215476.jpg";
export const BOY_RUN_SPRITE_PATH = "/src/assets/images/boy_run_pose_1796998216181.jpg";

export const FOLKLORE_THEMES: FolkloreTheme[] = [
  {
    id: "Făt-Frumos",
    titleEn: "Făt-Frumos",
    titleRo: "Făt-Frumos",
    subtitleEn: "The Brave Youth & the Golden Meadow",
    subtitleRo: "Voinicul cel Viteaz și Plaiul de Aur",
    promptHintEn: "A courageous boy sets out past the whispering oaks with a loyal horse.",
    promptHintRo: "Un băiat curajos pornește dincolo de stejarii șoptitori alături de un cal năzdrăvan.",
  },
  {
    id: "Ileana Cosânzeana",
    titleEn: "Ileana Cosânzeana",
    titleRo: "Ileana Cosânzeana",
    subtitleEn: "The Maiden of the Sunlit Flowers",
    subtitleRo: "Zâna Florilor de Sânziene",
    promptHintEn: "Kindness and song awaken silver blossoms in the quiet Moldovan hills.",
    promptHintRo: "Bunătatea și cântecul trezesc flori de argint pe dealurile liniștite ale Moldovei.",
  },
  {
    id: "Păcală",
    titleEn: "Păcală",
    titleRo: "Păcală",
    subtitleEn: "Merry Wit & Village Wisdom",
    subtitleRo: "Snoave Vesele și Înțelepciune",
    promptHintEn: "A cheerful villager solves a silly riddle with laughter and a clever smile.",
    promptHintRo: "Un sătean isteț dezleagă o ghicitoare cu voie bună și un zâmbet șiret.",
  },
  {
    id: "Codrii fermecați",
    titleEn: "The Enchanted Codri",
    titleRo: "Codrii Fermecați",
    subtitleEn: "Woodland Spirits & Talking Foxes",
    subtitleRo: "Spiriduși ai Pădurii și Vulpi Vorbitoare",
    promptHintEn: "Beneath ancient beech trees, mossy springs whisper secrets to gentle hearts.",
    promptHintRo: "Sub fagi bătrâni, izvoarele cu mușchi șoptesc taine inimilor blânde.",
  },
];

export const CULTURAL_HOTSPOTS: CulturalHotspot[] = [
  {
    id: "caciula",
    xPercent: 41,
    yPercent: 43,
    labelEn: "Boy's Căciulă",
    labelRo: "Căciula de Miel",
    kickerEn: "Shepherd & Rural Heritage",
    kickerRo: "Moștenire Pastorală",
    titleEn: "The Tall Wool Căciulă",
    titleRo: "Căciula Moldovenească din Astragan",
    descriptionEn:
      "Hand-shaped from soft, curled sheep's wool (karakul or astrakhan), the tall pointed căciulă keeps village boys warm through misty Moldovan autumns and snowy winters. Tilted slightly with pride, it has symbolized dignity, craftsmanship, and closeness to the rolling hills for centuries.",
    descriptionRo:
      "Cusută cu grijă din blană moale de miel brumăriu sau negru (caracul), căciula țuguiată îi încălzește pe flăcăii satului în toamnele cețoase și iernile cu omăt. Purtată cu mândrie, ea simbolizează demnitatea și legătura străbună cu plaiurile Moldovei.",
    heritageNoteEn: "In old village carols, a boy's căciulă is often tucked with a sprig of sweet basil (busuioc) for luck.",
    heritageNoteRo: "În colindele de altădată, la căciulă se prindea o crenguță de busuioc pentru noroc și sănătate.",
  },
  {
    id: "attire",
    xPercent: 38,
    yPercent: 68,
    labelEn: "Ie & Bondiță",
    labelRo: "Ie și Bondiță",
    kickerEn: "Sacred Needlecraft",
    kickerRo: "Cusături Tradiționale",
    titleEn: "Embroidered Ie & Sheepskin Bondiță",
    titleRo: "Cămașa cu Altiță și Bondița",
    descriptionEn:
      "Beneath his dark wool-trimmed sheepskin vest (bondiță) and woven crimson sash (brâu), the boy wears a hand-loomed linen shirt (ie). Every red and black geometric stitch—diamonds for wheat fields, wavy lines for rivers—is sewn as a silent prayer of protection by mothers and grandmothers.",
    descriptionRo:
      "Pe sub bondița de piele tivită cu blăniță și brâul roșu țesut la război, băiatul poartă o cămașă de pânză albă. Fiecare semn geometric cusut cu roșu și negru—romburi pentru rodnicie, valuri pentru izvoare—este o urare tăcută de ocrotire.",
    heritageNoteEn: "UNESCO recognized the art of the traditional blouse with embroidered shoulder (altiță) as Intangible Cultural Heritage.",
    heritageNoteRo: "Arta cămășii cu altiță este înscrisă în patrimoniul cultural imaterial UNESCO.",
  },
  {
    id: "rug",
    xPercent: 27,
    yPercent: 86,
    labelEn: "Woven Rug",
    labelRo: "Covor Moldovenesc",
    kickerEn: "UNESCO Living Craft",
    kickerRo: "Patrimoniu UNESCO",
    titleEn: "The Traditional Moldovan Rug (Scoarța)",
    titleRo: "Covorul Tradițional (Scoarța)",
    descriptionEn:
      "Spread across the meadow grass is a hand-woven wool carpet dyed with walnut husks, madder root, onion skins, and wild chamomile. Its crimson, forest green, and cream motifs often depict the Tree of Life, roses, and birds—turning every family rug into a woven garden.",
    descriptionRo:
      "Așternut pe iarba din poiană, covorul de lână este țesut manual și vopsit cu coji de nucă, roibă și mușețel. Motivele sale cu Pomul Vieții, trandafiri și păsări transformă fiecare scoarță într-o grădină înflorită a casei.",
    heritageNoteEn: "Traditional wall-carpet craftsmanship in Moldova and Romania was inscribed by UNESCO in 2016.",
    heritageNoteRo: "Tehnicile tradiționale de realizare a scoarței în Moldova și România au fost recunoscute de UNESCO în 2016.",
  },
  {
    id: "bunica",
    xPercent: 67,
    yPercent: 35,
    labelEn: "Bunica's Wisdom",
    labelRo: "Sfaturile Bunicii",
    kickerEn: "Oral Folk Wisdom",
    kickerRo: "Înțelepciune din Bătrâni",
    titleEn: "Bunica's Proverbs & Blessings",
    titleRo: "Proverbe și Binecuvântări de la Bunica",
    descriptionEn:
      "In Moldovan villages, grandmothers are the living keepers of memory—passing down proverbs, lullabies, and gentle blessings beneath the courtyard trees while hands stay busy spinning wool or turning story pages.",
    descriptionRo:
      "În satele moldovenești, bunicile sunt păstrătoarele vii ale amintirilor—transmițând povești, cântece de leagăn și vorbe cu tâlc sub umbra stejarilor bătrâni.",
    heritageNoteEn: "Click below to draw another traditional proverb from Bunica's memory.",
    heritageNoteRo: "Apasă mai jos pentru a asculta o altă vorbă înțeleaptă din lada de zestre a bunicii.",
  },
  {
    id: "book",
    xPercent: 60,
    yPercent: 65,
    labelEn: "Storybook",
    labelRo: "Cartea cu Povești",
    kickerEn: "Interactive Tales",
    kickerRo: "Povești Interactive",
    titleEn: "Open Bunica's Leather Storybook",
    titleRo: "Deschide Cartea cu Povești a Bunicii",
    descriptionEn:
      "This weathered leather book holds the enchanted tales of Făt-Frumos, Ileana Cosânzeana, Păcală, and every new adventure you dream up together.",
    descriptionRo:
      "Această carte veche cu coperți de piele păstrează basmele cu Făt-Frumos, Ileana Cosânzeana, Păcală și orice poveste nouă pe care o născociți împreună.",
    heritageNoteEn: "Click to step directly to the storybook pages below.",
    heritageNoteRo: "Apasă pentru a deschide paginile cărții de povești de mai jos.",
  },
];

export const MOLDOVAN_PROVERBS: MoldovanProverb[] = [
  {
    ro: "Vorba dulce mult aduce.",
    en: "A gentle word brings many blessings.",
    reflectionEn: "Kindness opens doors that anger can never unlock.",
    reflectionRo: "Blândețea deschide porți pe care mânia nu le poate clinti.",
  },
  {
    ro: "Omul sfințește locul.",
    en: "A good person blesses the place where they walk.",
    reflectionEn: "Even a small meadow becomes sacred when cared for with love.",
    reflectionRo: "Chiar și cea mai mică poiană devine sfântă când o îngrijești cu drag.",
  },
  {
    ro: "Bine faci, bine găsești.",
    en: "Do good, and goodness will greet you along the road.",
    reflectionEn: "Every helpful deed returns like spring swallows to the eaves.",
    reflectionRo: "Orice faptă bună se întoarce acasă ca rândunelele primăvara.",
  },
  {
    ro: "Să crești mare ca stejarul și curat ca izvorul.",
    en: "May you grow tall as the oak tree and pure as the forest spring.",
    reflectionEn: "Bunica's favorite blessing whispered over little embroidered shoulders.",
    reflectionRo: "Binecuvântarea dragă a bunicii, șoptită peste umerii cu ie cusută.",
  },
  {
    ro: "Prietenul bun la nevoie se cunoaște.",
    en: "A true friend is known when the path grows steep.",
    reflectionEn: "In every fairy tale, it is loyal companions who help heroes cross the dark woods.",
    reflectionRo: "În orice basm, prietenii credincioși sunt cei care te trec prin codrul adânc.",
  },
  {
    ro: "Cine are carte, are parte.",
    en: "Whoever cherishes stories and learning carries a treasure everywhere.",
    reflectionEn: "Each page turned beneath the oak tree plants a seed of wisdom.",
    reflectionRo: "Fiecare pagină citită sub stejar sădește o sămânță de lumină.",
  },
];

export const UI_COPY = {
  brand: {
    en: "Bunica's Meadow",
    ro: "Poiana Bunicii",
  },
  nav: {
    meadow: { en: "The Meadow", ro: "Poiana" },
    heritage: { en: "Cultural Treasures", ro: "Comori Tradiționale" },
    storybook: { en: "Storybook", ro: "Cartea cu Povești" },
    proverbs: { en: "Folk Wisdom", ro: "Proverbe" },
  },
  primaryCta: {
    en: "Ask for a Story",
    ro: "Cere o Poveste",
  },
  hero: {
    kicker: {
      en: "Moldovan Folklore & Interactive Storytelling",
      ro: "Folclor Moldovenesc și Povești Interactive",
    },
    headline: {
      en: "Beneath the Oak Tree, Every Tale Comes Alive",
      ro: "Sub Umbra Stejarului, Fiecare Basm Prinde Viață",
    },
    subhead: {
      en: "Explore the woven rug, the wool căciulă, and Bunica's open book—or sit beside them in the grass to shape a Moldovan fairy tale together.",
      ro: "Descoperă covorul țesut, căciula de miel și cartea deschisă a bunicii—sau așază-te pe iarbă să depănăm împreună un basm moldovenesc.",
    },
    hotspotHint: {
      en: "Click any glowing marker in the illustration to uncover its Moldovan heritage",
      ro: "Apasă pe orice semn luminos din ilustrație pentru a-i descoperi taina",
    },
  },
  storybook: {
    kicker: {
      en: "Ask Bunica for a Story",
      ro: "Întreabă pe Bunica de o Poveste",
    },
    chooseTheme: {
      en: "Choose a Classic Folklore Theme",
      ro: "Alege o Temă Clasică de Basm",
    },
    customLabel: {
      en: "Or whisper your own story idea to Bunica",
      ro: "Sau șoptește-i bunicii propria ta idee de poveste",
    },
    customPlaceholder: {
      en: "e.g., A story about a brave little boy and a talking fox in the oak woods...",
      ro: "de ex.: O poveste despre un băiețel curajos și o vulpe vorbitoare în codru...",
    },
    beginTale: {
      en: "Open the Book & Begin",
      ro: "Deschide Cartea și Începe",
    },
    loadingTitle: {
      en: "Bunica is turning the pages...",
      ro: "Bunica dă paginile...",
    },
    loadingSub: {
      en: "Listening to the oak leaves whisper the next part of your tale",
      ro: "Ascultă freamătul frunzelor de stejar pentru următoarea filă",
    },
    listenButton: {
      en: "Listen to Bunica",
      ro: "Ascultă pe Bunica",
    },
    pauseButton: {
      en: "Pause Voice",
      ro: "Pauză",
    },
    stopButton: {
      en: "Stop Reading",
      ro: "Oprește",
    },
    whatNext: {
      en: "Choose What Happens Next",
      ro: "Alege Ce Se Întâmplă Mai Departe",
    },
    finishStory: {
      en: "Bring the Story to a Cozy Ending",
      ro: "Încheie Povestea cu Bine",
    },
    newStory: {
      en: "Begin a New Fairy Tale",
      ro: "Începe un Basm Nou",
    },
    chapterLabel: {
      en: "Chapter",
      ro: "Capitolul",
    },
    wordTreasure: {
      en: "Word from Bunica's Village",
      ro: "Cuvânt din Satul Bunicii",
    },
    endBanner: {
      en: "And they lived happily beneath the sunlit Moldovan sky.",
      ro: "Și au trăit fericiți sub cerul luminos al Moldovei.",
    },
  },
};
