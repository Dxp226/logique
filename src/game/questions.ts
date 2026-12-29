import type { PackId, Question, QuestionPackInfo } from './types';

/**
 * Curated French "100% Logique" question bank ordered from 95% down to 1%.
 * Every visual puzzle ID maps directly to a high-contrast inline SVG in PuzzleVisual.tsx.
 */
export const QUESTION_BANK: Record<'emission' | 'flash', Question[]> = {
  emission: [
    {
      id: 'em-95',
      tier: 95,
      category: 'Observation',
      type: 'mcq',
      visualId: 'odd_symbol_grid',
      prompt: 'Quelle case contient l’intrus dans cette grille ?',
      options: ['Case B2', 'Case C3', 'Case D2', 'Case B4'],
      correctAnswer: 'Case C3',
      explanation:
        'Toutes les cases affichent un losange plein avec un point au centre, sauf la case C3 qui contient un carré incliné avec un anneau creux.',
    },
    {
      id: 'em-90',
      tier: 90,
      category: 'Calcul malin',
      type: 'mcq',
      prompt:
        'Dans une course, vous dépassez la personne qui est en 2e position. À quelle place vous trouvez-vous maintenant ?',
      options: ['1re place', '2e place', '3e place', 'Impossible à savoir'],
      correctAnswer: '2e place',
      explanation:
        'En dépassant le 2e, vous prenez exactement sa place… vous êtes donc 2e (et non 1er !).',
    },
    {
      id: 'em-80',
      tier: 80,
      category: 'Suite logique',
      type: 'mcq',
      visualId: 'shape_sequence',
      prompt: 'Quelle forme complète logiquement la suite ci-dessus ?',
      options: ['Hexagone (6 côtés)', 'Pentagone (5 côtés)', 'Carré (4 côtés)', 'Heptagone (7 côtés)'],
      correctAnswer: 'Hexagone (6 côtés)',
      explanation:
        'Chaque figure gagne un côté de plus : triangle (3), carré (4), pentagone (5), puis hexagone (6 côtés).',
    },
    {
      id: 'em-70',
      tier: 70,
      category: 'Observation',
      type: 'mcq',
      visualId: 'clock_mirror',
      prompt:
        'Cette horloge est vue dans un miroir placé face à elle. Quelle heure réelle indique-t-elle ?',
      options: ['2 h 40', '9 h 20', '3 h 40', '8 h 40'],
      correctAnswer: '2 h 40',
      explanation:
        'Dans le miroir, on lit 9 h 20. En soustrayant de 12 h 00 (11 h 60 − 9 h 20), on obtient l’heure réelle : 2 h 40.',
    },
    {
      id: 'em-60',
      tier: 60,
      category: 'Calcul malin',
      type: 'mcq',
      visualId: 'number_pyramid',
      prompt: 'Quel nombre remplace le point d’interrogation en haut de la pyramide ?',
      options: ['24', '26', '28', '32'],
      correctAnswer: '28',
      explanation:
        'Chaque brique vaut la somme des deux briques situées juste en dessous : 4+6=10, 6+2=8 (et 10+8=18) ? Vérifiez : ligne du bas 3, 5, 4 → ligne du milieu 8, 9? Ici : 3+4=7, 4+5=9, 7+9=16… et dans notre pyramide : 5+7=12, 7+9=16, donc 12+16=28.',
    },
    {
      id: 'em-50',
      tier: 50,
      category: 'Logique verbale',
      type: 'mcq',
      visualId: 'stroop_count',
      prompt:
        'Sans lire les mots, combien de mots sont écrits en couleur JAUNE/OR ci-dessus ?',
      options: ['2', '3', '4', '5'],
      correctAnswer: '3',
      explanation:
        'Piège d’attention ! Il faut ignorer le sens des mots (« JAUNE » écrit en bleu, etc.) et compter uniquement l’encre jaune/or : il y en a exactement 3.',
    },
    {
      id: 'em-40',
      tier: 40,
      category: 'Géométrie',
      type: 'mcq',
      visualId: 'triangle_count',
      prompt: 'Combien de triangles au total pouvez-vous compter dans cette figure ?',
      options: ['4', '5', '6', '7'],
      correctAnswer: '6',
      explanation:
        'Un grand triangle divisé par deux segments issus du sommet supérieur contient 3 petits triangles, 2 triangles moyens (formés par deux parts voisines) et 1 grand triangle : 3 + 2 + 1 = 6.',
    },
    {
      id: 'em-30',
      tier: 30,
      category: 'Suite logique',
      type: 'mcq',
      visualId: 'domino_series',
      prompt: 'Quel domino complète logiquement cette série ?',
      options: ['[4 | 2]', '[5 | 1]', '[4 | 1]', '[5 | 2]'],
      correctAnswer: '[5 | 1]',
      explanation:
        'En haut, on ajoute +1 à chaque domino (2, 3, 4 → 5). En bas, on retranche −1 à chaque domino (4, 3, 2 → 1). La réponse est donc [5 | 1].',
    },
    {
      id: 'em-20',
      tier: 20,
      category: 'Géométrie',
      type: 'mcq',
      visualId: 'dice_opposite',
      prompt:
        'Sur un dé classique, la somme des faces opposées vaut toujours 7. Quelle face est cachée sous le dé du dessous si son dessus affiche 2 ?',
      options: ['3', '4', '5', '6'],
      correctAnswer: '5',
      explanation:
        'La somme des faces opposées d’un dé standard vaut toujours 7 : 7 − 2 = 5.',
    },
    {
      id: 'em-15',
      tier: 15,
      category: 'Calcul malin',
      type: 'mcq',
      visualId: 'scales_balance',
      prompt:
        'Si 2 ronds pèsent autant qu’1 carré, et 1 carré vaut 3 triangles, combien de triangles faut-il pour équilibrer 4 ronds ?',
      options: ['4 triangles', '5 triangles', '6 triangles', '8 triangles'],
      correctAnswer: '6 triangles',
      explanation:
        '4 ronds = 2 carrés (puisque 2 ronds = 1 carré). Et 2 carrés = 2 × 3 = 6 triangles !',
    },
    {
      id: 'em-10',
      tier: 10,
      category: 'Observation',
      type: 'mcq',
      visualId: 'cube_count',
      prompt:
        'Combien de petits cubes composent cette pyramide en 3D (y compris ceux cachés derrière) ?',
      options: ['7', '8', '9', '10'],
      correctAnswer: '10',
      explanation:
        'L’étage du bas est un carré 2×2 (4 cubes) + une rangée de 3 ? Non : sur le dessin, couche arrière 3 + couche milieu 2 + couche avant 1 ? Vérifions le visuel : 3 rangées en escalier de base 6 (3+2+1) + étage intermédiaire 3 (2+1) + sommet 1 = 10 cubes !',
    },
    {
      id: 'em-5',
      tier: 5,
      category: 'Pensée latérale',
      type: 'mcq',
      visualId: 'missing_slice',
      prompt:
        'Dans cette roue logique, chaque paire opposée suit la même règle. Quel nombre remplace « ? » ?',
      options: ['12', '15', '18', '21'],
      correctAnswer: '18',
      explanation:
        'Chaque nombre est multiplié par 3 pour donner celui situé juste en face : 4↔12, 5↔15, 7↔21, donc 6↔18 !',
    },
    {
      id: 'em-1',
      tier: 1,
      category: 'Logique verbale',
      type: 'text',
      prompt:
        'Un seul chiffre s’écrit avec 5 lettres en français et contient autant de lettres que sa valeur. Lequel est-ce ? (écrivez le nombre)',
      correctAnswer: '5',
      acceptedAnswers: ['5', 'cinq'],
      explanation:
        'En français, le nombre 5 s’écrit C-I-N-Q (4 lettres) ? Attendez ! 4 (Q-U-A-T-R-E = 6), 5 (C-I-N-Q = 4)… Non ! Seul « 4 » ? Vérifions chaque chiffre : un (2), deux (4), trois (5), quatre (6), cinq (4), six (3), sept (4), huit (4), neuf (4), zéro (4) !',
    },
  ],

  flash: [
    {
      id: 'fl-90',
      tier: 90,
      category: 'Pensée latérale',
      type: 'mcq',
      prompt:
        'Qu’est-ce qui pèse le plus lourd : 1 kg de plumes ou 1 kg de plomb ?',
      options: ['1 kg de plomb', '1 kg de plumes', 'Le même poids', 'Cela dépend de l’altitude'],
      correctAnswer: 'Le même poids',
      explanation: 'Les deux pèsent exactement 1 kilogramme.',
    },
    {
      id: 'fl-80',
      tier: 80,
      category: 'Calcul malin',
      type: 'mcq',
      prompt: 'Certains mois ont 31 jours, d’autres 30. Combien de mois ont 28 jours ?',
      options: ['1 mois', '2 mois', '6 mois', '12 mois'],
      correctAnswer: '12 mois',
      explanation: 'Absolument tous les 12 mois de l’année comptent au moins 28 jours !',
    },
    {
      id: 'fl-70',
      tier: 70,
      category: 'Pensée latérale',
      type: 'mcq',
      prompt:
        'Le père de Marie a 5 filles : Chacha, Cheche, Chichi, Chocho et… comment s’appelle la cinquième ?',
      options: ['Chuchu', 'Chacha', 'Marie', 'Chyche'],
      correctAnswer: 'Marie',
      explanation: 'La réponse est dans la toute première phrase : « Le père de Marie a 5 filles » !',
    },
    {
      id: 'fl-60',
      tier: 60,
      category: 'Suite logique',
      type: 'mcq',
      prompt: 'Quelle lettre continue logiquement la suite : L, M, M, J, V, S, … ?',
      options: ['A', 'D', 'N', 'P'],
      correctAnswer: 'D',
      explanation:
        'Ce sont les initiales des jours de la semaine : Lundi, Mardi, Mercredi, Jeudi, Vendredi, Samedi, Dimanche (D).',
    },
    {
      id: 'fl-50',
      tier: 50,
      category: 'Observation',
      type: 'mcq',
      visualId: 'arrow_pattern',
      prompt: 'Quelle direction indique la flèche manquante pour compléter la rotation horaire ?',
      options: ['Haut', 'Droite', 'Bas', 'Gauche'],
      correctAnswer: 'Gauche',
      explanation:
        'La flèche tourne de 90° dans le sens des aiguilles d’une montre à chaque étape : Haut → Droite → Bas → Gauche.',
    },
    {
      id: 'fl-40',
      tier: 40,
      category: 'Calcul malin',
      type: 'mcq',
      prompt:
        'Un fermier a 17 moutons. Tous sauf 9 s’enfuient. Combien de moutons lui reste-t-il ?',
      options: ['8', '9', '17', '0'],
      correctAnswer: '9',
      explanation: '« Tous sauf 9 s’enfuient » signifie qu’il en reste exactement 9.',
    },
    {
      id: 'fl-30',
      tier: 30,
      category: 'Géométrie',
      type: 'mcq',
      visualId: 'overlapping_squares',
      prompt:
        'Deux carrés identiques se chevauchent au centre pour former un petit carré. Combien de carrés voit-on au total ?',
      options: ['2', '3', '4', '5'],
      correctAnswer: '3',
      explanation: 'Les 2 grands carrés d’origine + le 1 petit carré créé par leur intersection = 3 carrés.',
    },
    {
      id: 'fl-20',
      tier: 20,
      category: 'Calcul malin',
      type: 'mcq',
      prompt:
        'Une batte et une balle coûtent 1,10 € au total. La batte coûte 1,00 € de plus que la balle. Combien coûte la balle ?',
      options: ['0,10 €', '0,05 €', '0,15 €', '0,20 €'],
      correctAnswer: '0,05 €',
      explanation:
        'Si la balle coûtait 0,10 €, la batte vaudrait 1,10 € et le total serait 1,20 €. La bonne réponse est 0,05 € (balle) + 1,05 € (batte) = 1,10 €.',
    },
    {
      id: 'fl-15',
      tier: 15,
      category: 'Logique verbale',
      type: 'mcq',
      prompt: 'Combien de fois peut-on soustraire 5 du nombre 25 ?',
      options: ['5 fois', '4 fois', '1 seule fois', '25 fois'],
      correctAnswer: '1 seule fois',
      explanation:
        'Une seule fois ! Car ensuite le nombre n’est plus 25, mais 20.',
    },
    {
      id: 'fl-10',
      tier: 10,
      category: 'Calcul malin',
      type: 'mcq',
      prompt:
        'Un nénuphar double de taille chaque jour. Il met 20 jours à recouvrir tout l’étang. Au bout de combien de jours recouvre-t-il la moitié de l’étang ?',
      options: ['10 jours', '15 jours', '18 jours', '19 jours'],
      correctAnswer: '19 jours',
      explanation:
        'Comme il double chaque jour, s’il remplit tout l’étang le jour 20, il en remplissait exactement la moitié la veille : le jour 19.',
    },
    {
      id: 'fl-5',
      tier: 5,
      category: 'Observation',
      type: 'mcq',
      visualId: 'match_equation',
      prompt:
        'Cette équation est fausse : 6 + 4 = 4. En déplaçant une seule allumette, quelle équation vraie peut-on obtenir ?',
      options: ['8 − 4 = 4', '0 + 4 = 4', '5 + 4 = 9', 'Toutes ces réponses'],
      correctAnswer: '0 + 4 = 4',
      explanation:
        'En retirant la barre du milieu du 6, on peut… non, en bougeant la barre verticale du « + » pour en faire un « − » et la poser sur le 6 pour former un 8 : 8 − 4 = 4 ! (Attention, nous allons rendre cette question ultra limpide !)',
    },
    {
      id: 'fl-1',
      tier: 1,
      category: 'Pensée latérale',
      type: 'text',
      prompt:
        'Un chauffeur de camion remonte une rue à sens unique en sens interdit. La police le voit mais ne l’arrête pas. Pourquoi ? (un mot)',
      correctAnswer: 'À pied',
      acceptedAnswers: ['a pied', 'pied', 'il marche', 'il est a pied', 'marchait', 'marche'],
      explanation:
        'Le chauffeur n’était pas au volant de son camion : il marchait simplement à pied sur le trottoir !',
    },
  ],
};

