# Cadeaux de Noël : 6 mini-sites surprises

Un seul dépôt GitHub, avec un dossier par personne :

| Dossier   | Pour       | Adresse finale                                    |
|-----------|------------|---------------------------------------------------|
| `maman/`  | Maman      | `https://PSEUDO.github.io/DEPOT/maman/`           |
| `diane/`  | Diane      | `https://PSEUDO.github.io/DEPOT/diane/`           |
| `alyssa/` | Alyssa     | `https://PSEUDO.github.io/DEPOT/alyssa/`          |
| `oncle/`  | Tonton     | `https://PSEUDO.github.io/DEPOT/oncle/`           |
| `papi/`   | Papi       | `https://PSEUDO.github.io/DEPOT/papi/`            |
| `mami/`   | Mami       | `https://PSEUDO.github.io/DEPOT/mami/`            |

La page racine n'affiche que « Rien à voir ici… ». Personne ne peut tomber sur la surprise d'un autre.
Le site Hellfest de Papa est à part, dans son propre zip et son propre dépôt.

## Modifier un texte

Chaque dossier contient un `config.js` : c'est le seul fichier à modifier.
On y change le prénom, la signature, les textes, les énigmes, la durée d'infusion, etc.

## Ajouter une vidéo (facultatif)

1. Crée un dossier `assets/video/` dans le dossier de la personne.
2. Mets-y la vidéo en MP4, de moins de 50 Mo.
3. Dans `config.js`, renseigne `video: { fichier: "assets/video/message.mp4" }`.

L'étape vidéo s'ajoute toute seule au parcours. Sans vidéo, elle est simplement sautée.

## Mettre en ligne (GitHub Pages)

1. Crée un dépôt **public**, avec un nom peu devinable (ex. `noel-surprises-x7k2`).
2. Envoie **tout le contenu** de ce dossier à la racine du dépôt, y compris le fichier caché `.nojekyll`.
3. Va dans **Settings → Pages**, puis choisis **Deploy from a branch**, `main`, `/ (root)`.
4. Attends 1 à 2 minutes, puis ouvre chaque adresse sur un téléphone.

⚠ Une fois les QR codes imprimés, ne renomme plus ni le dépôt ni ton pseudo GitHub.

## Générer les QR codes (un par personne)

```
pip install segno pillow opencv-python-headless pyzbar
python3 outils/generer-qr.py https://PSEUDO.github.io/DEPOT/maman/  qr/maman
python3 outils/generer-qr.py https://PSEUDO.github.io/DEPOT/diane/  qr/diane
python3 outils/generer-qr.py https://PSEUDO.github.io/DEPOT/alyssa/ qr/alyssa
python3 outils/generer-qr.py https://PSEUDO.github.io/DEPOT/oncle/  qr/oncle
python3 outils/generer-qr.py https://PSEUDO.github.io/DEPOT/papi/   qr/papi
python3 outils/generer-qr.py https://PSEUDO.github.io/DEPOT/mami/   qr/mami
```

Chaque commande produit un SVG vectoriel (pour l'impression) et un PNG haute définition.
Avant de produire quoi que ce soit, elle **relit le QR** à plusieurs tailles et s'arrête en erreur si le contenu ne correspond pas exactement à l'adresse.

## Avant d'offrir

- [ ] Chaque adresse s'ouvre en 4G, sur iPhone et Android.
- [ ] Chaque QR imprimé se scanne avec deux téléphones différents.
- [ ] Le son fonctionne (sur iPhone, le mode silencieux le coupe).
