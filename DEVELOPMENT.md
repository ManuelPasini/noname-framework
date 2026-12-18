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

## Verifiche

```sh
npm run build
node --test scripts/video.test.js
node --test scripts/components.test.js
```

Le suite Node coprono il video, inclusi fallback dei controlli e sorgenti responsive, e il rendering Twig di Gallery, Header e Footer. Non esiste uno script `npm test`. Per controllare la sintassi dei sorgenti PHP versionati da PowerShell esegui

```powershell
git ls-files 'theme/*.php' | ForEach-Object { php -l $_ }
```

Apri la demo compilata e verifica anche la pagina WordPress quando pertinente. Salva due istanze con dati diversi, invertine l'ordine e ricarica. Controlla contenuti, indipendenza dei comandi, tastiera, focus e layout sui due lati dei breakpoint interessati. Verifica le richieste degli asset e gli errori in console.

## Distribuzione

Per il sito statico pubblica il contenuto di `dist/docs/` alla base prevista. Per WordPress esegui `npm run build:theme` e `composer install --working-dir=theme --no-dev`. Trasferisci la cartella completa `theme/`, inclusi `style.css`, file PHP, `inc/`, `views/`, `assets/`, `components/` e `vendor/`. La junction è locale. Migra separatamente database, pagine, menu, utenti, opzioni e media.
