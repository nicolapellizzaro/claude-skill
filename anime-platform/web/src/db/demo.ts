/**
 * Dati dimostrativi. Opere, autori, studi, utenti e commenti sono inventati:
 * servono a provare il sito finché il catalogo non arriva da TMDB.
 */
import { count } from 'drizzle-orm';
import { addDays, today } from '@/lib/labels';
import type { Db } from '@/server/db';
import { hashPassword } from '@/server/auth';
import { anime, library, posts, relations, reports, reviews, users, watchLog, type Anime, type ListStatus } from './schema';

export const DEMO_PASSWORD = 'prova-anime-2026';

type Show = [slug: string, title: string, original: string, intl: string, studio: string, author: string, year: number, season: NonNullable<Anime['season']>,
  episodes: number, aired: number, minutes: number, popularity: number, genres: string[], overview: string];

const SHOWS: Show[] = [
  ['linea-9-per-il-mare', 'Linea 9 per il mare', '海への九番線', 'Line 9 to the Sea', 'Studio Fanale', 'Mika Oshiro', 2026, 'autunno', 12, 9, 24, 98, ['Slice of life', 'Drammatico'], "Ogni sera Hana prende l'ultimo treno della linea 9, che nessun orario riporta. A bordo incontra passeggeri che devono ancora salutare qualcuno, e un controllore che conosce il suo nome."],
  ['il-custode-delle-maree', 'Il custode delle maree', '潮守', 'Tidekeeper', 'Studio Fanale', 'Ren Kisaragi', 2024, 'estate', 24, 24, 24, 81, ['Fantasy', 'Avventura', 'Drammatico'], "Su un'isola dove il mare si ritira una volta ogni cent'anni, il giovane guardiano del faro scopre che qualcuno sta fermando le maree. Per riavviarle dovrà scendere dove non arriva la luce."],
  ['lanterne-di-novembre', 'Lanterne di novembre', '十一月の灯籠', 'November Lanterns', 'Atelier Brina', 'Sora Minase', 2025, 'autunno', 13, 13, 24, 88, ['Mistero', 'Soprannaturale'], "In un paese di montagna si accende una lanterna per ogni segreto. Quest'anno ce n'è una in più, e nessuno ammette di averla appesa."],
  ['officina-orione', 'Officina Orione', 'オリオン工房', 'Orion Workshop', 'Kumo Pictures', 'Daichi Hoshino', 2026, 'autunno', 12, 10, 24, 94, ['Fantascienza', 'Avventura'], "Tre meccaniche riparano astronavi abbandonate in un porto lunare in disuso. La numero 77 non vuole essere riparata: vuole tornare a casa."],
  ['settimo-binario', 'Settimo binario', '七番ホーム', 'Platform Seven', 'Atelier Brina', 'Mika Oshiro', 2023, 'inverno', 12, 12, 24, 69, ['Mistero', 'Drammatico'], "Il capostazione Aoi raccoglie oggetti smarriti che appartengono a persone mai esistite. Prima della Linea 9, tutto cominciava da qui."],
  ['la-serra-sul-tetto', 'La serra sul tetto', '屋上の温室', 'Rooftop Greenhouse', 'Kumo Pictures', 'Yui Tachibana', 2026, 'autunno', 11, 8, 23, 76, ['Slice of life', 'Commedia'], "Un club scolastico con una sola iscritta, una serra piena di piante sconosciute e un vicino che dice di parlarci. Funziona meglio di quanto sembri."],
  ['balena-di-nuvole', 'Balena di nuvole', '雲くじら', 'Cloud Whale', 'Studio Fanale', 'Ren Kisaragi', 2022, 'primavera', 1, 1, 104, 72, ['Fantasy', 'Avventura'], "Film. Una bambina segue una balena che nuota tra le nuvole e disegna mappe di posti che non ci sono più."],
  ['pioggia-sul-quartiere-12', 'Pioggia sul quartiere 12', '十二区の雨', 'Rain over District 12', 'Forma Nera', 'Kei Arisawa', 2025, 'inverno', 24, 24, 24, 85, ['Fantascienza', 'Mistero', 'Azione'], "Nel quartiere 12 piove da undici anni. L'investigatrice Rei cerca chi ha comprato l'ultimo giorno di sole."],
  ['il-gigante-gentile', 'Il gigante di Vallebruna', '優しい巨人', 'The Gentle Giant', 'Forma Nera', 'Daichi Hoshino', 2021, 'autunno', 26, 26, 24, 64, ['Mecha', 'Drammatico'], "Un robot da guerra si risveglia in una valle di contadini senza ricordare il proprio compito. Loro lo ricordano benissimo."],
  ['tasti-bianchi', 'Solo tasti bianchi', '白鍵だけで', 'White Keys Only', 'Atelier Brina', 'Yui Tachibana', 2024, 'primavera', 12, 12, 24, 78, ['Musica', 'Drammatico'], "Dopo un incidente il pianista Itsuki può suonare solo i tasti bianchi. Una violinista rumorosa decide che è più che sufficiente."],
  ['due-ruote-fino-a-capo', 'Due ruote fino al Capo', '岬まで二輪', 'Two Wheels to the Cape', 'Kumo Pictures', 'Nao Fujita', 2025, 'estate', 12, 12, 24, 70, ['Sport', 'Slice of life'], "Quattro amici, una bici a testa e 900 chilometri di costa prima che finisca l'estate. Nessuno di loro si è allenato."],
  ['te-delle-cinque-e-un-quarto', 'Il tè delle cinque e un quarto', '五時十五分のお茶', 'Quarter Past Five Tea', 'Studio Fanale', 'Sora Minase', 2023, 'autunno', 10, 10, 23, 58, ['Slice of life', 'Soprannaturale'], "Una sala da tè apre per quindici minuti al giorno, e chi entra può fare una sola domanda a chi non c'è più."],
  ['la-volpe-del-quarto-piano', 'La volpe del quarto piano', '四階の狐', 'The Fox on the Fourth Floor', 'Kumo Pictures', 'Yui Tachibana', 2026, 'estate', 12, 12, 23, 83, ['Commedia', 'Soprannaturale'], "Il nuovo coinquilino di Shun paga l'affitto in monete di trecento anni fa e perde pelo. Il contratto, però, è valido."],
  ['stazione-polare', 'Stazione Polare K', '極地基地K', 'Polar Station K', 'Forma Nera', 'Kei Arisawa', 2024, 'inverno', 13, 13, 24, 74, ['Mistero', 'Fantascienza'], "Otto ricercatori, una notte lunga quattro mesi e un nono posto apparecchiato ogni sera."],
  ['sottorete', 'Sottorete', 'ネット際', 'At the Net', 'Kumo Pictures', 'Nao Fujita', 2023, 'primavera', 25, 25, 24, 79, ['Sport', 'Commedia'], "La squadra di pallavolo più bassa del campionato ha un'idea precisa: far cadere la palla dove nessuno guarda."],
  ['orologiaio-di-sera', "L'orologiaio della sera", '夕暮れの時計師', 'The Evening Clockmaker', 'Atelier Brina', 'Ren Kisaragi', 2022, 'autunno', 12, 12, 24, 61, ['Fantasy', 'Mistero'], "Può aggiungere un'ora alla giornata di chiunque. Deve però toglierla a qualcun altro."],
  ['ombrelli-rossi', 'Mille ombrelli rossi', '千の赤い傘', 'A Thousand Red Umbrellas', 'Forma Nera', 'Mika Oshiro', 2025, 'primavera', 24, 24, 24, 90, ['Azione', 'Storico', 'Drammatico'], "Una compagnia di guardie del corpo riconoscibile da lontano: è proprio questo il punto. Chi le vede deve decidere se vale la pena attaccare."],
  ['ultimo-avamposto', "L'ultimo avamposto", '最後の前哨', 'Last Outpost', 'Forma Nera', 'Daichi Hoshino', 2026, 'primavera', 24, 24, 24, 87, ['Fantascienza', 'Azione', 'Mecha'], "La guerra è finita da otto anni, ma nessuno ha avvisato la stazione Meridiana. Quando arriva il messaggio, qualcuno decide di non leggerlo."],
  ['mercato-di-mezzanotte', 'Mercato di mezzanotte', '真夜中の市場', 'Midnight Market', 'Studio Fanale', 'Sora Minase', 2026, 'autunno', 24, 11, 24, 91, ['Fantasy', 'Commedia', 'Avventura'], "Al mercato di mezzanotte si paga in ricordi. Kaya ha perso il resto di un acquisto che non ricorda di aver fatto."],
  ['settimo-binario-ritorno', 'Settimo binario: il ritorno', '七番ホーム 帰還', 'Platform Seven: The Return', 'Atelier Brina', 'Mika Oshiro', 2027, 'inverno', 12, 0, 24, 66, ['Mistero', 'Drammatico'], "Aoi riceve un oggetto smarrito con il proprio nome sopra."],
];
const NEXT: Record<string, number> = { 'linea-9-per-il-mare': 1, 'officina-orione': 3, 'la-serra-sul-tetto': 0, 'mercato-di-mezzanotte': 5 };
const LINKS: [string, string, 'seguito' | 'prequel' | 'spin_off' | 'stesso_universo'][] = [
  ['settimo-binario', 'settimo-binario-ritorno', 'seguito'], ['settimo-binario-ritorno', 'settimo-binario', 'prequel'],
  ['linea-9-per-il-mare', 'settimo-binario', 'stesso_universo'], ['settimo-binario', 'linea-9-per-il-mare', 'stesso_universo'],
  ['il-custode-delle-maree', 'balena-di-nuvole', 'spin_off'], ['balena-di-nuvole', 'il-custode-delle-maree', 'stesso_universo'],
];
const PEOPLE = ['giulia_demo', 'marco_k', 'ele_notte', 'tommi', 'saretta', 'luca_99', 'nora_v', 'pietro_g', 'amaya', 'fede_r', 'vale_mare', 'dario_b', 'ire_c'];

