# Guida allo sviluppo

Segui le [convenzioni del repository](AGENTS.md). Per installare le dipendenze e collegare WordPress consulta il [README](README.md).

## Comandi dalla root

| Comando | Risultato |
| --- | --- |
| `npm run render` | Genera gli HTML in `docs/` dai Twig direttamente sotto `docs/templates/`. |
| `npm run dev` | Esegue il rendering iniziale tramite `predev` e avvia Vite per le demo. |
| `npm run build:docs` | Compila il sito statico in `dist/docs/UncalledFor/`. |
| `npm run preview` | Serve la build locale della documentazione sotto `/UncalledFor/`. |
| `npm run build:vercel` | Compila le demo con base `/UncalledFor/` in `dist/vercel/UncalledFor/`. |
| `npm run build:theme` | Rigenera asset, manifest e copie Twig del tema. |
| `npm run watch:theme` | Mantiene attiva la build del tema durante le modifiche. |
| `npm run build` | Esegue in sequenza le build docs e tema. |

## Pagine e navigazione

| Pagina | Livello e raccolta in `docs/content/site.js` | Funzione | Demo |
| --- | --- | --- | --- |
| Framework · `index.html` | Foundations · `foundations` | Definisce il linguaggio di composizione | Typography, Spacing, Grid |
| Framework · `index.html` | Primitives · `primitives` | Fornisce elementi atomici riutilizzabili | Images, Video |
| Components · `components.html` | Components · `components` | Raccoglie composizioni funzionali ed editoriali | Header, Text, Editorial, Full Screen, Listing Post, Gallery |

Per classificare una nuova voce considera il suo ruolo. Una utility di layout appartiene a Foundations, un futuro Button o Link a Primitives. Gallery combina immagini e navigazione e appartiene a Components. WordPress è un livello di integrazione opzionale. Solo i tipi registrati in `theme/inc/components.php` sono selezionabili in Carbon Fields.

`scripts/discover-pages.js` individua i Twig direttamente in `docs/templates/`. Il renderer e Vite usano lo stesso elenco. `scripts/render-pages.js` cerca la pagina in `documentationPages` tramite `output`. Ogni pagina eredita i metadati generali e definisce `label`, `heading` e `sections`. La navigazione principale elenca le pagine, quella locale raggruppa le feature per sezione. `integration` aggiunge la guida WordPress dopo le demo. Il Playground legge `pageDefaults.sections`, derivato dalle stesse raccolte.

I template estendono `docs/layouts/base.twig` e personalizzano il blocco `introduction`. Il layout comprende head, header, navigazione principale e footer. Il parziale `docs/components/sections.twig` genera i collegamenti locali e tutte le feature. Da `lg` la navigazione resta a lato durante lo scorrimento. Su schermi più piccoli precede il contenuto.

Il pulsante **Hide sidebar** accanto a **On this page** espande le demo a tutta la larghezza disponibile, mantenendo i margini laterali. Il pulsante fisso **Show sidebar** in alto a sinistra ripristina la navigazione. `docs/js/sidebar.js` cambia il layout senza ricreare le anteprime. Senza JavaScript la navigazione resta visibile e i due pulsanti sono nascosti.

Usa ancore locali come `#primitives` nella stessa pagina. Per la navigazione tra pagine usa il prefisso Vite `%BASE_URL%` nel layout, per esempio `%BASE_URL%components.html`. Il sito pubblico serve la homepage anche come `/UncalledFor` senza barra finale. Da questo URL il browser risolverebbe un semplice `components.html` nella radice del portfolio. In sviluppo la base resta `/`.

## Dalla demo al tema

1. Definisci i dati del componente in `src/components/<id>/<id>.twig`. Per un esempio di composizione confronta Full screen con Text. Usa le utility di `src/scss/` e registra eventuali stili specifici con `@use` in `src/scss/index.scss`. Collega i moduli interattivi in `src/js/main.js`, condiviso tramite `docs/main.js`.
2. Prepara la demo in `docs/components/`. Il renderer usa `src/components/` come base per gli include condivisi. Metti i media in `docs/public/` e gli stili esclusivi delle demo in `docs/scss/` o nei relativi componenti docs.
3. In `docs/content/site.js` scegli la raccolta della pagina e segui la struttura di una voce analoga. Il parziale condiviso include `feature.template` e usa `feature.id` come destinazione della navigazione locale.
4. Se il blocco deve essere selezionabile nell'editor, aggiungi la definizione e la voce nel [registro del tema](theme/inc/components.php). Confronta il risultato di `normalize` con i dati della demo. Vedi [flusso e opzioni](THEME-STATUS.md).
5. Con la junction attiva, PHP e `theme/views/` sono letti direttamente da WordPress. Per Twig condivisi e asset avvia `npm run watch:theme` e aggiorna la pagina servita da Apache.

## Componenti condivisi

- Gallery riceve `gallery` con `id` univoco, `label`, `images` e `slidesDesktop`. Per localizzare i pulsanti passa `previousLabel` e `nextLabel`. La demo usa tre foto e mostra due slide su desktop per consentire lo scorrimento. Introduzione, esempio di codice e animazione della demo vivono in `docs/`.
- Header applica la posizione fissa e la visibilità allo scorrimento alla radice `.site-header-wrapper`. Solo l'anteprima dentro `.header-preview` rimane statica.
- Footer riceve il nome come testo semplice. Includilo con `{% include 'footer/footer.twig' with { footer: { name: site.name } } only %}`. La demo passa `page.name` allo stesso parametro.

## Component Playground

