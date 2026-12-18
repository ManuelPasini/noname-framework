# Guida allo sviluppo

Segui le [convenzioni del repository](AGENTS.md). Per installare le dipendenze e collegare WordPress consulta il [README](README.md).

## Comandi dalla root

| Comando | Risultato |
| --- | --- |
| `npm run render` | Genera gli HTML in `docs/` dai Twig direttamente sotto `docs/templates/`. |
| `npm run dev` | Esegue il rendering iniziale tramite `predev` e avvia Vite per le demo. |
| `npm run build:docs` | Renderizza e compila il sito statico in `dist/docs/`. |
| `npm run preview` | Serve la build locale della documentazione. |
| `npm run build:vercel` | Compila le demo con base `/UncalledFor/` in `dist/vercel/UncalledFor/`. |
| `npm run build:theme` | Rigenera asset, manifest e copie Twig del tema. |
| `npm run watch:theme` | Mantiene attiva la build del tema durante le modifiche. |
| `npm run build` | Esegue in sequenza le build docs e tema. |

## Dalla demo al tema

1. Definisci i dati del componente in `src/components/<id>/<id>.twig`. Per un esempio di composizione confronta Full screen con Text. Usa le utility di `src/scss/` e registra eventuali stili specifici con `@use` in `src/scss/index.scss`. Collega i moduli interattivi in `src/js/main.js`, condiviso tramite `docs/main.js`.
2. Prepara la demo in `docs/components/`. Il renderer usa `src/components/` come base per gli include condivisi. Metti i media in `docs/public/` e gli stili esclusivi delle demo in `docs/scss/` o nei relativi componenti docs.
3. In `docs/content/site.js` scegli `frontendFeatures` per il framework o `wordpressComponents` per il tema. Copia la struttura di una voce analoga. `docs/templates/index.twig` ricava navigazione, descrizione, utility, codice ed esempio da `page.sections` e include `feature.template`.
4. Se il blocco deve essere selezionabile nell'editor, aggiungi la definizione e la voce nel [registro del tema](theme/inc/components.php). Confronta il risultato di `normalize` con i dati della demo. Vedi [flusso e opzioni](THEME-STATUS.md).
5. Con la junction attiva, PHP e `theme/views/` sono letti direttamente da WordPress. Per Twig condivisi e asset avvia `npm run watch:theme` e aggiorna la pagina servita da Apache.

## Componenti condivisi

- Gallery riceve `gallery` con `id` univoco, `label`, `images` e `slidesDesktop`. Per localizzare i pulsanti passa `previousLabel` e `nextLabel`. La demo usa tre foto e mostra due slide su desktop per consentire lo scorrimento. Introduzione, esempio di codice e animazione della demo vivono in `docs/`.
- Header applica la posizione fissa e la visibilità allo scorrimento alla radice `.site-header-wrapper`. Solo l'anteprima dentro `.header-preview` rimane statica.
- Footer riceve il nome come testo semplice. Includilo con `{% include 'footer/footer.twig' with { footer: { name: site.name } } only %}`. La demo passa `page.name` allo stesso parametro.

## Component Playground

Text, Full screen e le due varianti di Editorial hanno pannelli indipendenti. Modifica i campi sotto l'anteprima, apri **Component data (JSON)** per vedere i dati passati al componente e usa **Copy JSON** per copiarli. Se il browser nega l'accesso agli appunti, seleziona il JSON manualmente. **Reset** ripristina i dati della singola istanza. Le modifiche restano in memoria fino al ricaricamento.

### Aggiungere una demo interattiva

1. In `docs/content/site.js` aggiungi alla feature una proprietà `playground` al posto di `code`. Definisci `defaults` con i dati completi di `component`. Usa `variants` per ulteriori oggetti completi con lo stesso schema. Mantieni i media in `defaults` e nelle varianti senza esporre controlli per modificarli.
2. Descrivi i controlli in `controls`. Ogni voce ha `path`, `label` e `type`. I percorsi si riferiscono a proprietà già presenti. Un esempio per un campo annidato è `{ path: 'text.alignment', label: 'Alignment', type: 'select', options: ['left', 'center', 'right'] }`.
3. In `docs/components/<id>/<id>-docs.twig` lascia il wrapper necessario e includi il componente con `with { component: component } only`. Il renderer statico legge lo stesso file per generare il codice dimostrativo. `docs/components/playground.twig` produce l'anteprima e il pannello inizialmente nascosto.
4. Se la demo richiede un comportamento interattivo, usa il callback opzionale `init(preview)` dentro `playground`. Deve restituire una funzione che rimuova listener, timer e istanze prima della sostituzione del DOM. Il pannello mantiene i propri listener e il focus durante gli aggiornamenti.

| Tipo | Valore e vincoli |
| --- | --- |
| `text`, `textarea` | Stringhe. Le modifiche a `rich_text` vengono convertite in paragrafi e a capo dopo l'escape. Solo i valori iniziali controllati possono contenere HTML già pronto. |
| `select` | Stringa compresa nell'elenco `options`. |
| `checkbox` | Booleano. |
| `number` | Numero finito con eventuali `min`, `max` e `step`. Durante un input non valido resta attivo l'ultimo valore valido. |

I percorsi indicizzati come `items.0.title` permettono di indirizzare elementi di array esistenti. L'interfaccia di aggiunta, rimozione e riordino di elementi ripetibili è riservata a sviluppi futuri.

### Rendering e percorsi

`scripts/render-pages.js` produce HTML funzionante anche senza JavaScript. Nel browser `docs/main.js` carica Twig.js e importa i sorgenti Twig come testo tramite `import.meta.glob`. `docs/js/playground.js` li registra prima del rendering in un ambiente Twig isolato con `allowInlineIncludes`. Gli include annidati come `image/image.twig` e `text/text.twig` non richiedono richieste HTTP ai file Twig. Il runtime applica `import.meta.env.BASE_URL` agli attributi `src` e `poster` locali delle anteprime dinamiche.

## Verifiche

```sh
npm run build
node --test scripts/video.test.js
node --test scripts/components.test.js
node --test scripts/playground.test.js
npm run build:vercel
```

Le suite Node coprono Video, Gallery, Header, Footer e il playground. Per il playground confronta anche le demo in Vite e nella build statica servendo `dist/vercel/` come root e aprendo `/UncalledFor/`. Prova con e senza JavaScript, verifica i media dopo una modifica, il Reset di una sola variante e la copia del JSON. Non esiste uno script `npm test`. Per controllare la sintassi dei sorgenti PHP versionati da PowerShell esegui

```powershell
git ls-files 'theme/*.php' | ForEach-Object { php -l $_ }
```

Apri la demo compilata e verifica anche la pagina WordPress quando pertinente. Salva due istanze con dati diversi, invertine l'ordine e ricarica. Controlla contenuti, indipendenza dei comandi, tastiera, focus e layout sui due lati dei breakpoint interessati. Verifica le richieste degli asset e gli errori in console.

## Distribuzione

Per il sito statico pubblica il contenuto di `dist/docs/` alla base prevista. Per WordPress esegui `npm run build:theme` e `composer install --working-dir=theme --no-dev`. Trasferisci la cartella completa `theme/`, inclusi `style.css`, file PHP, `inc/`, `views/`, `assets/`, `components/` e `vendor/`. La junction è locale. Migra separatamente database, pagine, menu, utenti, opzioni e media.
