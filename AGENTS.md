# UncalledFor. — regole per i nuovi componenti

Queste convenzioni valgono in tutto il repository. Prima di intervenire, leggi il componente più vicino per funzione, la sua demo e, se presente, la definizione PHP. Conserva le istruzioni locali compatibili e i contratti già usati dalle pagine salvate.

## Sorgenti e nomi

- Usa un identificatore inglese in kebab-case, come `listing-post`. Crea `src/components/<id>/<id>.twig` e, solo se necessario, `<id>.scss` accanto al template. Usa classi locali come `listing-post__title` seguendo il blocco effettivo. Text usa `text-component`.
- Mantieni gli asset condivisi in `src/assets/`, i media di esempio in `docs/public/` e gli upload nella Libreria media. Riserva `theme/views/` ai layout e ai template Timber.
- Non modificare a mano `docs/*.html`, `dist/`, `theme/assets/`, `theme/components/`, `theme/vendor/` o `node_modules/`. Mantieni l'architettura e le dipendenze esistenti salvo richiesta esplicita.

## SCSS e responsive

1. Cerca prima le utility in `src/scss/_layout.scss`, `_utilities.scss`, `_typography.scss` e `_media.scss`. Componile nel Twig per griglia, spazi, testo e media. Verifica che ogni classe sia effettivamente generata.
2. Usa i token di `src/scss/_settings.scss` per spazi, colori, font, rapporti e breakpoint. Per regole specifiche importa le impostazioni con `@use` e usa il mixin `media`. Evita valori arbitrari, copie di utility e selettori globali. Registra il foglio in `src/scss/index.scss` dopo gli stili condivisi, rispettando la cascata.
3. Parti dal layout mobile e aggiungi le varianti necessarie, per esempio `grid grid-cols-1 grid-cols-md-12`. Mantieni un ordine DOM leggibile anche senza CSS. Verifica testi lunghi, media assenti, overflow e passaggio tra colonne ai breakpoint usati.

## Twig e composizione

- Mantieni un unico template compatibile con Twig.js e Timber. Descrivi i dati attesi in un commento Twig. Passa ai blocchi di pagina l'oggetto `component`. Limita il template a markup, condizioni di visualizzazione, classi e fallback. Lascia query, API WordPress e conversioni dei dati in PHP e i dati dimostrativi in docs.
- Riusa i template con percorsi relativi alla base dei componenti e parametri espliciti. Segui Full screen per `{% include 'text/text.twig' with { component: component.text } only %}` ed Editorial per `image/image.twig`, che riceve `image`. Rispetta i nomi dei parametri dei parziali. Evita duplicazioni di markup e contenitori già forniti da `page.twig`.
- Ometti elementi opzionali vuoti. Usa `|escape` per testo semplice, `|escape('html_attr')` negli attributi e `|escape|nl2br` per gli a capo del testo semplice. Riserva `|raw` a markup controllato o HTML verificato. `wpautop` formatta i paragrafi e non sanitizza l'HTML.

## JavaScript e accessibilità

- Aggiungi comportamento solo quando serve. Esporta una funzione `initNome` da `src/js/modules/<nome>.js`, importala e invocala nell'inizializzazione di `src/js/main.js` su `DOMContentLoaded`. La documentazione importa già questo ingresso.
- Seleziona tutte le radici tramite attributi `data-*`. Cerca pulsanti, media e navigazione dentro ciascuna radice, come in `swiper.js`. Isola stato e listener per istanza, evita doppie inizializzazioni e gestisci radici o controlli assenti.
- Usa elementi semantici, titoli coerenti, controlli con nome accessibile, tastiera e focus visibile. Evita ID duplicati. Fornisci alt descrittivi alle immagini informative e alt vuoto agli sfondi decorativi. Conserva i controlli nativi se il player personalizzato fallisce. Rispetta le preferenze di movimento ridotto per le animazioni.

## Classificazione in docs/content/site.js

- **Foundations** definisce il linguaggio di composizione. Inserisci in `foundations` le regole e le utility fondamentali, come Typography, Spacing e Grid.
- **Primitives** fornisce elementi atomici riutilizzabili. Inserisci in `primitives` Images, Video e in futuro eventuali Button e Link.
- **Components** raccoglie composizioni funzionali ed editoriali. Inserisci in `components` Header, Text, Editorial, Full Screen, Listing Post, Gallery e le future composizioni.
- Classifica ogni elemento una sola volta in base alla sua funzione. WordPress costituisce un livello di integrazione opzionale. La disponibilità in Carbon Fields non determina la categoria. Mantieni i Twig indipendenti dal CMS e registra i blocchi nell'editor solo quando richiesto.

## Componenti di pagina WordPress

