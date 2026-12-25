# Fase 3: UX e interfaccia

Direzione: "L'ora blu". Notte, viola e luce calda delle finestre. Le schermate sono state disegnate direttamente nel prodotto, non in un file separato: ciò che si vede è ciò che funziona.

## Principi

1. **Una sola azione in primo piano.** Il colore Luce (`#ffb58c`) indica l'azione principale. Il viola indica ciò che si può toccare o che è selezionato.
2. **Lo spoiler non arriva mai per sbaglio.** Il testo coperto non viene nemmeno inviato al browser.
3. **Ogni consiglio dice perché.**
4. **Il telefono viene prima.** Nella scheda, il diario sta subito sotto il titolo.

## Colori e caratteri

| Nome | Valore | Uso | Contrasto su Notte |
|---|---|---|---|
| Notte | `#0c0b16` | sfondo | |
| Blu | `#141a3a` | riquadri dello scudo spoiler | |
| Carta | `#191730` | campi e pannelli | |
| Testo | `#f3f0fb` | testo | 17,4 |
| Testo 2 | `#b3adcc` | testo secondario | 9,1 |
| Viola | `#a08cff` | collegamenti | 7,2 |
| Luce | `#ffb58c` | azione principale | 11,4 |

Titoli in Shippori Mincho B1, interfaccia in M PLUS 1. Entrambi hanno licenza libera (SIL OFL) e coprono il giapponese. Le variabili stanno in `web/src/app/globals.css`.

## Schermate

| Indirizzo | Contenuto |
|---|---|
| `/` | Per chi è iscritto: prossimo episodio, altre serie, consigli con motivo, discussioni sicure, uscite. Per gli altri: presentazione. |
| `/esplora` | Ricerca, sei filtri e ordinamento, tutti nell'indirizzo |
| `/anime/…` | Scheda, diario, voto, discussioni per episodio, collegati, recensioni |
| `/anime/…/episodio/n` | Discussione, coperta se l'episodio non è stato visto |
| `/libreria` | Quattro liste, preferiti, cronologia |
| `/community` | Commenti e recensioni che la persona può leggere |
| `/u/nome` | Statistiche, preferiti, generi, recensioni |
| `/impostazioni` | Profilo, privacy, esportazione e cancellazione dei dati |
| `/admin` | Segnalazioni, utenti, schede |

Le illustrazioni dei 20 titoli dimostrativi sono originali. Con il catalogo vero saranno sostituite dai poster di TMDB.

Esempi: [home](schermate/home.jpg), [scheda](schermate/scheda.jpg), [esplora](schermate/esplora.jpg), [scudo spoiler su telefono](schermate/spoiler-telefono.jpg).
