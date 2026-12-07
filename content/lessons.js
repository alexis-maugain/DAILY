// Leçons de culture générale rédigées pour DAILY (contenu de démonstration).
// Faits vérifiés auprès de sources établies ; les ordres de grandeur sont signalés comme tels.
export const LESSONS = [
  {
    id: 'procrastination',
    title: 'Pourquoi notre cerveau procrastine-t-il ?',
    kicker: 'Psychologie',
    category: 'psychologie',
    minutes: 4,
    intro: "Tu sais exactement ce que tu dois faire. Tu as le temps. Et pourtant, tu ouvres un nouvel onglet. Et si la procrastination n'était pas un problème de paresse, mais d'émotions ?",
    sections: [
      {
        heading: 'Un problème d’humeur, pas d’agenda',
        body: "Pendant longtemps, on a vu la procrastination comme un défaut de gestion du temps. Les chercheurs pensent aujourd’hui qu’il s’agit surtout de régulation émotionnelle. Le psychologue canadien Timothy Pychyl la décrit comme une stratégie pour fuir une émotion désagréable : l’ennui, l’anxiété, la peur d’échouer ou la confusion face à une tâche floue.\n\nRepousser procure un soulagement immédiat. Le cerveau retient la leçon : éviter fait du bien. C’est ce qui transforme un report ponctuel en habitude.",
      },
      {
        heading: 'Le présent gagne toujours contre le futur',
        body: "Notre cerveau accorde naturellement plus de valeur à ce qui est proche dans le temps : c’est l’« actualisation temporelle ». Une récompense immédiate (regarder une vidéo) pèse plus lourd qu’une récompense lointaine (un dossier bien rendu dans trois semaines).\n\nDes études d’imagerie suggèrent même que nous pensons à notre « moi futur » un peu comme à un étranger. Lui laisser la corvée paraît donc indolore… jusqu’au jour où il devient notre « moi présent ».",
      },
      {
        heading: 'Ce qui fonctionne vraiment',
        body: "Puisque le moteur est émotionnel, les solutions efficaces visent à rendre le démarrage moins pénible. Découper la tâche en une première action minuscule (« ouvrir le document et écrire le titre ») réduit l’appréhension. Les « intentions de mise en œuvre » – « quand je m’assois après le déjeuner, j’écris 10 lignes » – ont fait leurs preuves en laboratoire.\n\nEnfin, l’autocompassion aide : une étude menée sur des étudiants a montré que ceux qui se pardonnaient d’avoir procrastiné pour un premier examen procrastinaient moins pour le suivant.",
      },
    ],
    examples: [
      'Ranger son bureau avant de rédiger un rapport : on choisit une tâche utile mais émotionnellement plus confortable.',
      'La technique Pomodoro (25 minutes de travail, 5 minutes de pause) rend l’effort borné, donc moins menaçant.',
      'Préparer ses affaires de sport la veille réduit la « friction » du lendemain matin.',
    ],
    figures: [
      { value: '≈ 20 %', label: 'des adultes se décrivent comme des procrastinateurs chroniques (travaux de Joseph Ferrari)' },
      { value: '80 à 95 %', label: 'des étudiants déclarent procrastiner, selon la méta-analyse de Piers Steel (2007)' },
      { value: '25 min', label: 'la durée d’un « pomodoro », méthode inventée par Francesco Cirillo à la fin des années 1980' },
    ],
    conclusion: "Procrastiner n’est pas un défaut de caractère : c’est un réflexe de protection émotionnelle. Comprendre ce mécanisme permet d’agir sur la vraie cause – l’inconfort du démarrage – plutôt que de se reprocher son manque de volonté.",
    takeaways: [
      'La procrastination est d’abord une fuite d’émotions désagréables.',
      'Le cerveau surévalue les récompenses immédiates.',
      'Réduire la difficulté du premier pas est plus efficace que se culpabiliser.',
    ],
    essential: 'On ne procrastine pas une tâche, on procrastine l’émotion qu’elle provoque.',
    questions: [
      { q: 'Selon la recherche actuelle, la procrastination est surtout…', options: ['un problème de gestion du temps', 'une stratégie de régulation des émotions', 'un trait génétique fixe', 'un manque d’intelligence'], answer: 1, explanation: 'Repousser une tâche soulage à court terme une émotion désagréable (ennui, peur, anxiété).' },
      { q: 'Comment s’appelle la tendance à préférer une récompense immédiate ?', options: ['L’actualisation temporelle', 'L’effet placebo', 'Le biais de confirmation', 'L’effet de halo'], answer: 0, explanation: 'Plus une récompense est lointaine, moins le cerveau lui accorde de valeur.' },
      { q: 'Quelle attitude réduit la procrastination future, d’après une étude sur des étudiants ?', options: ['Se punir', 'Se pardonner', 'Travailler la nuit', 'Multiplier les tâches'], answer: 1, explanation: "L’autocompassion diminue l’émotion négative associée à la tâche, donc l’envie de l’éviter." },
    ],
    tags: ['cerveau', 'psychologie', 'habitudes', 'émotions'],
  },
  {
    id: 'internet',
    title: 'Comment fonctionne réellement Internet ?',
    kicker: 'Technologie',
    category: 'technologie',
    minutes: 5,
    intro: "Quand tu envoies une photo à l’autre bout du monde, elle met moins d’une seconde à arriver. Elle ne passe pas par « le cloud » ni par les satellites : elle voyage le plus souvent sous la mer, découpée en morceaux.",
    sections: [
      {
        heading: 'Un réseau de réseaux',
        body: "Internet n’appartient à personne. C’est une interconnexion de dizaines de milliers de réseaux – opérateurs, universités, entreprises – qui ont accepté de parler la même langue : la famille de protocoles TCP/IP, conçue par Vint Cerf et Bob Kahn dans les années 1970.\n\nSon ancêtre, ARPANET, relie ses premiers ordinateurs en 1969 aux États-Unis. Le Web, lui, n’arrive qu’en 1989, inventé par Tim Berners-Lee au CERN : ce n’est qu’un service parmi d’autres qui utilise Internet, comme l’e-mail.",
      },
      {
        heading: 'Des paquets qui voyagent seuls',
        body: "Tes données ne partent pas d’un bloc. Elles sont découpées en petits « paquets », chacun portant l’adresse de destination (l’adresse IP). Des machines appelées routeurs les font avancer de proche en proche, en choisissant à chaque étape le meilleur chemin disponible.\n\nLes paquets peuvent emprunter des routes différentes et arriver dans le désordre. À l’arrivée, le protocole TCP les remet dans l’ordre et redemande ceux qui se sont perdus. C’est ce qui rend le réseau si robuste : si une route est coupée, le trafic en prend une autre.",
      },
      {
        heading: 'L’annuaire et les câbles',
        body: "Les humains retiennent des noms (wikipedia.org), les machines des numéros. Le DNS, créé en 1983, joue le rôle d’annuaire : il traduit le nom en adresse IP en quelques millisecondes.\n\nPhysiquement, l’essentiel du trafic entre continents circule dans environ 1,4 million de kilomètres de câbles sous-marins en fibre optique, posés au fond des océans. Les satellites ne transportent qu’une petite fraction des données intercontinentales.",
      },
    ],
    examples: [
      'Taper une adresse web déclenche d’abord une requête DNS, puis l’échange de paquets avec le serveur.',
      'Une ancre de navire qui sectionne un câble sous-marin peut ralentir Internet dans toute une région.',
      'Les géants du numérique financent désormais leurs propres câbles transatlantiques.',
    ],
    figures: [
      { value: '1969', label: 'premiers échanges sur ARPANET, l’ancêtre d’Internet' },
      { value: '≈ 1,4 M km', label: 'de câbles sous-marins (ordre de grandeur, TeleGeography)' },
      { value: '≈ 5,5 milliards', label: 'de personnes connectées en 2024 selon l’UIT' },
    ],
    conclusion: "Internet est une prouesse de coopération plus que de technologie : un langage commun, des milliers d’acteurs indépendants et des kilomètres de fibre posés au fond des mers.",
    takeaways: [
      'Internet est un réseau de réseaux qui partagent le protocole TCP/IP.',
      'Les données voyagent en paquets indépendants, réassemblés à l’arrivée.',
      'Le Web (1989) n’est qu’un service qui fonctionne grâce à Internet.',
    ],
    essential: 'Internet ne flotte pas dans les nuages : il repose sur des câbles posés au fond des océans.',
    questions: [
      { q: 'Quel est le rôle du DNS ?', options: ['Chiffrer les messages', 'Traduire un nom de domaine en adresse IP', 'Accélérer la fibre', 'Stocker les sites web'], answer: 1, explanation: 'Le DNS est l’annuaire d’Internet.' },
      { q: 'Par où passe l’essentiel du trafic intercontinental ?', options: ['Les satellites', 'Les ondes radio', 'Les câbles sous-marins', 'Les antennes 5G'], answer: 2, explanation: 'Les câbles en fibre optique sous-marins transportent la grande majorité des données entre continents.' },
      { q: 'Le Web et Internet, c’est…', options: ['la même chose', 'deux noms pour le Wi-Fi', 'un service (le Web) qui fonctionne sur un réseau (Internet)', 'deux réseaux concurrents'], answer: 2, explanation: 'Le Web, inventé en 1989, est une application parmi d’autres d’Internet.' },
    ],
    tags: ['internet', 'technologie', 'réseaux', 'infrastructures'],
  },
  {
    id: 'japon-demographie',
    title: 'Pourquoi le Japon connaît-il une crise démographique ?',
    kicker: 'Géopolitique',
    category: 'geopolitique',
    minutes: 4,
    intro: "Au Japon, on vend désormais plus de couches pour adultes que pour bébés, selon le fabricant Unicharm. Comment la troisième économie mondiale des années 2000 en est-elle arrivée à perdre des centaines de milliers d’habitants chaque année ?",
    sections: [
      {
        heading: 'Moins de naissances, plus de longévité',
        body: "Une population se renouvelle si chaque femme a en moyenne environ 2,1 enfants. Au Japon, ce taux est tombé à 1,15 en 2024, un niveau historiquement bas. Dans le même temps, l’espérance de vie y est parmi les plus élevées du monde.\n\nRésultat : la population, qui a culminé vers 128 millions d’habitants en 2008, diminue désormais chaque année, et près de 3 Japonais sur 10 ont 65 ans ou plus.",
      },
      {
        heading: 'Les causes : coût, travail et normes sociales',
        body: "Les explications se cumulent. Le logement et l’éducation coûtent cher. La culture du travail impose de longues heures, difficilement compatibles avec la vie de famille. Les femmes restent souvent pénalisées dans leur carrière après une naissance, et le partage des tâches domestiques est très inégal.\n\nPar ailleurs, au Japon, très peu d’enfants naissent hors mariage. Or les mariages sont de plus en plus tardifs et moins nombreux : moins de mariages signifie mécaniquement moins de naissances.",
      },
      {
        heading: 'Quelles réponses ?',
        body: "Le gouvernement a créé en 2023 une Agence de l’enfance et de la famille et multiplie les aides : allocations, crèches, congés parentaux. L’archipel s’ouvre aussi prudemment à l’immigration de travail, longtemps taboue, et mise sur l’automatisation et la robotique pour compenser le manque de bras.\n\nLe cas japonais est observé de près : la Corée du Sud, l’Italie ou la Chine connaissent des dynamiques comparables, parfois plus marquées encore.",
      },
    ],
    examples: [
      'Des milliers d’écoles ferment chaque décennie faute d’élèves, surtout en zone rurale.',
      'Les « akiya », maisons abandonnées, se comptent en millions dans les campagnes japonaises.',
      'Des robots assistent déjà le personnel dans certaines maisons de retraite.',
    ],
    figures: [
      { value: '1,15', label: 'enfant par femme en 2024, record bas (seuil de renouvellement : ≈ 2,1)' },
      { value: '≈ 29 %', label: 'de la population a 65 ans ou plus' },
      { value: '< 700 000', label: 'naissances de Japonais en 2024, une première depuis le début des statistiques en 1899' },
    ],
    conclusion: "La crise démographique japonaise n’a pas une cause unique : elle résulte d’un mélange de contraintes économiques, d’organisation du travail et de normes sociales. C’est un laboratoire de ce qui attend de nombreux pays riches.",
    takeaways: [
      'Le renouvellement des générations demande environ 2,1 enfants par femme.',
      'Coût de la vie, culture du travail et mariages tardifs pèsent sur la natalité japonaise.',
      'Le Japon mise sur les aides familiales, l’immigration et l’automatisation.',
    ],
    essential: 'Une population vieillit par le haut (longévité) et par le bas (moins de naissances) : le Japon cumule les deux.',
    questions: [
      { q: 'Quel est le seuil de renouvellement des générations ?', options: ['1,2 enfant par femme', 'Environ 2,1 enfants par femme', '3 enfants par femme', '1,5 enfant par femme'], answer: 1, explanation: 'Le « 0,1 » compense la mortalité avant l’âge adulte et le léger excédent de naissances masculines.' },
      { q: 'Pourquoi la baisse des mariages pèse-t-elle autant au Japon ?', options: ['Le mariage y est interdit avant 30 ans', 'Très peu d’enfants y naissent hors mariage', 'Les couples mariés paient plus d’impôts', 'Ce n’est pas un facteur'], answer: 1, explanation: 'Moins de mariages signifie mécaniquement moins de naissances dans ce contexte.' },
      { q: 'Vers quelle année la population japonaise a-t-elle culminé ?', options: ['1990', '2008', '2020', '1970'], answer: 1, explanation: 'Elle a culminé vers 128 millions d’habitants avant de commencer à baisser.' },
    ],
    tags: ['démographie', 'japon', 'société', 'économie'],
  },
  {
    id: 'spacex-fusees',
    title: 'Comment SpaceX réussit-il à récupérer ses fusées ?',
    kicker: 'Espace',
    category: 'espace',
    minutes: 4,
    intro: "Imagine jeter un avion de ligne à la poubelle après chaque vol. C’est ce que faisait l’industrie spatiale avec ses fusées. Comment une entreprise a-t-elle appris à les faire revenir se poser… debout ?",
    sections: [
      {
        heading: 'Le premier étage, la pièce la plus chère',
        body: "Une fusée comme le Falcon 9 comporte deux étages. Le premier, avec ses neuf moteurs, propulse l’ensemble durant les premières minutes, puis se sépare. Selon SpaceX, il représente la majeure partie du coût du lanceur. Le récupérer, c’est donc diviser les coûts.\n\nLe 21 décembre 2015, un premier étage de Falcon 9 se pose pour la première fois sur la terre ferme, en Floride, après avoir mis des satellites en orbite.",
      },
      {
        heading: 'Une chorégraphie en trois allumages',
        body: "Après la séparation, le booster se retourne grâce à de petits propulseurs à gaz froid. Un premier allumage (« boostback ») peut le renvoyer vers la côte ; un deuxième freine sa rentrée dans l’atmosphère ; un dernier, quelques secondes avant le contact, le ralentit jusqu’à l’arrêt.\n\nPendant la descente, des ailerons en treillis (« grid fins ») orientent la fusée comme des gouvernails, et quatre jambes se déploient au dernier moment. Lorsque le carburant manque pour revenir, le booster se pose sur une barge autonome en pleine mer.",
      },
      {
        heading: 'Et maintenant : attraper les fusées au vol',
        body: "En octobre 2024, SpaceX est allé plus loin : le gigantesque booster Super Heavy de Starship a été rattrapé par les « bras » de sa tour de lancement, sans jambes d’atterrissage. L’objectif est une réutilisation rapide, presque comme un avion.\n\nLa réutilisation a fait chuter le coût d’accès à l’espace et explique en partie l’explosion du nombre de satellites, notamment ceux de la constellation Starlink.",
      },
    ],
    examples: [
      'Certains boosters Falcon 9 ont volé plus de vingt fois.',
      'Les barges de récupération portent des noms tirés des romans de science-fiction de Iain M. Banks.',
      'Blue Origin et des entreprises chinoises développent aussi des fusées réutilisables.',
    ],
    figures: [
      { value: '2015', label: 'premier atterrissage réussi d’un étage orbital de Falcon 9' },
      { value: '9', label: 'moteurs Merlin sur le premier étage du Falcon 9' },
      { value: '2024', label: 'première capture d’un booster Super Heavy par sa tour' },
    ],
    conclusion: "Récupérer une fusée, c’est maîtriser une descente pilotée par logiciel, au mètre près, à partir de plusieurs fois la vitesse du son. Cette prouesse a transformé l’économie spatiale.",
    takeaways: [
      'Le premier étage est la partie la plus coûteuse du lanceur.',
      'Il revient grâce à plusieurs allumages moteurs et des ailerons de guidage.',
      'La réutilisation a fait baisser fortement le coût d’accès à l’orbite.',
    ],
    essential: 'Réutiliser une fusée, c’est transformer un objet jetable en véhicule, comme un avion.',
    questions: [
      { q: 'Quelle partie du Falcon 9 est récupérée ?', options: ['La coiffe uniquement', 'Le premier étage', 'Le second étage', 'Les satellites'], answer: 1, explanation: 'Le premier étage, le plus cher, revient se poser. Les coiffes sont aussi souvent repêchées.' },
      { q: 'À quoi servent les « grid fins » ?', options: ['À produire de l’électricité', 'À orienter la fusée pendant la descente', 'À refroidir les moteurs', 'À amortir l’atterrissage'], answer: 1, explanation: 'Ces ailerons en treillis agissent comme des gouvernails dans l’atmosphère.' },
      { q: 'En quelle année a eu lieu le premier atterrissage d’un premier étage de Falcon 9 ?', options: ['2010', '2015', '2019', '2024'], answer: 1, explanation: 'Le 21 décembre 2015, à Cap Canaveral.' },
    ],
    tags: ['espace', 'innovation', 'ingénierie', 'entreprises'],
  },
  {
    id: 'bourse',
    title: 'Comment fonctionne la bourse ?',
    kicker: 'Économie',
    category: 'economie',
    minutes: 4,
    intro: "On en parle tous les soirs aux informations : « le CAC 40 a perdu 2 % ». Mais que s’échange-t-il vraiment, et pourquoi les prix bougent-ils autant ?",
    sections: [
      {
        heading: 'Acheter un morceau d’entreprise',
        body: "Une action est une part de propriété d’une entreprise. Quand une société « entre en bourse », elle vend une partie de son capital au public pour financer son développement. Ensuite, les actions s’échangent entre investisseurs sur un marché organisé : la bourse.\n\nCette idée n’est pas neuve : en 1602, la Compagnie néerlandaise des Indes orientales émet des actions négociables à Amsterdam, souvent considérée comme la première bourse moderne.",
      },
      {
        heading: 'Pourquoi les prix bougent',
        body: "Le prix d’une action résulte de la rencontre entre l’offre et la demande. Si davantage d’investisseurs veulent acheter que vendre, le prix monte. Ce qu’ils achètent, au fond, ce sont des anticipations : les bénéfices futurs de l’entreprise.\n\nUne bonne nouvelle (un produit qui cartonne) ou une mauvaise (une hausse des taux d’intérêt, une crise) modifie ces anticipations en quelques secondes. Les émotions – euphorie, panique – amplifient souvent les mouvements.",
      },
      {
        heading: 'Indices et long terme',
        body: "Un indice comme le CAC 40 ou le S&P 500 suit l’évolution d’un panier de grandes entreprises : c’est le thermomètre d’un marché. Beaucoup d’épargnants investissent aujourd’hui via des fonds indiciels (ETF) qui répliquent ces indices à faible coût.\n\nÀ court terme, la bourse est imprévisible. Sur plusieurs décennies, les actions ont historiquement rapporté davantage que les placements sans risque, mais avec des chutes parfois brutales : c’est la contrepartie du rendement.",
      },
    ],
    examples: [
      'Une entreprise qui annonce des bénéfices inférieurs aux attentes peut perdre 10 % en une séance, même si elle reste rentable.',
      'Le krach de 1929 et la crise financière de 2008 sont les grands exemples de chutes brutales.',
      'Un ETF « monde » permet d’investir dans des milliers d’entreprises avec un seul produit.',
    ],
    figures: [
      { value: '1602', label: 'naissance des premières actions négociables, à Amsterdam' },
      { value: '40', label: 'grandes entreprises françaises composent le CAC 40' },
      { value: '≈ 10 %', label: 'par an : rendement annuel moyen historique du S&P 500 depuis les années 1920, avant inflation (ordre de grandeur)' },
    ],
    conclusion: "La bourse est un marché d’anticipations : on n’y échange pas seulement des entreprises, mais des opinions sur leur avenir. D’où sa volatilité à court terme et sa logique de long terme.",
    takeaways: [
      'Une action est une part de propriété d’une entreprise.',
      'Le prix reflète l’offre, la demande et les anticipations de bénéfices.',
      'Un indice mesure la tendance d’un ensemble d’entreprises.',
    ],
    essential: 'En bourse, on achète moins le présent d’une entreprise que l’idée qu’on se fait de son avenir.',
    questions: [
      { q: 'Qu’est-ce qu’une action ?', options: ['Un prêt à l’État', 'Une part de propriété d’une entreprise', 'Une monnaie numérique', 'Une assurance'], answer: 1, explanation: 'Détenir une action, c’est posséder une petite partie du capital.' },
      { q: 'Que mesure le CAC 40 ?', options: ['Le taux d’intérêt', 'L’évolution de 40 grandes entreprises cotées à Paris', 'Le prix de l’or', 'L’inflation'], answer: 1, explanation: 'C’est l’indice phare de la bourse de Paris.' },
      { q: 'Ce qui fait monter le prix d’une action, c’est surtout…', options: ['La taille de son logo', 'Les anticipations de bénéfices futurs', 'Le nombre de salariés', 'La météo'], answer: 1, explanation: 'Les investisseurs achètent des perspectives.' },
    ],
    tags: ['économie', 'finance', 'entreprises', 'marchés'],
  },
  {
    id: 'memoire',
    title: 'Comment fonctionne la mémoire humaine ?',
    kicker: 'Sciences',
    category: 'sciences',
    minutes: 4,
    intro: "Tu te souviens d’une chanson de ton enfance mais pas de ce que tu as mangé mardi dernier. La mémoire n’est pas un disque dur : c’est un processus vivant, qui reconstruit plus qu’il n’enregistre.",
    sections: [
      {
        heading: 'Encoder, consolider, rappeler',
        body: "Mémoriser se fait en trois temps. L’encodage transforme une expérience en trace dans le cerveau ; il est d’autant plus fort qu’on est attentif et ému. La consolidation stabilise cette trace, notamment pendant le sommeil. Le rappel, enfin, la réactive.\n\nL’hippocampe, une structure enfouie au cœur du cerveau, joue un rôle clé dans la formation des nouveaux souvenirs. On l’a compris grâce au patient Henry Molaison, qui, après une opération en 1953, ne pouvait plus former de souvenirs durables.",
      },
      {
        heading: 'Une mémoire de travail minuscule',
        body: "La mémoire de travail, celle qui retient un numéro de téléphone le temps de le composer, est très limitée. Le psychologue George Miller parlait en 1956 de « 7 ± 2 » éléments ; les chercheurs estiment aujourd’hui sa capacité plutôt autour de 4 éléments.\n\nC’est pourquoi on découpe naturellement les informations en blocs : 06 12 34 56 78 se retient mieux que 0612345678.",
      },
      {
        heading: 'Oublier… et se souvenir mieux',
        body: "Dès 1885, Hermann Ebbinghaus mesure sa « courbe de l’oubli » : sans révision, on perd une grande partie d’une information nouvelle en quelques jours. Mais chaque rappel réussi renforce la trace.\n\nD’où deux techniques redoutables : la pratique du rappel (se tester plutôt que relire) et la répétition espacée (réviser à intervalles de plus en plus longs). C’est exactement ce qu’utilise ton vocabulaire DAILY.",
      },
    ],
    examples: [
      'Se souvenir précisément de l’endroit où l’on était lors d’un événement marquant : l’émotion renforce l’encodage.',
      'Relire un cours donne une illusion de maîtrise ; se poser des questions est bien plus efficace.',
      'Une nuit blanche avant un examen nuit à la consolidation des souvenirs.',
    ],
    figures: [
      { value: '1885', label: 'Ebbinghaus publie ses travaux sur la courbe de l’oubli' },
      { value: '≈ 4', label: 'éléments : capacité estimée de la mémoire de travail' },
      { value: '1953', label: 'opération du patient H.M., qui révèle le rôle de l’hippocampe' },
    ],
    conclusion: "La mémoire se construit par l’attention, se consolide par le sommeil et se renforce par le rappel. Apprendre efficacement, c’est travailler avec ces mécanismes plutôt que contre eux.",
    takeaways: [
      'Mémoriser = encoder, consolider, rappeler.',
      'La mémoire de travail ne retient que quelques éléments à la fois.',
      'Se tester et espacer les révisions bat la relecture.',
    ],
    essential: 'Chaque fois que tu te rappelles quelque chose, tu le réapprends un peu mieux.',
    questions: [
      { q: 'Quelle structure cérébrale est essentielle à la formation de nouveaux souvenirs ?', options: ['Le cervelet', 'L’hippocampe', 'Le bulbe rachidien', 'La rétine'], answer: 1, explanation: 'Le cas du patient H.M. l’a démontré.' },
      { q: 'Quelle méthode est la plus efficace pour retenir ?', options: ['Relire plusieurs fois d’affilée', 'Se tester à intervalles espacés', 'Surligner', 'Écouter de la musique'], answer: 1, explanation: 'La pratique du rappel combinée à la répétition espacée est l’une des méthodes les mieux validées.' },
      { q: 'Quand se fait une grande partie de la consolidation ?', options: ['Pendant le sommeil', 'Pendant les repas', 'Pendant le sport', 'Jamais'], answer: 0, explanation: 'Le sommeil joue un rôle majeur dans la stabilisation des souvenirs.' },
    ],
    tags: ['cerveau', 'mémoire', 'apprentissage', 'sciences'],
  },
  {
    id: 'monnaies',
    title: 'Pourquoi les pays utilisent-ils différentes monnaies ?',
    kicker: 'Économie',
    category: 'economie',
    minutes: 4,
    intro: "Le monde compte environ 180 monnaies officielles. Ne serait-il pas plus simple d’en avoir une seule ? La réponse tient en un mot : la souveraineté.",
    sections: [
      {
        heading: 'Une monnaie, un levier de pouvoir',
        body: "Battre monnaie est l’un des plus anciens attributs du pouvoir. Avoir sa propre monnaie permet à un pays, via sa banque centrale, de fixer ses taux d’intérêt et d’agir sur la quantité de monnaie en circulation pour soutenir l’économie ou freiner l’inflation.\n\nC’est aussi un symbole : billets et pièces portent l’histoire, les héros et les paysages d’une nation.",
      },
      {
        heading: 'Le taux de change, un amortisseur',
        body: "Quand un pays traverse une crise, sa monnaie peut se déprécier. Ses produits deviennent alors moins chers à l’étranger, ce qui soutient les exportations et aide l’économie à se redresser. Le taux de change agit comme un amortisseur.\n\nL’économiste canadien Robert Mundell (prix Nobel 1999) a théorisé les « zones monétaires optimales » : partager une monnaie n’a de sens qu’entre économies qui se ressemblent, échangent beaucoup et dont les travailleurs peuvent circuler.",
      },
      {
        heading: 'L’euro, l’expérience grandeur nature',
        body: "Lancé en 1999 (et en billets en 2002), l’euro est partagé aujourd’hui par plus de vingt pays. Il facilite le commerce et supprime les frais de change, mais prive chaque pays de son amortisseur : lors de la crise de la dette, la Grèce n’a pas pu dévaluer sa monnaie pour regagner en compétitivité.\n\nÀ l’échelle mondiale, le dollar reste la monnaie dominante : il représente près de 60 % des réserves de change des banques centrales.",
      },
    ],
    examples: [
      'Le franc CFA, utilisé par 14 pays africains, illustre une monnaie partagée héritée de l’histoire coloniale.',
      'L’Équateur et le Salvador utilisent directement le dollar américain.',
      'La Suisse a gardé son franc et sa politique monétaire indépendante.',
    ],
    figures: [
      { value: '≈ 180', label: 'monnaies officielles dans le monde (liste ISO 4217)' },
      { value: '1999', label: 'naissance de l’euro (billets et pièces en 2002)' },
      { value: '≈ 60 %', label: 'des réserves de change mondiales sont détenues en dollars (FMI)' },
    ],
    conclusion: "Une monnaie, c’est à la fois un outil économique et un instrument de souveraineté. Partager une monnaie apporte de la simplicité mais impose de renoncer à des leviers essentiels en cas de crise.",
    takeaways: [
      'La monnaie permet à un pays de piloter ses taux d’intérêt.',
      'Le taux de change peut amortir les crises.',
      'Une monnaie commune suppose des économies proches.',
    ],
    essential: 'Une monnaie unique supprime les frais de change… mais aussi un amortisseur de crise.',
    questions: [
      { q: 'Quel avantage perd un pays en adoptant une monnaie commune ?', options: ['Le commerce', 'La possibilité de dévaluer sa monnaie', 'Ses frontières', 'Son armée'], answer: 1, explanation: 'Il ne peut plus ajuster son taux de change seul.' },
      { q: 'Qui a théorisé les zones monétaires optimales ?', options: ['John Maynard Keynes', 'Robert Mundell', 'Adam Smith', 'Karl Marx'], answer: 1, explanation: 'Robert Mundell, prix Nobel d’économie 1999.' },
      { q: 'Quelle monnaie domine les réserves mondiales ?', options: ['L’euro', 'Le yen', 'Le dollar', 'Le yuan'], answer: 2, explanation: 'Le dollar représente près de 60 % des réserves de change.' },
    ],
    tags: ['économie', 'monnaie', 'géopolitique', 'europe'],
  },
  {
    id: 'design-minimaliste',
    title: 'Qui a inventé le design minimaliste ?',
    kicker: 'Design',
    category: 'design',
    minutes: 4,
    intro: "Un iPhone, une chaise scandinave, une page blanche avec un seul bouton. Le minimalisme est partout. Pourtant, il n’a pas d’inventeur unique : c’est une idée qui a mûri pendant un siècle.",
    sections: [
      {
        heading: 'Contre l’ornement',
        body: "Au début du XXᵉ siècle, l’architecte viennois Adolf Loos publie « Ornement et crime » : l’ornement, juge-t-il, est un gaspillage d’argent et de travail. En 1919, Walter Gropius fonde le Bauhaus en Allemagne, une école qui veut réconcilier art, artisanat et industrie : formes simples, fonction d’abord, production en série.\n\nL’architecte Ludwig Mies van der Rohe, dernier directeur du Bauhaus, rend célèbre la formule « less is more » (moins, c’est plus).",
      },
      {
        heading: 'Des influences venues du Japon',
        body: "Le minimalisme occidental doit aussi beaucoup à l’esthétique japonaise : le « ma », l’importance du vide entre les choses, ou le « wabi-sabi », la beauté de la simplicité et de l’imperfection. Les architectes modernistes admirent la villa impériale de Katsura à Kyoto pour sa sobriété.\n\nDans les années 1960, à New York, des artistes comme Donald Judd donnent au mot « minimalisme » son sens artistique : des formes géométriques pures, sans narration.",
      },
      {
        heading: 'Dieter Rams, le maître des objets',
        body: "Chez Braun, le designer allemand Dieter Rams conçoit radios, rasoirs et calculatrices d’une sobriété radicale. Il formule dix principes du bon design, dont le dernier dit : « Le bon design, c’est aussi peu de design que possible ». Sa devise : « Weniger, aber besser » – moins, mais mieux.\n\nSon influence est revendiquée par Jony Ive, l’ancien designer en chef d’Apple : on retrouve l’esprit Braun dans de nombreux produits de la marque.",
      },
    ],
    examples: [
      'La chaise « Barcelona » de Mies van der Rohe (1929) est toujours éditée.',
      'L’interface de recherche de Google mise depuis ses débuts sur une page presque vide.',
      'Les magasins Muji ont fait du minimalisme une philosophie de consommation.',
    ],
    figures: [
      { value: '1919', label: 'fondation du Bauhaus à Weimar' },
      { value: '14 ans', label: 'durée de vie du Bauhaus, fermé en 1933 sous la pression nazie' },
      { value: '10', label: 'principes du bon design selon Dieter Rams' },
    ],
    conclusion: "Le minimalisme est né de la rencontre entre une idée morale (refuser le superflu), une contrainte industrielle (produire en série) et une sensibilité venue d’ailleurs (le vide japonais).",
    takeaways: [
      'Le Bauhaus (1919) place la fonction au cœur de la forme.',
      '« Less is more » est associé à Mies van der Rohe.',
      'Dieter Rams a formalisé dix principes du bon design.',
    ],
    essential: 'Le minimalisme n’est pas l’absence de design, c’est l’art de ne garder que l’essentiel.',
    questions: [
      { q: 'Quelle école fondée en 1919 a profondément influencé le design moderne ?', options: ['Les Beaux-Arts', 'Le Bauhaus', 'L’Art nouveau', 'La Sorbonne'], answer: 1, explanation: 'Fondé par Walter Gropius à Weimar.' },
      { q: 'À qui associe-t-on « less is more » ?', options: ['Dieter Rams', 'Steve Jobs', 'Mies van der Rohe', 'Le Corbusier'], answer: 2, explanation: 'L’architecte allemand l’a rendue célèbre.' },
      { q: 'Quelle est la devise de Dieter Rams ?', options: ['« Moins, mais mieux »', '« La forme suit l’émotion »', '« Plus, c’est mieux »', '« L’ornement est roi »'], answer: 0, explanation: '« Weniger, aber besser ».' },
    ],
    tags: ['design', 'architecture', 'histoire', 'art'],
  },
  {
    id: 'marques-iconiques',
    title: 'Pourquoi certaines marques deviennent-elles iconiques ?',
    kicker: 'Business',
    category: 'economie',
    minutes: 4,
    intro: "Une bouteille reconnaissable même brisée, un logo payé 35 dollars devenu l’un des plus célèbres au monde… Qu’ont en commun Coca-Cola, Nike ou Apple ?",
    sections: [
      {
        heading: 'Être reconnaissable en une fraction de seconde',
        body: "En 1915, Coca-Cola commande une bouteille si distinctive qu’on puisse la reconnaître au toucher dans le noir, ou brisée au sol. Ce principe est central : une marque forte possède des « actifs distinctifs » – formes, couleurs, sons, logos – que le cerveau identifie instantanément.\n\nLe chercheur Byron Sharp parle de « disponibilité mentale » : une marque gagne quand elle vient spontanément à l’esprit au moment de l’achat.",
      },
      {
        heading: 'Raconter une histoire plus grande que le produit',
        body: "Nike ne vend pas des chaussures, mais l’idée que chacun peut se dépasser (« Just Do It », 1988). Apple, avec la campagne « Think Different » en 1997, s’associe à des figures comme Einstein ou Gandhi pour incarner la créativité.\n\nLes marques iconiques vendent une identité : en les achetant, on dit quelque chose de soi.",
      },
      {
        heading: 'La cohérence, sur des décennies',
        body: "L’iconicité se construit dans la durée. Le logo de Nike, le « swoosh », a été dessiné en 1971 par l’étudiante Carolyn Davidson pour 35 dollars, et il n’a quasiment pas changé depuis.\n\nUne expérience célèbre de 2004 a montré qu’à l’aveugle, les préférences entre Coca-Cola et Pepsi étaient partagées, mais que savoir qu’on buvait du Coca-Cola modifiait à la fois la préférence déclarée et l’activité cérébrale. La marque change littéralement la perception.",
      },
    ],
    examples: [
      'Le rouge Ferrari ou le bleu Tiffany sont des couleurs devenues propriétés de marques.',
      'Le son de démarrage d’un Mac ou le « ta-dum » de Netflix sont des actifs sonores.',
      'Patagonia a fait de l’engagement écologique le cœur de son identité.',
    ],
    figures: [
      { value: '1915', label: 'création de la bouteille « contour » de Coca-Cola' },
      { value: '35 $', label: 'prix payé initialement pour le logo Nike en 1971' },
      { value: '2004', label: 'expérience d’imagerie cérébrale Coca-Cola contre Pepsi' },
    ],
    conclusion: "Une marque devient iconique quand elle est à la fois immédiatement reconnaissable, porteuse d’un sens qui dépasse le produit et cohérente sur des décennies.",
    takeaways: [
      'Les actifs distinctifs rendent une marque reconnaissable instantanément.',
      'Les grandes marques vendent une identité, pas seulement un produit.',
      'La cohérence dans le temps est indispensable.',
    ],
    essential: 'On n’achète pas seulement un produit : on achète ce que la marque dit de nous.',
    questions: [
      { q: 'Qu’est-ce qu’un « actif distinctif » ?', options: ['Un brevet', 'Un élément (forme, couleur, son) qui rend une marque reconnaissable', 'Un magasin', 'Une action en bourse'], answer: 1, explanation: 'Selon Byron Sharp, ces éléments construisent la disponibilité mentale.' },
      { q: 'Combien a coûté le logo Nike à l’origine ?', options: ['35 dollars', '35 000 dollars', '1 million de dollars', 'Rien'], answer: 0, explanation: 'Carolyn Davidson l’a dessiné en 1971 pour 35 dollars.' },
      { q: 'Qu’a montré l’expérience Coca-Cola / Pepsi de 2004 ?', options: ['Que Pepsi est plus sucré', 'Que connaître la marque modifie la perception', 'Que le goût est identique', 'Que le Coca est meilleur à l’aveugle'], answer: 1, explanation: 'La connaissance de la marque changeait préférence et activité cérébrale.' },
    ],
    tags: ['marketing', 'entreprises', 'psychologie', 'design'],
  },
  {
    id: 'villes-futur',
    title: 'Comment les villes seront-elles construites dans 50 ans ?',
    kicker: 'Futur',
    category: 'architecture',
    minutes: 5,
    intro: "D’ici 2050, près de 7 humains sur 10 vivront en ville. Comment loger des milliards de citadins sans aggraver le réchauffement climatique ? Les architectes ont déjà quelques pistes concrètes.",
    sections: [
      {
        heading: 'Construire moins… et transformer plus',
        body: "Le bâtiment pèse lourd : construire et faire fonctionner les bâtiments représente près de 40 % des émissions de CO₂ liées à l’énergie dans le monde, selon le Programme des Nations unies pour l’environnement. Le béton et l’acier en sont les grands responsables.\n\nPremière piste : rénover et transformer l’existant plutôt que démolir. Des bureaux vides deviennent des logements, des parkings des jardins. Le bâtiment le plus écologique est souvent celui qui existe déjà.",
      },
      {
        heading: 'Le retour du bois… en gratte-ciel',
        body: "Grâce au bois lamellé-croisé, des panneaux massifs collés en couches croisées, on construit désormais des tours en bois. Le Mjøstårnet, en Norvège, atteint 85 mètres ; l’Ascent, à Milwaukee, dépasse 86 mètres.\n\nLe bois stocke du carbone au lieu d’en émettre autant que le béton, à condition que les forêts soient gérées durablement. D’autres matériaux émergent : bétons bas carbone, terre crue, impression 3D de structures.",
      },
      {
        heading: 'Des villes qui respirent et absorbent',
        body: "L’urbaniste Carlos Moreno a popularisé la « ville du quart d’heure » : pouvoir accéder à pied ou à vélo, en 15 minutes, à l’essentiel – travail, commerces, soins, loisirs. Paris, Milan ou Melbourne s’en inspirent.\n\nEn Chine, le paysagiste Kongjian Yu a théorisé les « villes-éponges » : parcs inondables, sols perméables et zones humides absorbent les pluies extrêmes au lieu de les évacuer dans des tuyaux. Face aux canicules, la végétalisation devient une infrastructure à part entière.",
      },
    ],
    examples: [
      'À Paris, d’anciens immeubles de bureaux sont convertis en logements.',
      'Des cours d’école sont « dé-bitumées » pour réduire la chaleur en été.',
      'Copenhague a aménagé des places publiques capables de stocker l’eau des orages.',
    ],
    figures: [
      { value: '68 %', label: 'de la population mondiale vivra en ville en 2050 (projection ONU)' },
      { value: '≈ 40 %', label: 'des émissions de CO₂ liées à l’énergie viennent des bâtiments et de leur construction' },
      { value: '85 m', label: 'hauteur du Mjøstårnet, l’une des plus hautes tours en bois du monde' },
    ],
    conclusion: "La ville de demain sera sans doute moins spectaculaire que dans les films de science-fiction : plus végétale, plus dense en services de proximité, construite en partie avec des matériaux biosourcés et surtout à partir de l’existant.",
    takeaways: [
      'Les bâtiments pèsent près de 40 % des émissions liées à l’énergie.',
      'Rénover l’existant est souvent plus écologique que construire.',
      'Bois, villes-éponges et ville du quart d’heure dessinent la ville future.',
    ],
    essential: 'Le bâtiment le plus durable est souvent celui qu’on n’a pas besoin de construire.',
    questions: [
      { q: 'Quelle part de la population mondiale vivra en ville en 2050 selon l’ONU ?', options: ['30 %', '50 %', '68 %', '95 %'], answer: 2, explanation: 'Projection de la Division de la population des Nations unies.' },
      { q: 'Qu’est-ce qu’une « ville-éponge » ?', options: ['Une ville sous-marine', 'Une ville qui absorbe les eaux de pluie grâce à des sols perméables et des espaces verts', 'Une ville sans voitures', 'Une ville construite en mousse'], answer: 1, explanation: 'Concept théorisé par Kongjian Yu.' },
      { q: 'Qui a popularisé la « ville du quart d’heure » ?', options: ['Le Corbusier', 'Carlos Moreno', 'Elon Musk', 'Haussmann'], answer: 1, explanation: 'Urbaniste et professeur à l’université Paris 1.' },
    ],
    tags: ['urbanisme', 'environnement', 'architecture', 'futur'],
  },
  {
    id: 'stoicisme',
    title: 'Pourquoi une philosophie antique séduit-elle encore la Silicon Valley ?',
    kicker: 'Philosophie',
    category: 'philosophie',
    minutes: 4,
    intro: "Un empereur romain, un ancien esclave et un conseiller de Néron. Leurs écrits ont près de 2 000 ans et se vendent aujourd’hui à des millions d’exemplaires. Que nous dit encore le stoïcisme ?",
    sections: [
      {
        heading: 'Une école née sous un portique',
        body: "Le stoïcisme naît à Athènes vers 300 avant notre ère. Son fondateur, Zénon de Kition, enseigne sous la « Stoa poikilè », un portique peint : d’où le nom de l’école.\n\nSes figures les plus lues aujourd’hui sont romaines : Sénèque, conseiller de l’empereur Néron ; Épictète, un ancien esclave devenu professeur ; et Marc Aurèle, empereur qui notait ses réflexions dans un carnet personnel publié sous le titre « Pensées pour moi-même ».",
      },
      {
        heading: 'Distinguer ce qui dépend de nous',
        body: "Le cœur de la pensée stoïcienne tient dans une distinction d’Épictète : certaines choses dépendent de nous (nos jugements, nos actions), d’autres non (la météo, l’opinion d’autrui, la maladie). L’inquiétude naît quand on confond les deux.\n\nLes stoïciens ne prônent pas l’indifférence froide : ils invitent à agir avec énergie sur ce qui est à notre portée et à accepter le reste avec sérénité.",
      },
      {
        heading: 'De Rome à la psychologie moderne',
        body: "Cette idée a nourri la psychologie du XXᵉ siècle. Les fondateurs des thérapies cognitives, Albert Ellis et Aaron Beck, ont reconnu leur dette envers une phrase d’Épictète : « Ce qui trouble les hommes, ce ne sont pas les choses, mais les jugements qu’ils portent sur les choses. »\n\nDans un monde d’incertitude et de surinformation, des entrepreneurs, des sportifs et des soldats s’approprient ces exercices : examen du soir, visualisation des difficultés, recentrage sur l’action.",
      },
    ],
    examples: [
      'Face à un train en retard, le stoïcien se concentre sur ce qu’il peut faire (prévenir, travailler) plutôt que sur sa colère.',
      'L’« examen du soir » de Sénèque : se demander chaque soir ce qu’on a bien fait et ce qu’on peut améliorer.',
      'La « prémeditatio malorum » : imaginer les obstacles possibles pour s’y préparer.',
    ],
    figures: [
      { value: '≈ 300 av. J.-C.', label: 'Zénon de Kition fonde l’école stoïcienne à Athènes' },
      { value: '12', label: 'livres composent les « Pensées pour moi-même » de Marc Aurèle' },
      { value: '3', label: 'grands stoïciens romains : Sénèque, Épictète, Marc Aurèle' },
    ],
    conclusion: "Le stoïcisme séduit parce qu’il est pratique : moins une théorie abstraite qu’un entraînement quotidien à la lucidité et au calme face à ce qu’on ne contrôle pas.",
    takeaways: [
      'Le stoïcisme distingue ce qui dépend de nous et ce qui n’en dépend pas.',
      'Il ne prône pas l’indifférence mais l’action lucide.',
      'Il a inspiré les thérapies cognitives modernes.',
    ],
    essential: 'Ce ne sont pas les événements qui nous troublent, mais le jugement que nous portons sur eux.',
    questions: [
      { q: 'D’où vient le mot « stoïcisme » ?', options: ['D’un philosophe nommé Stoïkos', 'D’un portique d’Athènes, la Stoa', 'D’un mot latin signifiant « courage »', 'D’une île grecque'], answer: 1, explanation: 'Zénon enseignait sous la Stoa poikilè.' },
      { q: 'Lequel de ces stoïciens était un ancien esclave ?', options: ['Marc Aurèle', 'Sénèque', 'Épictète', 'Zénon'], answer: 2, explanation: 'Épictète, né esclave, devint un enseignant célèbre.' },
      { q: 'Quelles thérapies modernes s’inspirent du stoïcisme ?', options: ['La psychanalyse', 'Les thérapies cognitives', 'L’homéopathie', 'L’hypnose'], answer: 1, explanation: 'Albert Ellis et Aaron Beck ont cité Épictète.' },
    ],
    tags: ['philosophie', 'psychologie', 'histoire', 'émotions'],
  },
  {
    id: 'vaccins-arnm',
    title: 'Comment fonctionne un vaccin à ARN messager ?',
    kicker: 'Santé',
    category: 'sante',
    minutes: 4,
    intro: "En moins d’un an, la science a mis au point des vaccins contre une maladie inconnue quelques mois plus tôt. Ce n’était pas un miracle, mais l’aboutissement de trente ans de recherche obstinée.",
    sections: [
      {
        heading: 'Envoyer une recette, pas un virus',
        body: "Un vaccin classique introduit dans le corps un virus affaibli ou inactivé, ou un morceau de celui-ci, pour entraîner le système immunitaire. Un vaccin à ARN messager (ARNm) fait autrement : il apporte une « recette » qui permet à nos propres cellules de fabriquer temporairement une protéine du virus – pour le Covid-19, la protéine Spike.\n\nLe système immunitaire apprend alors à reconnaître cette protéine. L’ARNm, fragile, est dégradé par l’organisme en quelques jours ; il n’entre pas dans le noyau de la cellule où se trouve notre ADN.",
      },
      {
        heading: 'Trente ans de patience',
        body: "La biochimiste hongroise Katalin Karikó travaille sur l’ARNm dès les années 1990, souvent sans financement. Un problème bloque : l’ARNm injecté déclenche une forte inflammation. En 2005, avec l’immunologiste Drew Weissman, elle découvre qu’en modifiant légèrement certaines « lettres » de l’ARN, on évite cette réaction.\n\nDernière pièce du puzzle : des nanoparticules de lipides, minuscules bulles de graisse, qui protègent l’ARNm et l’aident à entrer dans les cellules. En 2023, Karikó et Weissman reçoivent le prix Nobel de médecine.",
      },
      {
        heading: 'Une plateforme pour l’avenir',
        body: "L’atout de l’ARNm est sa rapidité : une fois le code génétique d’un virus connu, on peut concevoir un vaccin candidat en quelques jours. Les essais cliniques, eux, restent indispensables et prennent plus de temps.\n\nLa recherche explore désormais des vaccins ARNm contre la grippe, des vaccins thérapeutiques contre certains cancers, conçus sur mesure à partir des mutations de la tumeur d’un patient.",
      },
    ],
    examples: [
      'Les premiers vaccins ARNm contre le Covid-19 ont été autorisés en décembre 2020, au Royaume-Uni puis aux États-Unis et en Europe.',
      'La séquence du nouveau coronavirus a été publiée en janvier 2020, ce qui a permis de concevoir les vaccins en quelques jours.',
      'Des essais testent des vaccins ARNm personnalisés contre le mélanome.',
    ],
    figures: [
      { value: '2005', label: 'découverte clé de Karikó et Weissman sur l’ARN modifié' },
      { value: '< 1 an', label: 'entre la publication de la séquence du virus et les premières autorisations' },
      { value: '2023', label: 'prix Nobel de physiologie ou médecine pour Karikó et Weissman' },
    ],
    conclusion: "Les vaccins à ARNm reposent sur une idée élégante : donner aux cellules une recette temporaire plutôt qu’un morceau de virus. Leur succès rapide est le fruit de décennies de recherche fondamentale.",
    takeaways: [
      'L’ARNm apporte une recette temporaire pour fabriquer une protéine du virus.',
      'Il est dégradé en quelques jours et n’entre pas dans le noyau.',
      'Cette technologie ouvre des pistes contre la grippe ou certains cancers.',
    ],
    essential: 'Le vaccin ARNm n’apporte pas le virus : il apporte la recette d’un de ses morceaux.',
    questions: [
      { q: 'Que fait un vaccin à ARNm ?', options: ['Il injecte un virus affaibli', 'Il donne aux cellules la recette d’une protéine du virus', 'Il modifie notre ADN', 'Il tue directement le virus'], answer: 1, explanation: 'Les cellules fabriquent temporairement la protéine, que le système immunitaire apprend à reconnaître.' },
      { q: 'À quoi servent les nanoparticules lipidiques ?', options: ['À colorer le vaccin', 'À protéger l’ARNm et l’aider à entrer dans les cellules', 'À conserver le vaccin au froid', 'À remplacer l’ARN'], answer: 1, explanation: 'Ce sont de minuscules bulles de graisse protectrices.' },
      { q: 'Qui a reçu le prix Nobel 2023 pour ces travaux ?', options: ['Pasteur et Koch', 'Karikó et Weissman', 'Watson et Crick', 'Doudna et Charpentier'], answer: 1, explanation: 'Katalin Karikó et Drew Weissman.' },
    ],
    tags: ['santé', 'biologie', 'innovation', 'sciences'],
  },
];