Text, Full Screen ed Editorial hanno un pannello ciascuno. In Editorial usa **Order** per invertire testo e immagine. Le textarea occupano una riga intera sotto gli altri campi e sono alte 60 px. Modifica i campi sotto l'anteprima, apri **JSON** per vedere i dati passati al componente e usa **Copy JSON** per copiarli. Se il browser nega l'accesso agli appunti, seleziona il JSON manualmente. **Reset** ripristina i dati della singola istanza. Le modifiche restano in memoria fino al ricaricamento.

Il valore `embedded` aggiunge la classe `container` al blocco Text. È un dettaglio della composizione, visibile nel JSON e fissato come nel tema. Vale `false` per Text autonomo e `true` per il testo dentro Full Screen.

### Aggiungere una demo interattiva

1. In `docs/content/site.js` aggiungi alla feature una proprietà `playground` al posto di `code`. Definisci `defaults` con i dati completi di `component`. Usa `variants` per ulteriori oggetti completi con lo stesso schema. Mantieni i media in `defaults` e nelle varianti senza esporre controlli per modificarli.
2. Descrivi i controlli in `controls`. Ogni voce ha `path`, `label` e `type`. I percorsi si riferiscono a proprietà già presenti. Un esempio per un campo annidato è `{ path: 'text.alignment', label: 'Alignment', type: 'select', options: ['left', 'center', 'right'] }`.
3. In `docs/components/<id>/<id>-docs.twig` lascia il wrapper necessario e includi il componente con `with { component: component } only`. Il renderer statico legge lo stesso file per generare il codice dimostrativo. `docs/components/playground.twig` produce l'anteprima e il pannello inizialmente nascosto.
4. Se la demo richiede un comportamento interattivo, usa il callback opzionale `init(preview)` dentro `playground`. Deve restituire una funzione che rimuova listener, timer e istanze prima della sostituzione del DOM. Il pannello mantiene i propri listener e il focus durante gli aggiornamenti.

| Tipo | Valore e vincoli |
| --- | --- |
| `text`, `textarea` | Testo semplice su una o più righe. |
| `rich_text` | Editor visuale Body senza barra di formattazione. Gli appunti vengono incollati come testo semplice. |
| `select` | Stringa compresa nell'elenco `options`. La mappa facoltativa `optionLabels` permette di mostrare nomi brevi senza alterare i valori JSON. |
| `checkbox` | Booleano. |
| `number` | Numero finito con eventuali `min`, `max` e `step`. Durante un input non valido resta attivo l'ultimo valore valido. |

I percorsi indicizzati come `items.0.title` permettono di indirizzare elementi di array esistenti. L'interfaccia di aggiunta, rimozione e riordino di elementi ripetibili è riservata a sviluppi futuri.

### Rendering e percorsi

Per Body usa `rich_text` in Text, `text.rich_text` in Full Screen e `text` in Editorial. Ogni esempio include un grassetto e un link. `docs/js/rich-text.js` ricostruisce l'HTML per Twig e JSON ammettendo paragrafi, a capo, enfasi, grassetto e link relativi, HTTP, HTTPS o mailto. Gli estratti di Listing Post restano testo semplice.

`scripts/render-pages.js` produce HTML funzionante anche senza JavaScript. Se la pagina contiene `[data-playground]`, `docs/main.js` carica `docs/playgrounds.js`, che importa Twig.js e i sorgenti Twig come testo tramite `import.meta.glob`. `docs/js/playground.js` li registra prima del rendering in un ambiente Twig isolato con `allowInlineIncludes`. Gli include annidati come `image/image.twig` e `text/text.twig` non richiedono richieste HTTP ai file Twig. Il runtime applica `import.meta.env.BASE_URL` agli attributi `src` e `poster` locali delle anteprime dinamiche.

## Verifiche

```sh
npm run build
node --test scripts/video.test.js
node --test scripts/components.test.js
node --test scripts/playground.test.js
node --test scripts/docs-pages.test.js
npm run build:vercel
```

Le suite Node coprono Video, Gallery, Header, Footer, playground e pagine generate. Verifica entrambe le direzioni della navigazione in Vite e con `npm run preview`. Per simulare Vercel servi `dist/vercel/` come root e apri `/UncalledFor/` e `/UncalledFor/components.html`. Prova con e senza JavaScript, verifica i media dopo una modifica, il Reset di un solo pannello e la copia del JSON. Non esiste uno script `npm test`. Per controllare la sintassi dei sorgenti PHP versionati da PowerShell esegui

```powershell
git ls-files 'theme/*.php' | ForEach-Object { php -l $_ }
```

Apri la demo compilata e verifica anche la pagina WordPress quando pertinente. Salva due istanze con dati diversi, invertine l'ordine e ricarica. Controlla contenuti, indipendenza dei comandi, tastiera, focus e layout sui due lati dei breakpoint interessati. Verifica le richieste degli asset e gli errori in console.

## Distribuzione

Per il portfolio pubblica `dist/docs/UncalledFor/` come cartella `UncalledFor` nella radice del sito, rispettando le maiuscole. La build standard rigenera solo questa sottocartella della documentazione. Per la configurazione Vercel del repository, `vercel.json` usa `dist/vercel/` come radice e `npm run build:vercel` genera la stessa struttura. Entrambe le build usano la base definita in `vite.config.js`.

Per WordPress esegui `npm run build:theme` e `composer install --working-dir=theme --no-dev`. Trasferisci la cartella completa `theme/`, inclusi `style.css`, file PHP, `inc/`, `views/`, `assets/`, `components/` e `vendor/`. La junction è locale. Migra separatamente database, pagine, menu, utenti, opzioni e media.
