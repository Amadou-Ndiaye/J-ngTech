# Photos du site

Photos provisoires choisies le 23/11/2026, en attendant les photos du porteur de projet.
Elles viennent d'[Unsplash](https://unsplash.com) et sont sous **licence Unsplash** :
utilisation gratuite, y compris commerciale, sans obligation de citer l'auteur
(on le cite quand même ici). Aucune photo « Unsplash+ » (licence différente).

| Fichier (`apps/web/public/images/`) | Où                            | Taille    | Photo d'origine                                        | Auteur            |
| ----------------------------------- | ----------------------------- | --------- | ------------------------------------------------------ | ----------------- |
| `banniere.webp`                     | Accueil, grande image         | 960 × 780 | [VC6MGt9ZoBA](https://unsplash.com/photos/VC6MGt9ZoBA) | Emmanuel Ikwuegbu |
| `college.webp`                      | Cartes et page « Collège »    | 800 × 440 | [feU8G7E5ODI](https://unsplash.com/photos/feU8G7E5ODI) | Annie Spratt      |
| `lycee.webp`                        | Cartes et page « Lycée »      | 800 × 440 | [zzcHmwBaG0w](https://unsplash.com/photos/zzcHmwBaG0w) | David Geneugelijk |
| `universite.webp`                   | Cartes et page « Université » | 800 × 440 | [RDBb3JUdOnc](https://unsplash.com/photos/RDBb3JUdOnc) | Vitaly Gariev     |

Lieux indiqués sur Unsplash : bannière à Port Harcourt (Nigeria), collège en Sierra Leone,
lycée à Accra (Ghana) ; aucun lieu pour la photo de l'université. Licence vérifiée sur chaque
page le 23/11/2026 (« Free to use under the Unsplash License »).

Les personnes photographiées ne sont **pas** des élèves de JàngTech : ne pas présenter ces
photos comme celles de vrais utilisateurs.

## Remplacer une photo

1. Garder **le même nom de fichier** et les mêmes proportions (bannière 960 × 780, cartes
   800 × 440). Une photo d'une autre forme est recadrée automatiquement au centre.
2. Compresser la photo (format WebP ou JPG, **moins de 80 Ko** si possible : pages légères pour
   les petits forfaits).
3. Pour une photo au format JPG, changer aussi l'extension dans le code
   (`features/cours/cours.ts`, `features/cours/parcours.ts`, `features/accueil/accueil-banniere.html`).
4. Si la photo de la bannière change, adapter sa description (texte `alt` de
   `accueil-banniere.html`), lue aux personnes qui ne voient pas l'image.
5. Avec de vraies personnes reconnaissables : obtenir leur accord écrit (et celui d'un parent
   pour un mineur), comme pour les témoignages.