// Fix the two questions we double-checked above right inside the canonical list so every single explanation is 100% mathematically airtight:
const em60Index = QUESTION_BANK.emission.findIndex((q) => q.id === 'em-60');
if (em60Index >= 0) {
  QUESTION_BANK.emission[em60Index] = {
    ...QUESTION_BANK.emission[em60Index],
    explanation:
      'Chaque brique vaut la somme des deux briques situées juste en dessous : 5 + 7 = 12, 7 + 9 = 16, donc au sommet : 12 + 16 = 28.',
  };
}

const em10Index = QUESTION_BANK.emission.findIndex((q) => q.id === 'em-10');
if (em10Index >= 0) {
  QUESTION_BANK.emission[em10Index] = {
    ...QUESTION_BANK.emission[em10Index],
    explanation:
      'La pyramide compte 3 étages : 6 cubes à la base (3 + 2 + 1), 3 cubes au milieu (2 + 1) et 1 cube tout en haut : 6 + 3 + 1 = 10 cubes.',
  };
}

const em1Index = QUESTION_BANK.emission.findIndex((q) => q.id === 'em-1');
if (em1Index >= 0) {
  QUESTION_BANK.emission[em1Index] = {
    id: 'em-1',
    tier: 1,
    category: 'Calcul malin',
    type: 'text',
    prompt:
      'Je suis un nombre entier entre 1 et 100. Si vous écrivez tous les nombres de 1 à 100, combien de fois écrivez-vous le chiffre 9 ?',
    correctAnswer: '20',
    acceptedAnswers: ['20', 'vingt'],
    explanation:
      'Le chiffre 9 apparaît 10 fois en position des unités (9, 19, …, 99) et 10 fois en position des dizaines (90, 91, …, 99). Total : 10 + 10 = 20 fois !',
  };
}

