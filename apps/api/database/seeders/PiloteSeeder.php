<?php

namespace Database\Seeders;

use App\Models\Chapitre;
use App\Models\Exercice;
use App\Models\Lecon;
use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Programme;
use App\Models\Question;
use App\Models\Serie;
use Illuminate\Database\Seeder;

/**
 * Étape 8 : trois parcours pilotes, un par cycle, avec des contenus de DÉMONSTRATION.
 *
 * - Moyen : 3e · Mathématiques.
 * - Secondaire : Terminale · série S2 · Mathématiques.
 * - Supérieur : Licence 1 · S1 · Algèbre linéaire (contenu général, tous établissements).
 *
 * Ces contenus sont des exemples rédigés pour tester la plateforme. Ils sont marqués
 * « demonstration », sans source : ils ne sont présentés comme conformes à aucun
 * programme officiel. Ils doivent être relus par un enseignant avant d'être validés.
 *
 * Peut être relancé sans créer de doublons.
 */
class PiloteSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(StructureSeeder::class);

        $serieS2 = Serie::firstOrCreate(['code' => 'S2'], ['libelle' => 'Série S2']);

        $this->parcours($this->programme('Mathématiques', '3e'), self::college());
        $this->parcours($this->programme('Mathématiques', 'terminale', ['serie_id' => $serieS2->id]), self::lycee());
        $this->parcours($this->programme('Algèbre linéaire', 'l1', ['semestre' => 1, 'credits' => 6]), self::superieur());
    }

    /** @param  array<string, mixed>  $autres */
    private function programme(string $matiere, string $niveau, array $autres = []): Programme
    {
        return Programme::firstOrCreate([
            'matiere_id' => Matiere::firstOrCreate(['libelle' => $matiere])->id,
            'niveau_id' => Niveau::where('code', $niveau)->value('id'),
            'serie_id' => $autres['serie_id'] ?? null,
            'filiere_id' => null,
            'semestre' => $autres['semestre'] ?? null,
        ], ['credits' => $autres['credits'] ?? null]);
    }

    /** @param  list<array<string, mixed>>  $chapitres */
    private function parcours(Programme $programme, array $chapitres): void
    {
        foreach ($chapitres as $i => $donnees) {
            $chapitre = Chapitre::updateOrCreate(
                ['programme_id' => $programme->id, 'titre' => $donnees['titre']],
                ['ordre' => $i + 1, 'resume' => $donnees['resume']],
            );

            foreach ($donnees['lecons'] as $j => $lecon) {
                Lecon::updateOrCreate(
                    ['chapitre_id' => $chapitre->id, 'titre' => $lecon['titre']],
                    [
                        'ordre' => $j + 1,
                        'contenu' => $lecon['contenu'],
                        'statut' => 'demonstration',
                        'source' => null,
                        'premium' => $lecon['premium'] ?? false,
                        'publie' => true,
                    ],
                );
            }

            foreach ($donnees['exercices'] as $j => $quiz) {
                $exercice = Exercice::updateOrCreate(
                    ['chapitre_id' => $chapitre->id, 'titre' => $quiz['titre']],
                    [
                        'ordre' => $j + 1,
                        'statut' => 'demonstration',
                        'source' => null,
                        'premium' => $quiz['premium'] ?? false,
                        'publie' => true,
                    ],
                );

                foreach ($quiz['questions'] as $k => [$enonce, $choix, $bonne, $explication]) {
                    Question::updateOrCreate(
                        ['exercice_id' => $exercice->id, 'ordre' => $k + 1],
                        ['enonce' => $enonce, 'choix' => $choix, 'bonne_reponse' => $bonne, 'explication' => $explication],
                    );
                }
            }
        }
    }

    /** @return list<array<string, mixed>> */
    private static function college(): array
    {
        return [
            [
                'titre' => 'Équations du premier degré à une inconnue',
                'resume' => 'Résoudre une équation et mettre un problème en équation.',
                'lecons' => [
                    [
                        'titre' => 'Qu\'est-ce qu\'une équation ?',
                        'contenu' => <<<'TXT'
## Définition

Une **équation** est une égalité qui contient un nombre inconnu, souvent noté $x$.

**Résoudre** une équation, c'est trouver toutes les valeurs de $x$ qui rendent l'égalité vraie. Ces valeurs sont les **solutions**.

## Exemple

Le nombre $4$ est-il solution de $3x - 5 = 7$ ?

On remplace $x$ par $4$ : $3 \times 4 - 5 = 12 - 5 = 7$. L'égalité est vraie, donc $4$ est solution.

> **À retenir :** pour vérifier une solution, on remplace l'inconnue par la valeur proposée et on calcule chaque membre.
TXT,
                    ],
                    [
                        'titre' => 'Résoudre une équation du type ax + b = 0',
                        'contenu' => <<<'TXT'
## Deux règles

1. On peut **ajouter ou soustraire** le même nombre aux deux membres.
2. On peut **multiplier ou diviser** les deux membres par le même nombre **non nul**.

## Méthode

Résolvons $2x + 6 = 0$.

- On soustrait $6$ : $2x = -6$.
- On divise par $2$ : $x = -3$.

La solution est $-3$.

## Cas général

Si $a \neq 0$, l'équation $ax + b = 0$ a une seule solution :

$$x = -\frac{b}{a}$$

> **Attention :** si $a = 0$, il n'y a soit aucune solution (par exemple $0x = 5$), soit une infinité (par exemple $0x = 0$).
TXT,
                    ],
                    [
                        'titre' => 'Mettre un problème en équation',
                        'premium' => true,
                        'contenu' => <<<'TXT'
## Les quatre étapes

1. **Choisir l'inconnue** : écrire clairement ce que représente $x$.
2. **Traduire l'énoncé** par une équation.
3. **Résoudre** l'équation.
4. **Vérifier et conclure** par une phrase.

## Exemple

« Le double d'un nombre, augmenté de $7$, vaut $19$. Quel est ce nombre ? »

- Soit $x$ le nombre cherché.
- L'énoncé se traduit par $2x + 7 = 19$.
- $2x = 12$, donc $x = 6$.
- Vérification : $2 \times 6 + 7 = 19$. Le nombre cherché est $6$.
TXT,
                    ],
                ],
                'exercices' => [
                    [
                        'titre' => 'Quiz : résoudre une équation',
                        'questions' => [
                            ['Quelle est la solution de $2x + 6 = 0$ ?', ['$x = 3$', '$x = -3$', '$x = 6$', '$x = -6$'], 2, 'On soustrait 6 : $2x = -6$, puis on divise par 2 : $x = -3$.'],
                            ['Quelle est la solution de $5x - 4 = 11$ ?', ['$x = \frac{7}{5}$', '$x = 15$', '$x = 3$'], 3, 'On ajoute 4 : $5x = 15$, puis on divise par 5 : $x = 3$.'],
                            ['Quelle est la solution de $3(x - 2) = x + 4$ ?', ['$x = 5$', '$x = 1$', '$x = 3$'], 1, 'On développe : $3x - 6 = x + 4$, donc $2x = 10$ et $x = 5$.'],
                            ['Combien de solutions l\'équation $0x = 5$ a-t-elle ?', ['Une seule', 'Une infinité', 'Aucune'], 3, 'Pour tout $x$, $0x = 0$, qui n\'est jamais égal à 5 : il n\'y a aucune solution.'],
                        ],
                    ],
                    [
                        'titre' => 'Quiz : problèmes',
                        'premium' => true,
                        'questions' => [
                            ['Le double d\'un nombre, augmenté de 7, vaut 19. Quel est ce nombre ?', ['13', '6', '12'], 2, '$2x + 7 = 19$ donne $2x = 12$, donc $x = 6$.'],
                            ['Un rectangle a un périmètre de 30 cm et une longueur de 9 cm. Sa largeur mesure :', ['6 cm', '21 cm', '12 cm'], 1, '$2(9 + \ell) = 30$, donc $9 + \ell = 15$ et $\ell = 6$ cm.'],
                            ['Awa a 3 ans de plus que Moussa. À eux deux, ils ont 27 ans. Quel âge a Moussa ?', ['15 ans', '13 ans', '12 ans'], 3, 'Avec $x$ l\'âge de Moussa : $x + (x + 3) = 27$, donc $2x = 24$ et $x = 12$.'],
                        ],
                    ],
                ],
            ],
            [
                'titre' => 'Théorème de Thalès',
                'resume' => 'Calculer des longueurs dans une configuration de Thalès.',
                'lecons' => [
                    [
                        'titre' => 'Énoncé du théorème de Thalès',
                        'contenu' => <<<'TXT'
## La configuration

On considère un triangle $ABC$, un point $M$ sur la droite $(AB)$ et un point $N$ sur la droite $(AC)$.

## Le théorème

Si les droites $(MN)$ et $(BC)$ sont **parallèles**, alors :

$$\frac{AM}{AB} = \frac{AN}{AC} = \frac{MN}{BC}$$

## Exemple

$AM = 3$, $AB = 6$, $AN = 4$ et $(MN) \parallel (BC)$. On cherche $AC$.

$\frac{3}{6} = \frac{4}{AC}$, donc $AC = \frac{4 \times 6}{3} = 8$.

> **À retenir :** le théorème de Thalès ne s'applique que si les deux droites sont parallèles.
TXT,
                    ],
                ],
                'exercices' => [
                    [
                        'titre' => 'Quiz : théorème de Thalès',
                        'questions' => [
                            ['$(MN) \parallel (BC)$, $AM = 3$, $AB = 6$ et $AN = 4$. Que vaut $AC$ ?', ['2', '8', '4,5'], 2, '$\frac{3}{6} = \frac{4}{AC}$ donc $AC = \frac{4 \times 6}{3} = 8$.'],
                            ['$(MN) \parallel (BC)$, $AM = 2$, $AB = 5$ et $BC = 10$. Que vaut $MN$ ?', ['4', '25', '5'], 1, '$\frac{MN}{10} = \frac{2}{5}$ donc $MN = \frac{2 \times 10}{5} = 4$.'],
                            ['Le théorème de Thalès s\'applique lorsque :', ['le triangle est rectangle', '$AM = AN$', 'les droites $(MN)$ et $(BC)$ sont parallèles'], 3, 'C\'est le parallélisme de $(MN)$ et $(BC)$ qui permet d\'écrire l\'égalité des rapports.'],
                        ],
                    ],
                ],
            ],
        ];
    }

    /** @return list<array<string, mixed>> */
    private static function lycee(): array
    {
        return [
            [
                'titre' => 'Suites numériques',
                'resume' => 'Suites arithmétiques et géométriques.',
                'lecons' => [
                    [
                        'titre' => 'Suites arithmétiques',
                        'contenu' => <<<'TXT'
## Définition

Une suite $(u_n)$ est **arithmétique** s'il existe un réel $r$ (la **raison**) tel que, pour tout entier $n$ :

$$u_{n+1} = u_n + r$$

## Terme général

Pour tout entier $n$ : $u_n = u_0 + n r$.

Exemple : si $u_0 = 2$ et $r = 3$, alors $u_5 = 2 + 5 \times 3 = 17$.

## Somme de termes consécutifs

$$S = \text{nombre de termes} \times \frac{\text{premier terme} + \text{dernier terme}}{2}$$

Exemple : $1 + 2 + \dots + 100 = 100 \times \frac{1 + 100}{2} = 5050$.
TXT,
                    ],
                    [
                        'titre' => 'Suites géométriques',
                        'contenu' => <<<'TXT'
## Définition

Une suite $(u_n)$ est **géométrique** s'il existe un réel $q$ (la **raison**) tel que, pour tout entier $n$ :

$$u_{n+1} = q \, u_n$$

## Terme général

Pour tout entier $n$ : $u_n = u_0 \, q^n$.

Exemple : si $u_0 = 3$ et $q = 2$, alors $u_4 = 3 \times 2^4 = 48$.

## Limite de $q^n$

- Si $-1 < q < 1$, alors $q^n$ tend vers $0$.
- Si $q > 1$, alors $q^n$ tend vers $+\infty$.

## Somme

Si $q \neq 1$ : $1 + q + q^2 + \dots + q^n = \frac{1 - q^{n+1}}{1 - q}$.
TXT,
                    ],
                ],
                'exercices' => [
                    [
                        'titre' => 'Quiz : suites',
                        'questions' => [
                            ['$(u_n)$ est arithmétique, $u_0 = 2$ et $r = 3$. Que vaut $u_5$ ?', ['15', '17', '486'], 2, '$u_5 = u_0 + 5r = 2 + 15 = 17$.'],
                            ['$(u_n)$ est géométrique, $u_0 = 3$ et $q = 2$. Que vaut $u_4$ ?', ['48', '11', '24'], 1, '$u_4 = u_0 \, q^4 = 3 \times 16 = 48$.'],
                            ['Que vaut $1 + 2 + \dots + 100$ ?', ['5000', '10100', '5050'], 3, '$100 \times \frac{1 + 100}{2} = 5050$.'],
                            ['Si $0 < q < 1$, la suite $(q^n)$ :', ['tend vers $+\infty$', 'converge vers 0', 'est constante'], 2, 'Pour $-1 < q < 1$, $q^n$ tend vers 0.'],
                        ],
                    ],
                ],
            ],
            [
                'titre' => 'Fonction logarithme népérien',
                'resume' => 'Définition, propriétés algébriques et dérivée de $\ln$.',
                'lecons' => [
                    [
                        'titre' => 'Définition et propriétés',
                        'contenu' => <<<'TXT'
## Définition

La fonction **logarithme népérien**, notée $\ln$, est définie sur $]0 ; +\infty[$. C'est la fonction réciproque de la fonction exponentielle : pour $x > 0$, $y = \ln x$ équivaut à $x = e^y$.

## Valeurs à connaître

$\ln 1 = 0$ et $\ln e = 1$.

## Propriétés algébriques

Pour tous réels $a > 0$ et $b > 0$, et tout entier $n$ :

- $\ln(ab) = \ln a + \ln b$
- $\ln\left(\frac{a}{b}\right) = \ln a - \ln b$
- $\ln(a^n) = n \ln a$

## Dérivée

$\ln$ est dérivable sur $]0 ; +\infty[$ et $(\ln x)' = \frac{1}{x}$.
TXT,
                    ],
                ],
                'exercices' => [
                    [
                        'titre' => 'Quiz : logarithme népérien',
                        'questions' => [
                            ['Que vaut $\ln 1$ ?', ['1', '$e$', '0'], 3, '$e^0 = 1$, donc $\ln 1 = 0$.'],
                            ['Pour $a > 0$ et $b > 0$, $\ln(ab)$ est égal à :', ['$\ln a + \ln b$', '$\ln a \times \ln b$', '$\ln a - \ln b$'], 1, 'Le logarithme transforme un produit en somme.'],
                            ['Sur $]0 ; +\infty[$, la dérivée de $\ln x$ est :', ['$\ln x$', '$\frac{1}{x}$', '$e^x$'], 2, '$(\ln x)\' = \frac{1}{x}$.'],
                        ],
                    ],
                ],
            ],
        ];
    }

    /** @return list<array<string, mixed>> */
    private static function superieur(): array
    {
        return [
            [
                'titre' => 'Systèmes d\'équations linéaires',
                'resume' => 'Résoudre un système par la méthode du pivot de Gauss.',
                'lecons' => [
                    [
                        'titre' => 'La méthode du pivot de Gauss',
                        'contenu' => <<<'TXT'
## Opérations autorisées

Sur les lignes $L_i$ d'un système, on peut sans changer ses solutions :

- **échanger** deux lignes ;
- **multiplier** une ligne par un réel **non nul** ;
- **ajouter** à une ligne un multiple d'une autre ligne : $L_i \leftarrow L_i + \lambda L_j$.

## Exemple

$$\begin{cases} x + y = 5 \\ x - y = 1 \end{cases}$$

On fait $L_2 \leftarrow L_2 - L_1$ : $-2y = -4$, donc $y = 2$. Puis $x = 5 - y = 3$.

La solution est le couple $(3 ; 2)$.

> **À retenir :** un système linéaire a soit aucune solution, soit une seule, soit une infinité.
TXT,
                    ],
                ],
                'exercices' => [
                    [
                        'titre' => 'Quiz : systèmes linéaires',
                        'questions' => [
                            ['Quelle est la solution du système $x + y = 5$ et $x - y = 1$ ?', ['$(2 ; 3)$', '$(3 ; 2)$', '$(5 ; 1)$'], 2, '$L_2 - L_1$ donne $-2y = -4$, donc $y = 2$ et $x = 3$.'],
                            ['Dans la méthode du pivot de Gauss, on peut :', ['multiplier une ligne par 0', 'ajouter à une ligne un multiple d\'une autre ligne', 'remplacer une inconnue par un coefficient'], 2, 'Multiplier par 0 ferait perdre une équation : c\'est interdit.'],
                            ['Un système linéaire peut avoir :', ['exactement 2 solutions', 'toujours une seule solution', 'aucune, une seule ou une infinité de solutions'], 3, 'Ce sont les trois seuls cas possibles pour un système linéaire.'],
                        ],
                    ],
                ],
            ],
            [
                'titre' => 'Matrices',
                'resume' => 'Somme et produit de matrices.',
                'lecons' => [
                    [
                        'titre' => 'Opérations sur les matrices',
                        'contenu' => <<<'TXT'
## Somme

On additionne deux matrices **de même taille** coefficient par coefficient.

## Produit

Le produit $AB$ existe si le nombre de colonnes de $A$ est égal au nombre de lignes de $B$. Si $A$ est de taille $n \times p$ et $B$ de taille $p \times q$, alors $AB$ est de taille $n \times q$, et :

$$(AB)_{ij} = \sum_{k=1}^{p} a_{ik} \, b_{kj}$$

## Exemple

$$A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}, \quad B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \quad AB = \begin{pmatrix} 2 & 1 \\ 4 & 3 \end{pmatrix}, \quad BA = \begin{pmatrix} 3 & 4 \\ 1 & 2 \end{pmatrix}$$

> **Attention :** en général, $AB \neq BA$. Le produit de matrices n'est pas commutatif.
TXT,
                    ],
                ],
                'exercices' => [
                    [
                        'titre' => 'Quiz : matrices',
                        'questions' => [
                            // Dans une chaîne PHP entre apostrophes, « \\\\ » donne le « \\ » de LaTeX (changement de ligne).
                            ['Avec $A = \begin{pmatrix} 1 & 2 \\\\ 3 & 4 \end{pmatrix}$ et $B = \begin{pmatrix} 0 & 1 \\\\ 1 & 0 \end{pmatrix}$, que vaut $A + B$ ?', ['$\begin{pmatrix} 1 & 3 \\\\ 4 & 4 \end{pmatrix}$', '$\begin{pmatrix} 0 & 2 \\\\ 3 & 0 \end{pmatrix}$', '$\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \end{pmatrix}$'], 1, 'On additionne coefficient par coefficient.'],
                            ['Avec les mêmes matrices, que vaut $AB$ ?', ['$\begin{pmatrix} 3 & 4 \\\\ 1 & 2 \end{pmatrix}$', '$\begin{pmatrix} 2 & 1 \\\\ 4 & 3 \end{pmatrix}$', '$\begin{pmatrix} 0 & 2 \\\\ 3 & 0 \end{pmatrix}$'], 2, 'Par exemple $(AB)_{11} = 1 \times 0 + 2 \times 1 = 2$. Attention : $\begin{pmatrix} 3 & 4 \\\\ 1 & 2 \end{pmatrix}$ est $BA$.'],
                            ['Le produit d\'une matrice $2 \times 3$ par une matrice $3 \times 4$ est de taille :', ['$3 \times 3$', '$2 \times 3$', '$2 \times 4$'], 3, '$(n \times p)(p \times q)$ donne $n \times q$, ici $2 \times 4$.'],
                        ],
                    ],
                ],
            ],
        ];
    }
}
