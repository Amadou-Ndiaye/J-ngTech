import { rendreContenu } from './rendu-contenu';

describe('rendreContenu', () => {
  it('met en forme titres, listes, gras et encadrés', () => {
    const html = rendreContenu(
      '## Définition\n\nUne **équation** est une *égalité*.\n\n- un\n- deux\n\n1. a\n2. b\n\n> À retenir',
    );

    expect(html).toContain('<h2>Définition</h2>');
    expect(html).toContain('<p>Une <strong>équation</strong> est une <em>égalité</em>.</p>');
    expect(html).toContain('<ul><li>un</li><li>deux</li></ul>');
    expect(html).toContain('<ol><li>a</li><li>b</li></ol>');
    expect(html).toContain('<aside class="encadre">À retenir</aside>');
  });

  it('affiche les formules avec KaTeX', () => {
    const html = rendreContenu('On a $x^2$ et\n\n$$\\frac{a}{b}$$');

    expect(html).toContain('class="katex"');
    expect(html).toContain('katex-display');
  });

  it('neutralise le HTML saisi (pas d’injection de script)', () => {
    const html = rendreContenu('<script>alert(1)</script> <img src=x onerror=alert(1)>');

    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;script&gt;');
  });

  it('ne laisse pas passer de HTML par une formule', () => {
    const html = rendreContenu('$\\href{javascript:alert(1)}{x}$');

    // KaTeX refuse \href sans « trust » : aucun lien n'est créé, la formule reste du texte.
    expect(html).not.toMatch(/<a\b/);
    expect(html).not.toContain('href=');
  });
});
