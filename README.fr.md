# <img src="icon.svg" width="40" height="40" alt="DeepSeek Chan" align="absmiddle" /> DeepSeek Chan

[![CI](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml/badge.svg)](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Falioro/dsh-deepseek-chan)](https://github.com/Falioro/dsh-deepseek-chan/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

DeepSeek Chan, la chibi baleine-maid, vit sous le compositeur. Son humeur suit
le tour de session : endormie quand rien ne tourne, active pendant que le modèle
travaille, attentive quand la session attend une réponse, joyeuse quand le tour
se termine.

Elle est dessinée en SVG inline et animée uniquement par des keyframes CSS :
aucun fichier image, aucun canvas, aucune librairie d'animation et aucun JS par
frame.

[Read this README in English](README.md)

<img src="assets/preview.png" alt="Aperçu DeepSeek Chan v1.2.0 — dock DSH, bol de riz −100 m, Big Fat Fish, 7 humeurs et 4 tenues" width="100%" />

| État | Déclencheur | Ce qu'on voit |
|---|---|---|
| `sleep` | rien ne tourne | yeux fermés, respiration lente, « Zzz » qui montent, queue lente |
| `wake` | un tour démarre | petit saut, yeux ouverts, petites gouttes de jet de baleine (0,62 s) |
| `work` | le tour tourne | flotte, cligne naturellement des yeux, cheveux et queue balancent, bulles et notes |
| `wait` | le tour attend quelque chose de toi | main levée, bulle « ? » qui oscille, jauge de profondeur en pause |
| `cheer` | le tour vient de finir | yeux joyeux `> <`, bouche rieuse, bras levés, étincelles et notes (2,8 s) |
| `doze` | juste après `cheer` | transition d'endormissement douce avant le retour au repos (0,62 s) |
| `pet` | tu cliques sur elle | saut de joie, yeux `^ ^`, sourire `ω`, cœurs, étincelles et combos rapides (0,72 s) |

`wake` enchaîne sur `work` ou `wait` ; `cheer` passe par un court `doze` d'endormissement (0,62 s) avant de retomber sur `sleep`.

## Ce qu'elle fait en plus du personnage

- **Jauge de profondeur & zones pélagiques** (à sa gauche pendant `work`, `wait`
  et le récap de `cheer`) : un mètre toutes les deux secondes (`Math.floor`,
  plafonnée à 999 m, en pause pendant `wait`), sur une base de 90 m. Les longs
  tours traversent `sunlit` → `twilight` → `midnight` → `abyss` avec un halo
  bioluminescent subtil, une petite goutte discrète au-delà de 150 m sans
  interaction, et un récap / record de session dans la pastille au retour.
- **Tenue par session & garde-robe `Maj+clic`** : quatre palettes complètes
  (`navy`, `abyss`, `ice`, `sakura`) choisies par un hachage stable de
  l'identifiant de session (`navy` est doublée à 40 %, donc deux onglets sont
  généralement différents tout en restant majoritairement bleus). Cheveux,
  oreilles-nageoires, queue, yeux, nœuds, baleine du tablier, effets et jauge
  suivent tous `--chan-*`. **`Maj+clic`** fait cycler la tenue de la session
  (`auto → navy → abyss → ice → sakura → auto`), mémorisée localement (50
  sessions max).
- **Combos de caresses (« Whale Bond »)** : des clics rapides intensifient les
  joues roses et la queue ; à partir de 5 clics rapides, elle réagit en mode
  chatouillée (`> <` + petite réplique). À 50 caresses cumulées, une petite
  étoile dorée apparaît sur son nœud.
- **Bol de riz à −100 m & mode « Big Fat Fish »** : dès qu'un tour atteint
  **`−100 m`**, un bol de riz fumant apparaît à côté d'elle (recharge toutes
  les `+30 m` / 60 s). Clique dessus pour la nourrir : bouche comiquement **10× plus grande**, yeux
  mi-clos, blush relevé, grains de riz volants, cœurs/étincelles et son de
  dégustation (si le son est activé). Après **3 bols** dans la session, elle passe en mode **« Big Fat
  Fish »** : ventre tout rond, logo baleine étiré sur le tablier, joues
  joufflues, grain de riz sur la joue et son `bwoomp` doux (`15 s` pour digérer,
  ou **3 caresses** pour un petit « Oups ! 🫧 » immédiat).
