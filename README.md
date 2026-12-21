# Sito Forgia

Sito vetrina statico di Forgia: quattro pagine, bilingue italiano/inglese, senza dipendenze esterne né build step. Si apre direttamente dal disco (`index.html`) oppure si pubblica su qualsiasi hosting statico.

## Struttura

```
forgia-site/
├── index.html           Home (IT/EN)
├── CNAME                Dominio personalizzato GitHub Pages (forgiash.com)
├── funzioni.html        Funzioni, con dettagli tecnici
├── confronto.html       Confronto Forgia vs Odoo.sh
├── installazione.html   Requisiti, installazione, primo progetto, API, manuali
├── assets/
│   ├── logo.svg         Logo Forgia
│   ├── style.css        Tutto lo stile (tema chiaro, accento arancio forgia)
│   └── app.js           Cambio lingua, menu mobile, copia codice, tab, reveal
└── manuali/
    ├── Forgia-Manuale-IT.pdf
    └── Forgia-Manual-EN.pdf
```

## Anteprima in locale

Apri `index.html` con un doppio clic, oppure avvia un server statico:

```sh
python -m http.server 8099 --directory forgia-site
# poi apri http://localhost:8099/
```

## Pubblicazione

Sito online: <https://forgiash.com/> — sorgente nella branch `gh-pages` del repository `gm139/Forgia`, pubblicato con GitHub Pages con dominio personalizzato `forgiash.com`. Per aggiornare il sito basta fare commit e push sulla branch `gh-pages`.

DNS del dominio (gestito su Cloudflare): record `A` di `@` verso `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` e record `CNAME` di `www` verso `gm139.github.io`, tutti con proxy **DNS only**.

La copia precedente in `Bardinish/forgia-site` resta come archivio, senza dominio personalizzato.

In alternativa carica l'intera cartella `forgia-site/` su Netlify, Cloudflare Pages, un bucket S3 o qualsiasi web server (Nginx, Apache, IIS). Non servono riscritture di URL né configurazioni particolari: i link sono relativi.

## Come funziona il bilinguismo

- Ogni elemento traducibile ha `data-en="..."`; il testo italiano è quello scritto nell'HTML.
- Attributi speciali: `data-en-content` (meta), `data-en-placeholder`, `data-en-aria-label`, `data-en-title`, `data-en-href` (es. link al manuale PDF inglese).
- `assets/app.js` salva gli originali in `data-it` all'avvio e applica la lingua scelta. La scelta è ricordata in `localStorage` (`forgia.lang`) e si può forzare con `?lang=it` o `?lang=en`.
- Per aggiungere una stringa: scrivi il testo italiano nell'HTML e aggiungi `data-en="English text"`.

## Manutenzione dei contenuti

- I dati del confronto con Odoo.sh derivano dalla documentazione Odoo.sh 20.0 e dal README/manuale di Forgia (dicembre 2026). Se Odoo.sh cambia prezzi o funzioni, aggiorna la tabella in `confronto.html`.
- I manuali PDF in `manuali/` sono copie di `c:\odoo\forgia\docs\Forgia-Manuale-IT.pdf` e `Forgia-Manual-EN.pdf`: se rigeneri i manuali, ricopia i PDF qui.
- Se cambi logo o colori, modifica `assets/logo.svg` e le variabili in cima a `assets/style.css`.

## Accessibilità e prestazioni

- Skip link, focus visibile, attributi ARIA su menu e tab, rispetto di `prefers-reduced-motion`.
- Fallback senza JavaScript per le animazioni di ingresso (`<noscript>`), menu e tab restano utilizzabili.
- Nessuna libreria, nessun font remoto, nessuna richiesta di rete: le uniche risorse esterne sono i link ai PDF.
