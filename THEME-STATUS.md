# Stato del tema UncalledFor.

Il tema usa PHP 8.2 o superiore, Timber 2 e Carbon Fields 3.6 o successivo della serie 3, installati tramite [Composer](theme/composer.json). Il [registro PHP](theme/inc/components.php) determina quali blocchi si possono aggiungere, ripetere e riordinare nel pannello **Componenti pagina**.

## Tipi registrati

| Tipo | Dati e comportamento |
| --- | --- |
| [editorial](theme/inc/components/editorial.php) | Titolo, rich text nella chiave esistente `text`, immagine con alt, ordine, proporzioni e larghezza. Il layout passa da una colonna a dodici a partire da `md` (768 px). |
| [text](theme/inc/components/text.php) | Titolo, sottotitolo, rich text, larghezza e allineamento. Applica `wpautop` se mancano i paragrafi. La sezione usa `text-component`. |
| [full-screen](theme/inc/components/full-screen.php) | Sezione a tutta larghezza con sfondo decorativo. Riusa i campi e il normalizzatore di Text, passando `embedded: true` al blocco interno. |
| [listing-post](theme/inc/components/listing-post.php) | Titolo e limite di 3, 6, 9 o 12 articoli, con 6 come valore predefinito. Una query seleziona gli articoli pubblicati senza password, dal più recente, con link, data, estratto e immagine. |

## Dall'editor alla pagina

1. [functions.php](theme/functions.php) carica l'autoloader, inizializza Timber e Carbon Fields e imposta le directory Twig `views` e `components`. Per il tipo `page` rimuove il supporto all'editor standard e ai campi personalizzati nativi.
2. Durante `carbon_fields_register_fields` il tema registra il campo Complex `pixelcut_components` per le pagine. Ogni definizione fornisce `fields` e può specificare `label`. In assenza di etichetta viene usato `ucfirst($type)`.
3. [front-page.php](theme/front-page.php) delega a [page.php](theme/page.php). In homepage viene letto `page_on_front`, altrove l'ID dell'oggetto richiesto. Per comporre la homepage configura una pagina statica in **Impostazioni → Lettura**.
4. Per ogni riga, `page.php` cerca `_type` nel registro, ignora i tipi sconosciuti o privi di normalizzatore invocabile e inserisce il risultato di `normalize($row)` in `data`. In assenza di righe la lista resta vuota.
5. [page.twig](theme/views/page.twig) genera una sezione per riga. Di default `section_class` coincide con il tipo, `template` vale `<tipo>/<tipo>.twig` e `full_bleed` è falso. Quando è vero viene omesso il contenitore esterno. L'include riceve soltanto `component: component.data`.

## Immagini e rich text

`pixelcut_normalize_image()` in `theme/functions.php` restituisce `src` e `alt` a partire dall'ID dell'allegato e dalla dimensione richiesta. Editorial e Listing post usano `large`, il logo usa `full`. Senza ID entrambi i valori sono stringhe vuote. Lo sfondo decorativo di Full screen mantiene il solo `src` in dimensione `full`.

Text, Full screen ed Editorial usano `pixelcut_normalize_rich_text()`, che applica `wp_kses_post` dopo l'eventuale formattazione con `wpautop`. Chi include direttamente i template deve fornire HTML già sanitizzato per i campi visualizzati con `raw`. Gli estratti di Listing post rimangono in testo semplice.

## Layout, risorse e limiti

- [base.twig](theme/views/base.twig) gestisce gli hook WordPress, Header e il contenuto principale. Il contesto Timber fornisce `primary_menu` dalla posizione `primary` e `brand_image` dall'opzione globale `pixelcut_brand_image` in **Impostazioni sito → Logo header**. In assenza del logo l'header mostra il nome del sito.
- `theme/index.php` e `theme/views/index.twig` sono il fallback per l'elenco dei contenuti. Il componente Footer appare nella documentazione standalone. Il layout WordPress richiama `wp_footer` senza includere quel componente.
- La documentazione classifica Images e Video come Primitives e Gallery come composizione funzionale in Components. WordPress è un'integrazione opzionale. Gallery e Video mantengono i rispettivi template e moduli frontend senza registrazione in Carbon Fields.
- [vite.theme.config.js](vite.theme.config.js) compila `src/js/main.js`, copia i Twig in `theme/components/` e gli asset statici in `theme/assets/static/`. Il tema cerca la voce `src/js/main.js` in `theme/assets/manifest.json` per caricare CSS e modulo JavaScript. Se manca il manifest o la voce, verifica la [build del tema](DEVELOPMENT.md).
- I [test Node](DEVELOPMENT.md#verifiche) coprono Video, Gallery, Header e Footer. La registrazione in amministrazione, il salvataggio dei dati e il rendering Timber richiedono una verifica in WordPress.