/** Generatore ripetibile: a ogni avvio da zero gli stessi dati. */
const random = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);

export async function seedDemo(db: Db) {
  const [n] = await db.select({ n: count() }).from(anime);
  if (n!.n > 0) return;
  const rnd = random(7);
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await db.transaction(async (tx) => {
    const shows = await tx.insert(anime).values(SHOWS.map(([slug, title, titleOriginal, titleInternational, studio, author, year, season, episodes, aired, minutes, popularity, genres, overview]) => ({
      slug, title, titleOriginal, titleInternational, studio, author, year, season, episodes, aired, minutes, popularity, genres, overview,
      source: 'demo', sourceId: slug, art: slug,
      airing: aired === 0 ? 'annunciato' as const : aired < episodes ? 'in_corso' as const : 'concluso' as const,
      nextEpisodeOn: slug in NEXT ? addDays(today(), NEXT[slug]!) : null,
    }))).returning();
    const id = new Map(shows.map((s) => [s.slug, s.id]));
    await tx.insert(relations).values(LINKS.map(([a, b, kind]) => ({ animeId: id.get(a)!, relatedId: id.get(b)!, kind })));

    const people = await tx.insert(users).values(PEOPLE.map((username, i) => ({
      username, email: `${username}@example.com`, passwordHash, avatar: i % 6, createdAt: new Date(Date.now() - (120 - i * 3) * 864e5),
      role: username === 'giulia_demo' ? 'admin' as const : 'user' as const,
      bio: username === 'giulia_demo' ? 'Account dimostrativo. Storie lente, treni e finali aperti.' : '',
    }))).returning();
    const who = new Map(people.map((p) => [p.username, p.id]));
    const me = who.get('giulia_demo')!;

    const entries: (typeof library.$inferInsert)[] = [];
    const log: (typeof watchLog.$inferInsert)[] = [];
    const add = (userId: string, s: Anime, status: ListStatus, progress: number, rating: number | null, favorite: boolean, hours: number) => {
      entries.push({ userId, animeId: s.id, status, progress, rating, favorite, updatedAt: hoursAgo(hours) });
      for (let e = 1; e <= progress; e++) log.push({ userId, animeId: s.id, episode: e, watchedAt: hoursAgo(hours + (progress - e) * 26) });
    };
    const mine: [string, ListStatus, number, number | null, boolean, number][] = [
      ['linea-9-per-il-mare', 'in_visione', 6, 9, true, 5], ['officina-orione', 'in_visione', 8, null, false, 30], ['mercato-di-mezzanotte', 'in_visione', 3, 8, false, 52],
      ['settimo-binario', 'completato', 12, 9, true, 300], ['tasti-bianchi', 'completato', 12, 8, false, 700], ['te-delle-cinque-e-un-quarto', 'completato', 10, 9, false, 1200],
      ['stazione-polare', 'da_vedere', 0, null, false, 90], ['sottorete', 'abbandonato', 4, 5, false, 2000],
    ];
    for (const [slug, ...r] of mine) add(me, shows.find((s) => s.slug === slug)!, ...r);
    for (const p of people.slice(1)) {
      for (const s of shows) {
        if (s.aired === 0 || rnd() < 0.12) continue;
        const done = s.airing === 'concluso' && rnd() < 0.8;
        const progress = done ? s.episodes : Math.max(1, Math.round(s.aired * (0.4 + rnd() * 0.6)));
        const rating = Math.min(10, Math.max(4, Math.round(6 + (s.popularity - 60) / 18 + rnd() * 2.6)));
        add(p.id, s, done || progress === s.episodes ? 'completato' : 'in_visione', progress, rating, rating >= 9 && rnd() < 0.5, 10 + rnd() * 900);
      }
    }
    await tx.insert(library).values(entries);
    await tx.insert(watchLog).values(log);

    const say = async (slug: string, episode: number, name: string, body: string, h: number, parentId?: string) => {
      const [p] = await tx.insert(posts).values({ animeId: id.get(slug)!, episode, userId: who.get(name)!, body, createdAt: hoursAgo(h), parentId }).returning();
      return p!.id;
    };
    const a = await say('linea-9-per-il-mare', 6, 'ele_notte', "La scena in galleria, tutta senza musica, vale l'episodio. Si sente solo il treno.", 20);
    await say('linea-9-per-il-mare', 6, 'giulia_demo', 'E il riflesso nel finestrino: ci sono sei passeggeri, ma i posti occupati sono cinque.', 18, a);
    await say('linea-9-per-il-mare', 6, 'tommi', "Riguardato subito dopo l'episodio 1: il controllore lo dice già lì.", 9, a);
    await say('linea-9-per-il-mare', 5, 'nora_v', 'Finalmente un episodio sul fratello. Mi mancava capire perché scende sempre una fermata prima.', 60);
    await say('linea-9-per-il-mare', 7, 'marco_k', 'Non mi aspettavo che fosse proprio lei a scrivere le lettere.', 14);
    await say('linea-9-per-il-mare', 7, 'amaya', 'La fermata senza nome è quella di Settimo binario, ne sono sicura.', 12);
    await say('linea-9-per-il-mare', 8, 'saretta', 'Ho dovuto mettere in pausa due volte.', 7);
    await say('linea-9-per-il-mare', 0, 'fede_r', 'Si può iniziare senza aver visto Settimo binario?', 44);
    await say('linea-9-per-il-mare', 0, 'vale_mare', "Sì, senza problemi. Se poi lo recuperi, noterai qualche dettaglio in più.", 41);
    await say('officina-orione', 8, 'luca_99', "L'animazione dell'attracco è pulitissima, si capisce sempre dove sono i pezzi.", 28);
    await say('officina-orione', 9, 'pietro_g', 'Adesso la numero 77 ha tutto un altro senso.', 16);
    await say('officina-orione', 10, 'dario_b', 'Chi ha sabotato il generatore? Secondo me nessuna delle tre.', 4);
    await say('mercato-di-mezzanotte', 2, 'ire_c', 'Il venditore di odori è il mio preferito.', 70);
    await say('mercato-di-mezzanotte', 6, 'marco_k', 'Rivedete il cartello del primo episodio.', 33);
    await say('la-volpe-del-quarto-piano', 0, 'saretta', 'Cercavo qualcosa di leggero da guardare la sera: promosso.', 26);
    await say('ombrelli-rossi', 0, 'dario_b', 'Quanto pesa la parte storica? Vorrei più azione che politica.', 38);
    const spam = await say('ombrelli-rossi', 0, 'pietro_g', 'Nel finale muore il capitano, così vi risparmio tempo.', 36);
    await tx.insert(reports).values({ reporterId: who.get('nora_v')!, postId: spam, reason: 'spoiler' });

    const review = (slug: string, name: string, episodesSeen: number, body: string, h: number, spoiler = false) => ({ animeId: id.get(slug)!, userId: who.get(name)!, episodesSeen, body, spoiler, createdAt: hoursAgo(h) });
    await tx.insert(reviews).values([
      review('linea-9-per-il-mare', 'ele_notte', 8, 'Lento nel modo giusto. Ogni episodio è una tratta con un inizio e una fine, ma le storie si incastrano. Se cercate risposte subito, qui bisogna avere pazienza.', 30),
      review('linea-9-per-il-mare', 'luca_99', 9, 'Dal settimo episodio cambia tutto: la scoperta sulle lettere rimette in ordine anche le scene che sembravano di passaggio.', 22, true),
      review('settimo-binario', 'giulia_demo', 12, 'Dodici episodi, nessuno di troppo. Il finale lascia una domanda aperta, ma è quella giusta. Da vedere con le cuffie.', 280),
      review('officina-orione', 'vale_mare', 9, 'Tre protagoniste che litigano sul lavoro come persone vere. La fantascienza resta sullo sfondo, ed è meglio così.', 50),
      review('ombrelli-rossi', 'tommi', 24, 'I combattimenti sono leggibili e hanno sempre una conseguenza. La parte centrale rallenta, poi recupera.', 120),
      review('il-custode-delle-maree', 'amaya', 24, 'Visivamente splendido, con qualche spiegazione di troppo verso la fine. Il fondale marino vuoto resta impresso.', 200),
    ]);
  });
}
