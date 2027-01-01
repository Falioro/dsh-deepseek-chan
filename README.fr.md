# DeepSeek Chan

[![CI](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml/badge.svg)](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

DeepSeek Chan, la chibi baleine-maid, vit sous le compositeur. Le personnage est
un SVG, sa feuille CSS est pilotée par `data-phase`, et l'état du tour lui vient
du slot. Deux choses qu'un simple personnage ne fait pas : un état d'attente
quand la session attend une réponse de ta part, et une réaction au clic.

[Read this README in English](README.md)

<img width="490" height="366" alt="dsh-chan-demo" src="https://github.com/user-attachments/assets/87ba08b4-23b0-466e-8c8c-c9d070ca572c" />


| État | Déclencheur | Ce qu'on voit |
|---|---|---|
| `sleep` | rien ne tourne | yeux fermés, respiration lente, « Zzz » qui montent, queue lente |
| `wake` | un tour démarre | petit saut, les yeux s'ouvrent (0,62 s) |
| `work` | le tour tourne | elle flotte, cheveux et queue balancent, bulles et notes qui montent |
| `wait` | le tour attend quelque chose de toi | main levée, bulle « ? » qui oscille |
| `cheer` | le tour vient de finir | yeux joyeux `> <`, bouche rieuse, bras levés, étincelles et notes (2,9 s) |
| `pet` | tu cliques sur elle | saut de joie, yeux `^ ^`, sourire `ω`, cœurs flottants et étincelles (0,72 s) |

`wake` enchaîne sur `work` ou `wait` ; `cheer` retombe sur `sleep`.

## Ce qu'elle fait en plus du personnage

- **Jauge de profondeur** (à sa gauche, pendant `work` et `wait`) : un mètre
  toutes les deux secondes, plafonnée à 999 m, avec une barre qui se remplit
  sur la base de 90 m. Elle donne une idée du temps que le tour prend.
- **Tenue par session** : quatre palettes complètes (`navy`, `abyss`, `ice`,
  `sakura`) choisies par un hachage stable de l'identifiant de session. Deux
  onglets ouverts ne se ressemblent pas. Cheveux, oreilles-nageoires, queue,
  yeux, nœuds, baleine du tablier, effets et jauge suivent tous les variables
  CSS `--chan-*`. `navy` est volontairement doublée dans `OUTFITS` pour rester
  majoritaire : la baleine doit rester bleue la plupart du temps.
- **Clic** : saut de joie, yeux `^ ^`, sourire `ω`, cœurs flottants et
  étincelles (aucune fenêtre, aucun réseau).

## Système de notification intégré

La fin d'un tour est annoncée, sans avoir à surveiller la fenêtre :

- Un veilleur monté dans `shell.overlay` s'abonne au même instantané
  `useSessionStatus` et suit le **nombre de sessions occupées**, pas une session
  en particulier. Quand ce nombre baisse, un tour vient de finir — n'importe
  lequel, y compris celui d'une session en arrière-plan dont la pastille verte
  s'allume dans la barre latérale. Le composant ne rend rien du tout.
- Le signal est deux notes de sinus douces (sol 5 à 784 Hz, puis do 6 à
  1046,5 Hz, à 100 ms d'écart, attaque de 20 ms, décroissance de 320 ms) à
  niveau fixe. Tout le réglage tient dans une constante, `CHIME_DB` (−16 dBFS).
- Un seul carillon toutes les 1,2 s au maximum : deux tours qui se terminent
  ensemble ne sonnent pas deux fois.
- **Coupé par défaut.** Pour l'activer, ou pour la couper à nouveau, il suffit
  d'un clic droit sur elle : un seul geste bascule le son, et c'est le seul
  réglage. Le choix est retenu dans `localStorage` sous `deepseek-chan.sound`,
  et une petite pastille confirme le changement. Le premier clic sert aussi à
  débloquer l'`AudioContext` du navigateur, que les navigateurs gardent suspendu
  jusqu'à un geste utilisateur.
- Rien à installer ni à autoriser : le son est synthétisé en WebAudio. Aucune
  notification système, aucune demande de permission, aucun appel réseau.



## D'où vient l'état

L'entrée est rendue dans `conversation.composer.dock`, un slot de portée
`session`. Le slot fournit la prop standard `useSessionStatus`, dont
l'instantané est une `Map<SessionId, { running, pendingInteraction,
completionUnread }>` (service `UiSession` de `@deepseek-ai/dsh-client-ui-session`).
Le composant ne sélectionne que deux booléens — `running` et
`pendingInteraction` — donc il ne se re-rend que lorsque l'un des deux change,
jamais à chaque token.

En cas de donnée absente (session non résolue, instantané vide), les sélecteurs
répondent `false` : l'animation retombe sur `sleep` au lieu de casser.

## Détails d'implémentation

- `src/svg.js` + `src/styles.js` compilent vers un SVG (viewBox 120×120, rendu
  96 px) avec contours teintés `--chan-ink` lisibles sur thème clair comme
  sombre, piloté par `data-phase`, `data-pet` et `data-outfit` sur le conteneur.
  Chaque `transform` animé est un `translate` : rien ne dépend de
  `transform-origin` dans la view box.
- Les IDs de dégradés SVG sont scopés par instance de `Chan` (`React.useId` avec
  compteur de secours) afin d'éviter toute collision de palette entre onglets ou
  panneaux.
- Toutes les expressions et poses de bras sont pré-dessinées ; la phase choisit
  le jeu visible (yeux : ouverts / fermés / `> <` cheer / `^ ^` happy ; sourcils :
  calme / attente ; bouches : sourire / sommeil / chant / `ω` pet ; bras : repos /
  main levée / bras levés en cheer).
- Trois `setTimeout` (fin de `wake`, fin de `cheer`, fin de `pet`) plus le timer
  de la pastille son (`NOTICE_MS`), nettoyés au démontage ; tout le reste est du
  CSS.
- `prefers-reduced-motion: reduce` fige toutes les boucles et garde la pose de
  l'état courant.
- Les libellés UI et messages de bascule du son passent par `ctx.locale`
  (`deepseek-chan`), donc ils suivent la langue active sans rechargement.
- La moitié Host (`index.js`) est vide : le bundle existe pour que le patch
  puisse insérer la ligne et que le Client soit chargé.

## Installation

```
plugin_manager install_bundle  target = <chemin absolu vers ce dossier>
```

Si un autre bundle de personnage est déjà monté sous le compositeur, désactive-le
avant d'installer celui-ci : deux personnages se chevaucheraient.

```
plugin_manager set_bundle  target = <identifiant du bundle>  enabled = false
```

## Réglages

- **Position** : `order` dans `src/plugin.js` (`0` = activity, `1` = usage,
  `5` = DeepSeek Chan).
- **Taille** : `width` / `height` du SVG (`96`) dans `src/svg.js`.
- **Durées d'état** : `WAKE_MS`, `CHEER_MS`, `PET_MS`, `NOTICE_MS` dans
  `src/constants.js` ; garder la durée de `cheer` cohérente avec la boucle CSS.
- **Palette** : les variables CSS `--chan-*` dans `src/styles.js` (`navy` par
  défaut, plus `abyss`, `ice` et `sakura`).
- **Textes** : les dictionnaires `EN` / `FR` dans `src/constants.js`, et les
  métadonnées du plugin dans `locale/*.json`.
- **Désactiver** : `plugin_manager set_bundle` sur `@local/deepseek-chan`.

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

Les modules sources vivent dans `src/` et sont compilés sans dépendance vers le
bundle classique `client.js` attendu par DSH :

```bash
npm run build        # régénère client.js depuis src/*.js
npm run build:check  # vérifie que client.js est à jour
npm test             # lance la suite node:test (unitaire + sandbox VM)
```

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.js` | moitié Host vide ; existe pour que le bundle puisse être patché |
| `client.js` | bundle généré en script classique chargé par DSH |
| `src/*.js` | sources modulaires (`constants`, `styles`, `svg`, `audio`, `components`, `plugin`) |
| `scripts/build-client.mjs` | bundler sans dépendance générant `client.js` |
| `tests/deepseek-chan.test.mjs` | tests unitaires, audio, CSS, manifeste et sandbox VM |
| `cordis.patch.yml` | la ligne d'insertion |
| `locale/*.json` | titre et description du plugin par langue |
| `icon.svg` | l'icône du plugin |

## Pistes non implémentées

- Cadence de la queue liée au flux de tokens plutôt qu'au booléen « ça tourne ».
- Variantes de robe par workspace ou par preset d'agent.

## Licence

MIT.