- Per un tipo selezionabile crea `theme/inc/components/<id>.php` e aggiungi il relativo `require` in `theme/inc/components.php` con la stessa chiave. Mantieni stabili chiavi e nomi dei campi. Non registrare separatamente i parziali interni.
- Restituisci `fields` con i campi Carbon Fields e `normalize` con firma `static function (array $data): array`. Usa quando necessario `label`, `template`, `section_class` e `full_bleed`. Lascia a `functions.php` la registrazione nel Complex e a `page.php` la selezione tramite `_type`.
- Nel normalizzatore applica tipi, valori predefiniti e liste di valori ammessi per le opzioni. Risolvi gli ID media in dati per Twig, gestendo allegati mancanti. Per composizioni riusa anche campi e normalizzatore del figlio, come in `full-screen.php`. Non aggiungere rami dedicati nel ciclo di pagina.

## Pagine della documentazione standalone

- Mantieni direttamente in `docs/templates/` solo i punti di ingresso delle pagine. `discoverPages()` genera un output HTML per ogni Twig a questo livello. `index.twig` ospita l'introduzione e il manifesto di Framework. `components.twig` introduce la libreria Components.
- In `documentationPages` associa Foundations e Primitives a Framework e la libreria a Components. Mantieni una sola navigazione locale per pagina, raggruppata per sezione. Usa `integration` per la guida WordPress separata dalle demo. `pageDefaults.sections` è derivato dalle pagine e condiviso con il Playground.
- Riusa `docs/layouts/base.twig` per head, header, navigazione principale e footer. Mantieni in `docs/components/sections.twig` la navigazione locale e il ciclo delle feature, incluse le varianti dei playground. Nella navigazione tra pagine usa `%BASE_URL%components.html#editorial` per gestire anche la homepage senza barra finale `/UncalledFor`. Conserva `aria-current="page"` e ancore univoche.
- Esegui `node --test scripts/docs-pages.test.js` e controlla entrambe le pagine in Vite, nella build statica e sotto `/UncalledFor/`. Verifica la navigazione laterale su desktop e il suo posizionamento sopra il contenuto su mobile.

## Component Playground nella documentazione

- Per una demo interattiva dichiara `playground.defaults`, `playground.controls` e, se utili, `playground.variants` sulla feature in `docs/content/site.js`. Ogni variante è un oggetto completo. Il renderer genera `code` dai valori iniziali e dal Twig della demo. Non duplicare questi dati nel template o nella stringa di esempio.
- Mantieni il wrapper in `docs/components/<id>/<id>-docs.twig` e includi il Twig sorgente con `{ component: component } only`. Usa gli stessi percorsi degli include di Timber. Verifica sia la resa statica senza JavaScript sia quella interattiva in sviluppo e nella build `npm run build:vercel` sotto `/UncalledFor/`.
- Per ogni controllo specifica `path`, `label` e `type` tra `text`, `textarea`, `rich_text`, `select`, `checkbox` e `number`. Dichiara le `options` per le select. Usa percorsi come `text.title` o `items.0.title` presenti nei dati iniziali. Lascia i media fissi. Usa `weight-700` sulle etichette.
- Usa `rich_text` per i campi Body e includi grassetto e link negli esempi. Mantieni gli estratti degli elenchi come Listing Post in testo semplice. Lascia gli editor sotto gli altri controlli, a larghezza piena e alti 60 px. Prima di `|raw` usa `pixelcut_normalize_rich_text()` nel tema e `readRichText()` nel Playground. Incolla solo testo semplice e non passare l'HTML del DOM modificabile direttamente a Twig.
- Mantieni runtime e stili del playground sotto `docs/`. Se serve JavaScript nell'anteprima, definisci `playground.init(preview)` limitato alla radice ricevuta e restituisci una funzione di pulizia. Evita una seconda inizializzazione globale. Verifica indipendenza delle istanze, Reset, copia JSON e rimozione dei listener con `node --test scripts/playground.test.js` e nel browser.

## Documentazione e verifica prima della consegna

- Aggiungi la demo in `docs/components/<id>/<id>-docs.twig` per un blocco del tema. In `docs/content/site.js` inserisci `id` univoco, `title`, `description`, `utilities`, `template` e `code` (generato per i playground) nella raccolta pertinente. Mantieni l'inglese delle demo e usa il Twig sorgente con dati equivalenti a quelli normalizzati. Riproduci il wrapper di pagina quando necessario.
- Esegui `npm run build` e `node --test scripts/video.test.js`. Per PHP esegui `php -l` su ogni file interessato. Aggiungi test mirati con gli strumenti esistenti per nuovi comportamenti verificabili.
- Prova la demo e, per i blocchi registrati, il salvataggio, il riordino e il rendering in WordPress. Verifica due istanze indipendenti, campi opzionali vuoti, navigazione da tastiera, mobile e desktop. Controlla il diff e riferisci esiti, errori e verifiche non eseguite.
