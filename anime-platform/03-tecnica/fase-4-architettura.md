# Fase 4: architettura

Un solo progetto Next.js con PostgreSQL. Per una beta non servono microservizi: un'unica applicazione costa meno, si pubblica in un passaggio e si può dividere più avanti.

```
Browser ──► Pagine (React sul server) ──► src/server ──► PostgreSQL
   └──────► /api/* (scritture) ─────────►
TMDB ─────► scripts/tmdb-import ─────────────────────►
```

| Parte | Scelta | Motivo |
|---|---|---|
| Interfaccia e server | Next.js, React, TypeScript | pagine leggibili dai motori di ricerca, un solo linguaggio |
| Database | PostgreSQL con Drizzle | dati molto collegati tra loro, migrazioni leggibili |
| Prova locale | PGlite (PostgreSQL incorporato) | si avvia senza installare un database |
| Accesso | sessioni nel database, password con scrypt | nessun servizio esterno, revoca immediata |
| Immagini | servite da TMDB; avatar disegnati nel codice | nessun archivio da gestire finché gli utenti non caricano file |

## Dove si trova che cosa

- `src/lib/rules.ts`: regole pure (spoiler, media dei voti, consigli). Nessun accesso ai dati, facili da provare.
- `src/server/`: tutte le letture e scritture. Pagine e API passano da qui.
- `src/app/api/`: scritture, già pronte per una futura app per telefono.
- `src/db/schema.ts`: tabelle. `drizzle/`: migrazioni.

## Consigli

Punteggio = 40% generi votati bene, 30% opere simili a quelle amate, 15% durata delle serie concluse, 15% tendenze. Il motivo mostrato è il segnale più forte. Nessun apprendimento automatico: è spiegabile e non usa i dati TMDB per addestrare modelli, cosa che le loro condizioni vietano senza permesso.

## Sicurezza

- Password con scrypt; nel database resta solo l'impronta del token di sessione.
- Cookie `HttpOnly` e `SameSite=Lax`, `Secure` in produzione.
- Le scritture accettano solo richieste dalla stessa origine.
- Limite ai tentativi di accesso e iscrizione. Dipende da `x-forwarded-for`: il servizio di pubblicazione deve impostarlo e non accettarlo dall'esterno.
- Ogni dato in ingresso è convalidato. Il testo degli utenti non diventa mai HTML.
- Permessi di moderatori e amministratori verificati sul server a ogni richiesta.

## Crescita

| Quando | Che cosa fare |
|---|---|
| Oltre 20.000 titoli o ricerche lente | indice trigram di PostgreSQL per la ricerca |
| Consigli lenti | calcolarli di notte e salvarli |
| Più server | nessuna modifica: le sessioni sono nel database |
| Immagini caricate dagli utenti | archivio compatibile S3 e controllo dei contenuti |

## Che cosa manca prima della beta pubblica

1. Verifica dell'email e recupero password: serve un servizio di invio email.
2. Catalogo vero: serve la chiave TMDB. L'importatore è scritto e provato su risposte simulate, non ancora sull'API reale.
3. Informativa privacy completa, condizioni d'uso e revisione legale.
4. Pubblicazione: hosting, database gestito, copie di sicurezza, monitoraggio degli errori.
