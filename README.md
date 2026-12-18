# UncalledFor.

**Nobody asked for it. It works anyway.**

A front-end framework and a modular component system for WordPress.

La documentazione standalone e il tema WordPress condividono i componenti Twig, gli stili SCSS e il JavaScript di `src/`. Puoi sviluppare le demo senza installare WordPress.

## Avvio rapido

Dalla root, con Node.js compatibile con Vite 7 e npm, esegui

```sh
npm ci
npm run dev
```

Apri l'indirizzo indicato da Vite. `npm run build` genera prima la documentazione in `dist/docs/` e poi gli asset e i template del tema in `theme/assets/` e `theme/components/`. Modifica i sorgenti in `src/` e `docs/`. Le copie generate vengono sostituite dalla build.

Nella sezione WordPress delle demo, il [Component Playground](DEVELOPMENT.md#component-playground) permette di modificare Text, Full screen ed Editorial, ripristinare i dati iniziali e copiare il JSON. Senza JavaScript restano disponibili anteprime ed esempi statici.

- [AGENTS.md](AGENTS.md) raccoglie le convenzioni obbligatorie per i componenti.
- [DEVELOPMENT.md](DEVELOPMENT.md) descrive comandi, verifiche e distribuzione.
- [THEME-STATUS.md](THEME-STATUS.md) documenta i tipi disponibili e il flusso dei dati.

## WordPress locale con XAMPP

1. Avvia Apache e MySQL, crea un database dedicato e completa l'installazione separata di WordPress. Il percorso predefinito dello script è `C:\xampp\htdocs\pixelcut-wp`.
2. Con PHP 8.2 o superiore e Composer esegui `composer install --working-dir=theme`. Il lockfile è già versionato. Composer installa Timber e Carbon Fields nel tema.
3. Esegui `npm run build:theme` e collega la cartella del tema da PowerShell.

```powershell
powershell -ExecutionPolicy Bypass -File scripts/link-theme.ps1
```

La junction collega `wp-content\themes\pixelcut` alla cartella `theme` del repository. Per un'altra installazione passa `-WordPressPath` con il percorso della root WordPress. Lo script preserva le destinazioni esistenti. Se sposti il repository, ricrea il collegamento.

Attiva UncalledFor. in **Aspetto → Temi**. Apri una pagina e aggiungi o riordina Editorial, Text, Full screen e Listing post in **Componenti pagina**. Per usarla come homepage statica selezionala in **Impostazioni → Lettura**. Con la configurazione predefinita visita `http://localhost/pixelcut-wp/` e usa `npm run watch:theme` durante lo sviluppo.

## Git e backup

Versiona sorgenti, configurazioni, script e lockfile. Escludi dipendenze installate, build e strumenti temporanei. Salva separatamente database, configurazione WordPress e caricamenti in `wp-content/uploads/`. I media dimostrativi sono in `docs/public/`.

## Crediti

Il video dimostrativo Flower proviene dagli [esempi MDN](https://interactive-examples.mdn.mozilla.net/pages/tabbed/video.html).

Demo photography: [Yosemite Valley by Ted Wakabayashi](https://commons.wikimedia.org/wiki/File:Tunnel_view,_Yosemite.jpg), [Hoh Rain Forest by Olympic National Park](https://commons.wikimedia.org/wiki/File:Hoh_moss_lichen_canopy_tree_rainforest_cbubar_2015_(22656711307).jpg), and [Grand Prismatic Spring by Jim Peaco / NPS](https://commons.wikimedia.org/wiki/File:Grand_prismatic_spring.jpg).
