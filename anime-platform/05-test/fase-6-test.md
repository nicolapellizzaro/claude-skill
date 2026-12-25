# Fase 6: test

Prove eseguite il 25 dicembre 2026 sulla versione di produzione, con dati dimostrativi.

| Prova | Risultato |
|---|---|
| Regole, servizi e importatore TMDB simulato | 32 su 32 |
| Servizi su PostgreSQL 16 | 20 su 20 |
| Percorsi nel browser e struttura su computer e telefono | 10 su 10 |
| Accessibilità WCAG 2.2 A e AA (axe), 15 tipi di pagina | 1 difetto trovato e corretto, nessun altro |
| Vulnerabilità note nelle dipendenze (`npm audit`) | 0 |
| Tempi con 5.000 titoli, una persona alla volta, in locale | da 12 a 33 ms per pagina |

## Che cosa coprono i percorsi

Iscrizione e primi consigli; discussione coperta e scoperta segnando l'episodio (il testo non è presente nella pagina prima); visitatore senza account; voto, preferito, recensione; filtri nell'indirizzo; moderazione e permessi; richieste da altre origini; cancellazione dell'account.

## Che cosa non è stato provato

- API reale di TMDB: manca la chiave.
- Carico con molte persone insieme.
- Safari e Firefox, telefoni fisici, lettori di schermo usati da persone. axe trova solo una parte dei problemi.
- Uso da parte di persone vere: le interviste sono in `01-strategia/verifiche.md`.
