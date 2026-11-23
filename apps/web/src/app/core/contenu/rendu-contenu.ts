import { renderToString } from 'katex';

/** Caractère « à usage privé » d'Unicode : n'apparaît jamais dans un texte saisi. */
const MARQUE = '';
const FORMULE_RESERVEE = new RegExp(`${MARQUE}(\\d+)${MARQUE}`, 'g');

/** Code d'une image seul sur sa ligne : « [[image 12]] ». */
const CODE_IMAGE = /^\[\[image (\d+)\]\]$/;

/** Schéma ou image d'une leçon, tel que donné par l'API. */
export interface ImageContenu {
  id: number;
  /** Texte lu par les lecteurs d'écran à la place de l'image. */
  description: string;
  legende: string | null;
  largeur: number;
  hauteur: number;
}

/**
 * Transforme le texte d'une leçon en HTML.
 *
 * Format volontairement simple, facile à saisir dans l'administration :
 *   ## Titre          ### Sous-titre
 *   - élément de liste           1. liste numérotée
 *   > encadré (ex. « À retenir »)
 *   **gras**   *italique*
 *   $formule$ dans le texte, $$formule$$ centrée (KaTeX)
 *   [[image 12]]   schéma ou image de la leçon, seul sur sa ligne
 * Une ligne vide sépare deux paragraphes.
 *
 * Images : seules celles de la leçon (paramètre « images ») sont affichées ; un code
 * inconnu est ignoré. Une image non placée dans le texte s'affiche à la fin.
 * Sans paramètre « images » (exercices, sujets), le code reste du texte.
 *
 * Sécurité : tout le texte saisi est échappé AVANT la mise en forme ; seul le HTML
 * produit par KaTeX (sans commandes « trust ») est inséré tel quel.
 */
export function rendreContenu(source: string, images?: readonly ImageContenu[]): string {
  const formules: string[] = [];
  const reserver = (html: string): string => `${MARQUE}${formules.push(html) - 1}${MARQUE}`;

  // 1. Les formules sont mises de côté pour ne pas être touchées par la mise en forme.
  let texte = source
    .replace(/\r\n?/g, '\n')
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, f: string) => reserver(formule(f, true)))
    .replace(/\$([^$\n]+?)\$/g, (_, f: string) => reserver(formule(f, false)));

  // 2. Échappement de tout le reste.
  texte = echapper(texte);

  // 3. Mise en forme bloc par bloc.
  const placees = new Set<number>();
  const blocs = texte
    .split(/\n\s*\n/)
    .map((bloc) => bloc.trim())
    .filter((bloc) => bloc !== '')
    .map((bloc) => {
      const code = images ? CODE_IMAGE.exec(bloc) : null;
      if (!images || !code) {
        return rendreBloc(bloc);
      }
      const image = images.find((i) => i.id === Number(code[1]));
      if (!image) {
        return '';
      }
      placees.add(image.id);
      return figure(image);
    });
  const restantes = (images ?? []).filter((i) => !placees.has(i.id)).map(figure);
  const html = [...blocs, ...restantes].filter((b) => b !== '').join('\n');

  // 4. Retour des formules.
  return html.replace(FORMULE_RESERVEE, (_, i: string) => formules[Number(i)]);
}

function rendreBloc(bloc: string): string {
  const lignes = bloc.split('\n').map((l) => l.trim());

  if (lignes.length === 1 && lignes[0].startsWith('### ')) {
    return `<h3>${enLigne(lignes[0].slice(4))}</h3>`;
  }
  if (lignes.length === 1 && lignes[0].startsWith('## ')) {
    return `<h2>${enLigne(lignes[0].slice(3))}</h2>`;
  }
  if (lignes.every((l) => l.startsWith('- '))) {
    return `<ul>${lignes.map((l) => `<li>${enLigne(l.slice(2))}</li>`).join('')}</ul>`;
  }
  if (lignes.every((l) => /^\d+\. /.test(l))) {
    return `<ol>${lignes.map((l) => `<li>${enLigne(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
  }
  // « > » a été échappé en « &gt; » à l'étape 2.
  if (lignes.every((l) => l.startsWith('&gt;'))) {
    const contenu = lignes.map((l) => l.replace(/^&gt;\s?/, '')).join('<br>');
    return `<aside class="encadre">${enLigne(contenu)}</aside>`;
  }
  return `<p>${enLigne(lignes.join('<br>'))}</p>`;
}

/** Nombre entier positif (protège les attributs HTML d'une valeur inattendue). */
function entier(n: number): number {
  return Math.max(0, Math.trunc(Number(n)) || 0);
}

/** Image chargée seulement à l'approche de l'écran ; largeur et hauteur évitent les sauts de page. */
function figure(image: ImageContenu): string {
  const legende = image.legende ? `<figcaption>${echapper(image.legende)}</figcaption>` : '';
  return (
    `<figure class="figure-lecon"><img src="/api/images/${entier(image.id)}" ` +
    `alt="${echapper(image.description)}" width="${entier(image.largeur)}" ` +
    `height="${entier(image.hauteur)}" loading="lazy" decoding="async">${legende}</figure>`
  );
}

function enLigne(texte: string): string {
  return texte
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

function formule(code: string, centree: boolean): string {
  return renderToString(code.trim(), {
    displayMode: centree,
    throwOnError: false,
    trust: false,
    output: 'htmlAndMathml',
  });
}

function echapper(texte: string): string {
  return texte
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
