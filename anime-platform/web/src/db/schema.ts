import { sql } from 'drizzle-orm';
import {
  boolean, check, date, index, integer, jsonb, pgEnum, pgTable, primaryKey, real, serial, smallint, text, timestamp, uniqueIndex, uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

const at = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();

export const role = pgEnum('role', ['user', 'moderator', 'admin']);
export const season = pgEnum('season', ['inverno', 'primavera', 'estate', 'autunno']);
export const airing = pgEnum('airing', ['annunciato', 'in_corso', 'concluso', 'cancellato']);
export const listStatus = pgEnum('list_status', ['da_vedere', 'in_visione', 'completato', 'abbandonato']);
export const relationKind = pgEnum('relation_kind', ['seguito', 'prequel', 'spin_off', 'stesso_universo']);
export const reportReason = pgEnum('report_reason', ['spoiler', 'offensivo', 'spam', 'altro']);
export const reportStatus = pgEnum('report_status', ['aperta', 'accolta', 'respinta']);
/** visibile; coperto = in attesa di un moderatore; rimosso = decisione presa. */
export const visibility = pgEnum('visibility', ['visibile', 'coperto', 'rimosso']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: role('role').notNull().default('user'),
  bio: text('bio').notNull().default(''),
  avatar: smallint('avatar').notNull().default(0),
  isPublic: boolean('is_public').notNull().default(true),
  suspended: boolean('suspended').notNull().default(false),
  createdAt: at('created_at'),
});

/** Nel database c'è solo l'impronta del token: chi legge la tabella non può entrare negli account. */
export const sessions = pgTable('sessions', {
  tokenHash: text('token_hash').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}, (t) => [index('sessions_user').on(t.userId)]);

export const attempts = pgTable('attempts', {
  id: serial('id').primaryKey(),
  key: text('key').notNull(),
  at: at('at'),
}, (t) => [index('attempts_key').on(t.key, t.at)]);

export const anime = pgTable('anime', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  source: text('source').notNull(), // 'demo' | 'tmdb'
  /** Identificativo nella fonte, es. "tv:123". L'id interno resta nostro, così la fonte si può cambiare. */
  sourceId: text('source_id'),
  title: text('title').notNull(),
  titleOriginal: text('title_original'),
  titleInternational: text('title_international'),
  overview: text('overview').notNull().default(''),
  author: text('author'),
  studio: text('studio'),
  year: integer('year'),
  season: season('season'),
  airing: airing('airing').notNull(),
  episodes: integer('episodes').notNull().default(1),
  aired: integer('aired').notNull().default(0),
  seasons: integer('seasons').notNull().default(1),
  minutes: integer('minutes'),
  nextEpisodeOn: date('next_episode_on'),
  genres: text('genres').array().notNull().default(sql`'{}'::text[]`),
  popularity: real('popularity').notNull().default(0),
  posterUrl: text('poster_url'),
  backdropUrl: text('backdrop_url'),
  /** Chiave dell'illustrazione originale, solo per i dati dimostrativi. */
  art: text('art'),
  trailerUrl: text('trailer_url'),
  providers: jsonb('providers').$type<string[]>().notNull().default([]),
  providersUrl: text('providers_url'),
  /** Corretto a mano: l'importazione aggiorna solo episodi, date, popolarità e disponibilità. */
  edited: boolean('edited').notNull().default(false),
  updatedAt: at('updated_at'),
}, (t) => [
  uniqueIndex('anime_source').on(t.source, t.sourceId),
  index('anime_genres').using('gin', t.genres),
  index('anime_year').on(t.year, t.season),
  index('anime_popularity').on(t.popularity),
]);

export const relations = pgTable('relations', {
  animeId: integer('anime_id').notNull().references(() => anime.id, { onDelete: 'cascade' }),
  relatedId: integer('related_id').notNull().references(() => anime.id, { onDelete: 'cascade' }),
  kind: relationKind('kind').notNull(),
}, (t) => [primaryKey({ columns: [t.animeId, t.relatedId] })]);

export const library = pgTable('library', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  animeId: integer('anime_id').notNull().references(() => anime.id, { onDelete: 'cascade' }),
  status: listStatus('status').notNull(),
  progress: integer('progress').notNull().default(0),
  rating: smallint('rating'),
  favorite: boolean('favorite').notNull().default(false),
  updatedAt: at('updated_at'),
}, (t) => [
  primaryKey({ columns: [t.userId, t.animeId] }),
  index('library_anime').on(t.animeId),
  check('rating_range', sql`${t.rating} between 1 and 10`),
  check('progress_positive', sql`${t.progress} >= 0`),
]);

export const watchLog = pgTable('watch_log', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  animeId: integer('anime_id').notNull().references(() => anime.id, { onDelete: 'cascade' }),
  episode: integer('episode').notNull(),
  watchedAt: at('watched_at'),
}, (t) => [primaryKey({ columns: [t.userId, t.animeId, t.episode] }), index('watch_log_time').on(t.userId, t.watchedAt)]);

export const reviews = pgTable('reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  animeId: integer('anime_id').notNull().references(() => anime.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  spoiler: boolean('spoiler').notNull().default(false),
  episodesSeen: integer('episodes_seen').notNull(),
  visibility: visibility('visibility').notNull().default('visibile'),
  createdAt: at('created_at'),
}, (t) => [uniqueIndex('reviews_one').on(t.userId, t.animeId), index('reviews_anime').on(t.animeId)]);

/** episode = 0 è la sezione "senza spoiler" della serie. */
export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  animeId: integer('anime_id').notNull().references(() => anime.id, { onDelete: 'cascade' }),
  episode: integer('episode').notNull(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  parentId: uuid('parent_id').references((): AnyPgColumn => posts.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  visibility: visibility('visibility').notNull().default('visibile'),
  createdAt: at('created_at'),
}, (t) => [index('posts_place').on(t.animeId, t.episode, t.createdAt), index('posts_time').on(t.createdAt)]);

export const reports = pgTable('reports', {
  id: uuid('id').primaryKey().defaultRandom(),
  reporterId: uuid('reporter_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  postId: uuid('post_id').references(() => posts.id, { onDelete: 'cascade' }),
  reviewId: uuid('review_id').references(() => reviews.id, { onDelete: 'cascade' }),
  reason: reportReason('reason').notNull(),
  status: reportStatus('status').notNull().default('aperta'),
  createdAt: at('created_at'),
}, (t) => [
  uniqueIndex('reports_post_once').on(t.reporterId, t.postId),
  uniqueIndex('reports_review_once').on(t.reporterId, t.reviewId),
  index('reports_status').on(t.status),
  check('one_target', sql`num_nonnulls(${t.postId}, ${t.reviewId}) = 1`),
]);

export const dismissed = pgTable('dismissed', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  animeId: integer('anime_id').notNull().references(() => anime.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.userId, t.animeId] })]);

export type User = typeof users.$inferSelect;
export type Anime = typeof anime.$inferSelect;
export type LibraryEntry = typeof library.$inferSelect;
export type ListStatus = LibraryEntry['status'];
