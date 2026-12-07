# DAILY – Nourris ta curiosité

Application web d’apprentissage quotidien : 15 minutes par jour pour suivre l’actualité, apprendre un sujet de culture générale et progresser en anglais du niveau B2 vers le niveau C1.

- **Aucune clé d’API, aucune IA, aucun compte.** Tu ouvres l’application et tu commences.
- L’accueil montre directement ce que tu apprends aujourd’hui : l’innovation du jour, le sujet du jour, les 10 mots anglais, l’article en anglais, une anecdote, puis le quiz.
- Ta progression (étapes faites, vocabulaire, quiz) est enregistrée sur ton ordinateur, dans `data/db.json`.

## Démarrer

Prérequis : **Node.js 20.12 ou plus récent** (testé avec Node 24). Aucune dépendance à installer.

```powershell
cd "C:\Users\Alexis\OneDrive\Documents\Projets perso\Claude\daily"
npm start
```

Puis ouvre http://localhost:3000.

## Les actualités se mettent à jour toutes seules

Tant que le serveur tourne, il relit les flux RSS des rédactions **toutes les 20 minutes**, et aussi à chaque démarrage. Le bouton « Actualiser » de l’onglet Explorer force une mise à jour, au plus une par minute. Pas besoin de clé : ces flux sont publics et gratuits.

Si le serveur est éteint, rien n’est récupéré. Dès que tu le relances, il charge les articles publiés pendant les 7 derniers jours.

### Sources (toutes en français)

Le Monde, France 24, RFI, franceinfo, Le Figaro, Courrier international, Les Échos, Futura, Sciences et Avenir, Numerama, 01net, Frandroid, Journal du Geek, ActuIA, Siècle Digital, Maddyness, Reporterre, AD Magazine, Usbek & Rica.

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

## Autres contenus inclus

- 12 leçons de culture générale complètes, avec questions, 30 anecdotes « Le savais-tu ? » et 8 connexions entre sujets.
- Le quiz quotidien de 5 questions.

## Réglages facultatifs

Copie `.env.example` en `.env` pour changer le port, la fréquence de mise à jour ou le fuseau horaire. Par défaut, l’application n’est accessible que depuis cet ordinateur. Mets `HOST=0.0.0.0` pour l’ouvrir depuis ton téléphone sur le même Wi-Fi : n’importe qui sur ce réseau pourra alors y accéder, puisqu’il n’y a pas de compte.

## Architecture

```
daily/
├── server/            Serveur Node sans dépendance
│   ├── index.js       Routes de l'API, fichiers statiques, mise à jour automatique
│   ├── news.js        Lecture des flux RSS, tri, fraîcheur, catégories
│   ├── daily.js       Programme du jour, 10 mots, quiz, répétition espacée
│   ├── profile.js     Progression locale
│   └── db.js          Stockage JSON dans data/db.json
├── content/           Contenus éditoriaux (leçons, anecdotes, anglais, words.js = 150 mots)
└── public/            Interface (HTML, CSS, JavaScript natif)
```

Pour repartir de zéro, supprime `data/db.json`.
