import { ImageContenu, rendreContenu } from './rendu-contenu';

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

  describe('images de la leçon', () => {
    const triangle: ImageContenu = {
      id: 12,
      description: 'Triangle ABC rectangle en A',
      legende: 'Figure 1',
      largeur: 400,
      hauteur: 300,
    };
    const cercle: ImageContenu = {
      id: 13,
      description: 'Cercle',
      legende: null,
      largeur: 200,
      hauteur: 200,
    };

    it('place l’image à l’endroit de son code, avec description, taille et chargement différé', () => {
      const html = rendreContenu('Avant\n\n[[image 12]]\n\nAprès', [triangle]);

      expect(html).toBe(
        '<p>Avant</p>\n' +
          '<figure class="figure-lecon"><img src="/api/images/12" alt="Triangle ABC rectangle en A" ' +
          'width="400" height="300" loading="lazy" decoding="async"><figcaption>Figure 1</figcaption></figure>\n' +
          '<p>Après</p>',
      );
    });

    it('affiche à la fin les images non placées, et ignore un code inconnu', () => {
      const html = rendreContenu('[[image 99]]\n\nTexte', [triangle, cercle]);

      expect(html).not.toContain('/api/images/99');
      expect(html).not.toContain('[[image');
      expect(html.indexOf('<p>Texte</p>')).toBeLessThan(html.indexOf('/api/images/12'));
      expect(html.indexOf('/api/images/12')).toBeLessThan(html.indexOf('/api/images/13'));
      // Sans légende : pas de figcaption vide.
      expect(html).toContain(
        'alt="Cercle" width="200" height="200" loading="lazy" decoding="async"></figure>',
      );
    });

    it('échappe la description et la légende', () => {
      const html = rendreContenu('[[image 12]]', [
        { ...triangle, description: '" onerror="alert(1)', legende: '<script>x</script>' },
      ]);

      expect(html).toContain('alt="&quot; onerror=&quot;alert(1)"');
      expect(html).not.toContain('<script>');
      expect(html).not.toContain('" onerror="');
    });

    it('sans images (exercices, sujets), le code reste du texte', () => {
      expect(rendreContenu('[[image 12]]')).toBe('<p>[[image 12]]</p>');
    });

    it('le code doit être seul sur sa ligne', () => {
      const html = rendreContenu('Voir [[image 12]] ci-dessous', [triangle]);

      expect(html).toContain('<p>Voir [[image 12]] ci-dessous</p>');
      // L'image n'a pas été placée : elle s'affiche à la fin.
      expect(html).toContain('/api/images/12');
    });
  });
});
