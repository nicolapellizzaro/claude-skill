# Anime Platform, applicazione web

## Provarla subito

Serve Node 22.9 o successivo. Nessun database da installare.

```bash
npm ci
npm run dev
```

Apri http://localhost:3000 ed entra con `giulia_demo@example.com` e `prova-anime-2026`. È un account amministratore. Opere, utenti e commenti sono inventati. Per ripartire da zero, elimina la cartella `.data/demo`.

## Con un database vero

Copia `.env.example` in `.env` e compila `DATABASE_URL` e `SITE_URL`, poi:

```bash
npm run db:migrate
npm run build && npm start
npm run db:admin -- nome_utente     # dà il ruolo di amministratore
```

In produzione l'app si rifiuta di partire senza `DATABASE_URL`, a meno di impostare `DEMO=1`. Non usare la modalità dimostrativa su un sito pubblico: la password è scritta nella pagina di accesso.

## Catalogo TMDB

Con `TMDB_TOKEN` impostato:

```bash
npm run tmdb:coverage    # quanti dei 200 titoli di prova hanno trama, poster e titolo in italiano
npm run tmdb:import
```

## Test

```bash
npm run typecheck
npm test
npm run build && npm run e2e
```

`TEST_DATABASE_URL` esegue i test dei servizi su un server PostgreSQL vuoto e già migrato.

Architettura e scelte: [`../03-tecnica/fase-4-architettura.md`](../03-tecnica/fase-4-architettura.md).
