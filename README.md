# DAILY – Nourris ta curiosité

Application web d’apprentissage quotidien : 15 minutes par jour pour suivre l’actualité, apprendre un sujet de culture générale et progresser en anglais du niveau B2 vers le niveau C1.

En ligne : **https://alexis-maugain.github.io/DAILY/**

- **Aucune clé d’API, aucune IA, aucun compte.** Tu ouvres l’application et tu commences.
- L’accueil : bonjour, la date et la météo (Open-Meteo, sans clé) de ta position actuelle si tu l’autorises, sinon de Nantes, ou d’une ville au choix, une citation célèbre en anglais, 3 actualités récentes, le sujet du jour à apprendre, une technologie ou un projet à découvrir, et des projets de design et de créativité.
- Ta progression (étapes faites, vocabulaire, quiz) est enregistrée dans ton navigateur. Elle n’est pas partagée entre ton ordinateur et ton téléphone.

## Lancer en local

Prérequis : **Node.js 20.12 ou plus récent** (testé avec Node 24). Aucune dépendance à installer.

```powershell
cd "C:\Users\Alexis\OneDrive\Documents\Projets perso\Claude\daily"
npm start
```

Puis ouvre http://localhost:3000. La version locale relit les flux toutes les 20 minutes.

## Les actualités se mettent à jour toutes seules

En ligne, GitHub Actions relit les flux RSS des rédactions **toutes les heures** (et à chaque push), écrit `data/news.json` puis republie le site sur GitHub Pages. Pas besoin de clé : ces flux sont publics et gratuits. Le bouton « Actualiser » de l’onglet Explorer recharge le dernier `news.json` publié.

GitHub met en pause les tâches planifiées d’un dépôt public après 60 jours sans aucun commit. Si les actualités ne bougent plus, relance le workflow depuis l’onglet **Actions** du dépôt (« Publier DAILY » → *Run workflow*).

### Sources (toutes en français)

Le Monde, France 24, RFI, franceinfo, Le Figaro, Courrier international, Les Échos, Futura, Sciences et Avenir, Numerama, 01net, Frandroid, Journal du Geek, ActuIA, Siècle Digital, Maddyness, Reporterre, AD Magazine, Usbek & Rica, et pour le design : Journal du Design, Creapills, Graphéine, Étapes.

### Règles de fraîcheur

- Un article n’est retenu que s’il porte une **vraie date de publication** fournie par la rédaction.
- Tout ce qui a plus de **7 jours** est écarté. Le fil montre d’abord les **24 dernières heures**, puis 48 h ou la semaine si tu le choisis.
- Chaque article affiche sa source, sa date et son heure de publication, « il y a X h » et un lien vers l’article original.
- Les « bons plans » et promotions publiés par certains sites tech sont filtrés.
- Les « 5 actualités à ne pas manquer » sont choisies automatiquement : sujets couverts par plusieurs rédactions, fraîcheur et diversité des thèmes. L’innovation du jour est la découverte scientifique ou technique la plus nette des dernières 48 heures, puis elle reste la même toute la journée.

## Anglais : niveau B2 → C1

Il n’y a pas de choix de niveau : tous les contenus visent le passage du B2 au C1.

- **10 mots par jour** (150 mots et expressions B2/C1, soit 15 jours avant que la liste recommence), avec phonétique, écoute, exemple et traduction. Un petit test de 10 questions termine la séance, et les 10 mots sont alors ajoutés à tes révisions.
- 8 articles « Read in English » de niveau B2 et C1, avec traduction, glossaire cliquable et questions. Un article par jour, en rotation.
- 24 défis « Mini English Challenge » de niveau avancé : inversions, conditionnels, faux amis, expressions idiomatiques, erreurs typiques des francophones.
- Les flashcards reprennent ton vocabulaire avec la répétition espacée.

La prononciation utilise la synthèse vocale de ton navigateur.

## Citations

- 32 citations célèbres en anglais, avec traduction et source vérifiable : une par jour.

## Autres contenus inclus

- 12 leçons de culture générale complètes, avec questions, 30 anecdotes « Le savais-tu ? » et des liens entre sujets.
- Le quiz quotidien de 5 questions.

## Architecture

```
daily/
├── .github/workflows/deploy.yml   Actualités toutes les heures + publication GitHub Pages
├── scripts/
│   ├── fetch-news.js    Lecture des flux RSS, fraîcheur, catégories
│   ├── build-news.js    Écrit public/data/news.json
│   └── dev.js           Version locale (npm start)
└── public/              Le site publié
    ├── content/         Contenus (leçons, anecdotes, anglais, words.js = 150 mots)
    └── js/core/         Logique de l’app : programme, 10 mots, quiz, sélection des actualités, progression
```

Pour repartir de zéro, efface les données du site dans ton navigateur.