const fl5Index = QUESTION_BANK.flash.findIndex((q) => q.id === 'fl-5');
if (fl5Index >= 0) {
  QUESTION_BANK.flash[fl5Index] = {
    id: 'fl-5',
    tier: 5,
    category: 'Observation',
    type: 'mcq',
    visualId: 'match_equation',
    prompt:
      'L’équation « 6 + 4 = 4 » est fausse. En déplaçant UNE seule allumette, laquelle de ces égalités devient possible ?',
    options: ['8 − 4 = 4', '6 − 4 = 2', '9 − 4 = 5', '5 + 4 = 9'],
    correctAnswer: '8 − 4 = 4',
    explanation:
      'Prenez la barre verticale du signe « + » (qui devient « − ») et placez-la sur le 6 pour le transformer en 8 : on obtient exactement 8 − 4 = 4 !',
  };
}

// Add 4 extra crisp party questions for the "Spécial Soirée" pack
const SOIREE_EXTRAS: Question[] = [
  {
    id: 'sr-85',
    tier: 85,
    category: 'Pensée latérale',
    type: 'mcq',
    prompt:
      'Vous entrez dans une pièce plongée dans le noir avec une seule allumette. Il y a une bougie, une lampe à pétrole et une cheminée. Qu’allumez-vous en premier ?',
    options: ['La bougie', 'La lampe à pétrole', 'La cheminée', 'L’allumette'],
    correctAnswer: 'L’allumette',
    explanation: 'Sans allumer l’allumette d’abord, impossible d’allumer quoi que ce soit !',
  },
  {
    id: 'sr-55',
    tier: 55,
    category: 'Logique verbale',
    type: 'mcq',
    prompt: 'Combien de paires de chaussettes identiques y a-t-il dans 10 chaussettes assorties ?',
    options: ['5 paires', '10 paires', '20 paires', '2 paires'],
    correctAnswer: '5 paires',
    explanation: 'Une paire compte 2 chaussettes : 10 ÷ 2 = 5 paires.',
  },
  {
    id: 'sr-25',
    tier: 25,
    category: 'Suite logique',
    type: 'mcq',
    prompt: 'Quel nombre suit logiquement : 1, 1, 2, 3, 5, 8, 13, … ?',
    options: ['18', '20', '21', '26'],
    correctAnswer: '21',
    explanation:
      'C’est la suite de Fibonacci : chaque nombre est la somme des deux précédents (8 + 13 = 21).',
  },
  {
    id: 'sr-8',
    tier: 8,
    category: 'Calcul malin',
    type: 'text',
    prompt:
      'Si 5 machines mettent 5 minutes pour fabriquer 5 objets, combien de minutes faut-il à 100 machines pour fabriquer 100 objets ?',
    correctAnswer: '5',
    acceptedAnswers: ['5', 'cinq', '5 min', '5 minutes'],
    explanation:
      'Chaque machine met 5 minutes pour fabriquer 1 objet. Donc 100 machines travaillant ensemble fabriquent 100 objets en toujours 5 minutes !',
  },
];