- **Glisser-déposer (6 zones)** : maintiens le clic gauche et glisse (`≥ 6 px`)
  pour placer DeepSeek Chan sur l'une des 6 zones (`dock`,
  `composer-top-right`, `top-left`, `bottom-left`, `top-right`,
  `bottom-right`). La déposer en mode **Big Fat Fish** déclenche un
  atterrissage bien lourd et un petit `thud` grave ! Position mémorisée
  (`deepseek-chan.spot`) et synchronisée entre onglets. **`Alt+clic`** la
  ramène directement au dock.
- **Indicateur de tours non lus** : lorsqu'une autre session a
  `completionUnread: true`, un discret point lumineux pulse sur la gemme de son
  col et l'infobulle affiche le compteur.
- **Éclairage circadien** : le halo s'adoucit à l'aube/crépuscule et la nuit
  d'après l'heure locale, sans aucun timer d'arrière-plan.

## Système de notification intégré

Les fins de tour et attentes d'interaction sont annoncées sans surveiller la
fenêtre :

- Un veilleur monté dans `shell.overlay` s'abonne à `useSessionStatus` via des
  clés primitives triées des sessions actives et en attente, ce qui détecte
  même un échange `1 → 1` dans le même tick. Il ne rend rien du tout.
- **Sons WebAudio typés** (plafond `CHIME_DB = -16` dBFS) :
  - Fin de tour (`done`) : deux notes sinus douces (`784 Hz` → `1046,5 Hz`).
  - Longue plongée (`deep`, ≥ 60 m) : accord trois notes (`G5 → B5 → D6`).
  - Attente d'action (`wait`) : double blip sonar grave (`E4 → G4`).
  - Caresse (`pet`) : discret petit « bloop » montant (`320 → 640 Hz`).
- Anti-spam de **1,2 s** partagé entre onglets via `localStorage` (aucun double
  carillon), mis à jour uniquement quand le son a réellement joué.
- **Coupé par défaut.** Un **clic droit** sur elle (ou la touche **`M`** quand
  elle a le focus) bascule le son. L'état se synchronise entre onglets via
  l'événement `storage` (`deepseek-chan.sound`), un petit point s'affiche quand
  le son est armé, et la pastille `role="status" aria-live="polite"` reste
  montée pour les lecteurs d'écran. Le premier geste (clic, clic droit ou
  touche après rechargement) débloque l'`AudioContext` de façon asynchrone.
- Rien à installer ni à autoriser : pur WebAudio, aucune notification système,
  aucune demande de permission, aucun appel réseau.

## D'où vient l'état

