# Editorial

Componente Twig composto con le utility del framework. La pagina Components contiene un esempio interattivo. `editorial.scss` regola i margini esterni del rich text.

```twig
{% include 'editorial/editorial.twig' with {
  component: {
    layout: 'image-text',
    title: 'Titolo del contenuto',
    text: '<p>Un <strong>progetto</strong> con una <a href="index.html#images">fotografia</a>.</p>',
    ratio: 'ratio-16-9',
    image: { src: '/images/yosemite.jpg', alt: 'Yosemite Valley from Tunnel View' }
  }
} only %}
```

- `image-text`: immagine prima del testo.
- `text-image`: testo prima dell'immagine.
- Da 768px: immagine su sei colonne e testo su quattro, allineati al centro verticalmente in una griglia da dodici.
- Su mobile: una colonna, nello stesso ordine del markup.
- `text` richiede HTML già sanitizzato. In WordPress il campo Carbon Fields conserva la chiave `text` e usa `pixelcut_normalize_rich_text()`.
- Le immagini sono ritagliate a 16:9 e caricate con lazy loading: questo componente è pensato per sezioni sotto la prima schermata.

L'esempio parte da `docs/templates`. Nel tema Timber l'include è `editorial/editorial.twig`: la build copia il componente in `theme/components` e `theme/views/page.twig` passa i dati nell'oggetto `component`. Modifica soltanto il sorgente in `src/components`.

Utility utilizzate:

- Griglia: `grid grid-cols-1 grid-cols-md-12 align-center`, con `col-span` e `col-start` per posizionare immagine e testo.
- Spazi: `gap-0 my-3xl`, `mb-md` sul titolo e `m-0` sul testo.
- Tipografia: `text-2xl weight-700` sul titolo, `text-sm` sul testo.
- Immagini: `media ratio-16-9 overflow-hidden` e `object-cover`.
- Il campo Carbon Fields `ratio` accetta `ratio-1-1`, `ratio-4-3`, `ratio-3-2`, `ratio-16-9`, `ratio-21-9`, `ratio-4-5`, `ratio-3-4` e `ratio-9-16`.
- Contenuto: `min-w-0`.

L'ordine viene gestito dal markup Twig.
