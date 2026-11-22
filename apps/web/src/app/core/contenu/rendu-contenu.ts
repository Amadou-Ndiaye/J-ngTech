import { renderToString } from 'katex';

/** Caractère « à usage privé » d'Unicode : n'apparaît jamais dans un texte saisi. */
const MARQUE = '';
const FORMULE_RESERVEE = new RegExp(`${MARQUE}(\\d+)${MARQUE}`, 'g');

/**
 * Transforme le texte d'une leçon en HTML.
 *
 * Format volontairement simple, facile à saisir dans l'administration :
 *   ## Titre          ### Sous-titre
 *   - élément de liste           1. liste numérotée
 *   > encadré (ex. « À retenir »)
 *   **gras**   *italique*
 *   $formule$ dans le texte, $$formule$$ centrée (KaTeX)
 * Une ligne vide sépare deux paragraphes.
 *
 * Sécurité : tout le texte saisi est échappé AVANT la mise en forme ; seul le HTML
 * produit par KaTeX (sans commandes « trust ») est inséré tel quel.
 */
export function rendreContenu(source: string): string {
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
  const html = texte
    .split(/\n\s*\n/)
    .map((bloc) => bloc.trim())
    .filter((bloc) => bloc !== '')
    .map(rendreBloc)
    .join('\n');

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