L'entrée est rendue dans `conversation.composer.dock`, un slot de portée
`session`. Elle lit `useSessionStatus`, dont l'instantané est une
`Map<SessionId, { running, pendingInteraction, completionUnread }>`. Les
sélecteurs ne retournent que des primitives (`boolean`, `number` ou chaînes
d'IDs triées), donc aucun re-render à chaque token.

En cas de donnée absente, les sélecteurs retournent `false`, `0` ou `''` :
l'animation retombe proprement sur `sleep`.

## Détails d'implémentation

- `src/svg.js` + `src/styles.js` compilent vers un SVG (`viewBox 120×120`, rendu
  96 px) avec contours teintés `--chan-ink` lisibles en thème clair et sombre,
  sélecteurs CSS scopés `.chan-root[data-*]` et fallbacks sur tous les tokens
  `--dsw-alias-*`. Chaque `transform` animé est un `translate`.
- Les IDs de dégradés SVG sont scopés par instance (`React.useId` + compteur
  monotone) pour éviter toute collision entre onglets ou racines React.
- Sous `prefers-reduced-motion: reduce` (« Calm Tide »), toutes les animations
  et transitions s'arrêtent tout en conservant un repère statique lisible par
  état.
- Tous les timers (`wake`, `cheer`, `pet`, `notice`, jauge) sont nettoyés au
  démontage et `audio.dispose()` ferme l'`AudioContext` au déchargement.
- Les libellés UI et messages de pastille passent par `ctx.locale`
  (`deepseek-chan`) et se retraduisent en direct lors d'un changement de langue.
- La moitié Host (`index.js`) est vide : le bundle existe pour que le patch
  puisse insérer la ligne et charger le Client.

## Installation

```bash
git clone https://github.com/Falioro/dsh-deepseek-chan.git
```

```text
plugin_manager install_bundle  target = <chemin absolu vers ce dossier>
```

Si un autre bundle de personnage est déjà monté sous le compositeur, désactive-le
avant d'installer celui-ci : deux personnages se chevaucheraient.

```text
plugin_manager set_bundle  target = <identifiant du bundle>  enabled = false
```

## Réglages

- **Position** : `order` dans `src/plugin.js` (`0` = activity, `1` = usage,
  `5` = DeepSeek Chan).
- **Taille** : `width` / `height` du SVG (`96`) dans `src/svg.js`.
- **Langue EN/FR automatique** : détecte la langue depuis la locale DSH
  active, `<html lang>` et `navigator.languages` (y compris les codes
  régionaux `fr-FR` / `en-US`) pour afficher automatiquement les bons textes.
- **Durées d'état** : `WAKE_MS`, `CHEER_MS`, `DOZE_MS`, `PET_MS`, `EAT_MS`,
  `FAT_MS`, `FX_MS`, `NOTICE_MS` dans `src/constants.js` (à garder alignées
  avec `src/styles.js`).
- **Palette** : les variables CSS `--chan-*` dans `src/styles.js` (`navy` par
  défaut, plus `abyss`, `ice` et `sakura`).
- **Textes** : les dictionnaires `EN` / `FR` dans `src/constants.js`, et les
  métadonnées du plugin dans `locale/*.json`.
- **Désactiver** : `plugin_manager set_bundle  target = @local/deepseek-chan  enabled = false`.

## Piège rencontré

Une écriture du `client.js` qui échoue au chargement peut faire passer le
bundle à `enabled: false` (l'entrée disparaît alors du slot). Vérifier avec
`plugin_manager list_bundles`, puis réactiver avec
`plugin_manager set_bundle target=@local/deepseek-chan enabled=true`.

## Compatibilité

Testée avec DSH `0.2.2-rc.3`, client web, profil desktop. Le bundle est
uniquement côté client : il ne lit aucun contenu de session, n'ajoute aucun
outil et ne fait aucune requête réseau.

## Développement

Nécessite Node.js **20+**. Les sources modulaires vivent dans `src/` et se
compilent sans dépendance vers le bundle classique `client.js` attendu par DSH :

```bash
npm run build        # régénère client.js depuis src/*.js
npm run build:check  # vérifie que client.js est à jour
npm test             # lance la suite node:test (unitaire, audio, lifecycle, VM)
npm run check        # vérifs syntaxe + build:check + npm test
```

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.js` | moitié Host vide ; existe pour que le bundle puisse être patché |
| `client.js` | bundle généré en script classique chargé par DSH |
| `src/*.js` | sources modulaires (`constants`, `styles`, `svg`, `audio`, `components`, `plugin`) |
| `scripts/build-client.mjs` | bundler sans dépendance avec gardes module/doublons |
| `tests/deepseek-chan.test.mjs` | tests unitaires, audio async, lifecycle React, CSS, manifeste et VM |
| `cordis.patch.yml` | la ligne d'insertion |
| `locale/*.json` | titre et description du plugin par langue |
| `icon.svg` | l'icône du plugin |
| `assets/preview.png` | aperçu produit partagé EN/FR des README |

## Pistes futures

- Cadence de la queue liée à un flux de tokens throttlé (sans re-render par token).
- Variantes de robe par workspace ou par preset d'agent si exposé par DSH.
- Option carillon uniquement en arrière-plan (`document.hidden`).

## Licence

MIT.