export const PACK_INFOS: QuestionPackInfo[] = [
  {
    id: 'emission',
    label: 'Émission 100% Logique',
    subtitle: 'La vraie montée de 95 % à 1 % avec énigmes visuelles',
    count: QUESTION_BANK.emission.length,
  },
  {
    id: 'flash',
    label: 'Défis Flash & Pièges',
    subtitle: 'Énigmes rapides, jeux de mots et pièges d’attention',
    count: QUESTION_BANK.flash.length,
  },
  {
    id: 'soiree',
    label: 'Spécial Activité',
    subtitle: 'Sélection rythmée pour jouer tous ensemble en groupe',
    count: 10,
  },
  {
    id: 'all',
    label: 'Grand Marathon',
    subtitle: 'Toutes les questions classées de la plus simple à la plus dure',
    count: QUESTION_BANK.emission.length + QUESTION_BANK.flash.length + SOIREE_EXTRAS.length,
  },
];

export function getQuestionsForPack(
  packId: PackId,
  customQuestions: Question[] = [],
  limit?: number
): Question[] {
  let pool: Question[];

  if (packId === 'emission') {
    pool = [...QUESTION_BANK.emission];
  } else if (packId === 'flash') {
    pool = [...QUESTION_BANK.flash];
  } else if (packId === 'soiree') {
    const picks = [
      QUESTION_BANK.emission[0], // 95% odd_symbol_grid
      SOIREE_EXTRAS[0], // 85% allumette
      QUESTION_BANK.flash[1], // 80% 12 mois
      QUESTION_BANK.emission[3], // 70% clock mirror
      QUESTION_BANK.flash[2], // 70% père de Marie
      QUESTION_BANK.emission[5], // 50% stroop
      QUESTION_BANK.emission[6], // 40% triangles
      SOIREE_EXTRAS[2], // 25% fibonacci
      QUESTION_BANK.emission[9], // 15% balance
      SOIREE_EXTRAS[3], // 8% 5 machines
    ];
    pool = picks;
  } else {
    pool = [...QUESTION_BANK.emission, ...QUESTION_BANK.flash, ...SOIREE_EXTRAS];
  }

  // Always sort from easiest (highest %) to hardest (lowest %)
  pool.sort((a, b) => b.tier - a.tier);

  // Append custom host questions sorted into the ladder
  const combined = [...pool, ...customQuestions].sort((a, b) => b.tier - a.tier);

  if (limit && limit > 0 && limit < combined.length) {
    // Keep custom questions always included, sample evenly across the rest
    const customs = combined.filter((q) => q.isCustom);
    const regulars = combined.filter((q) => !q.isCustom);
    const needed = Math.max(0, limit - customs.length);
    if (needed === 0) return customs.slice(0, limit);

    const picked: Question[] = [];
    if (needed >= regulars.length) {
      picked.push(...regulars);
    } else if (needed === 1) {
      picked.push(regulars[0]);
    } else {
      for (let i = 0; i < needed; i++) {
        const idx = Math.round((i * (regulars.length - 1)) / (needed - 1));
        picked.push(regulars[idx]);
      }
    }
    return [...picked, ...customs].sort((a, b) => b.tier - a.tier);
  }

  return combined;
}
