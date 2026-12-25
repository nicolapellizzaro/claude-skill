import type { Anime, ListStatus } from '@/db/schema';

export const STATUS: Record<ListStatus, string> = {
  in_visione: 'In visione', da_vedere: 'Da vedere', completato: 'Completati', abbandonato: 'Abbandonati',
};
export const STATUS_ONE: Record<ListStatus, string> = {
  in_visione: 'In visione', da_vedere: 'Da vedere', completato: 'Completato', abbandonato: 'Abbandonato',
};
export const AIRING: Record<Anime['airing'], string> = {
  annunciato: 'Annunciato', in_corso: 'In corso', concluso: 'Concluso', cancellato: 'Cancellato',
};
export const SEASONS = { inverno: 'Inverno', primavera: 'Primavera', estate: 'Estate', autunno: 'Autunno' } as const;
export const RELATION = {
  seguito: 'Seguito', prequel: 'Prequel', spin_off: 'Spin-off', stesso_universo: 'Stesso universo',
} as const;
export const REASON = {
  spoiler: 'Spoiler', offensivo: 'Contenuto offensivo', spam: 'Spam o pubblicità', altro: 'Altro',
} as const;

const TZ = 'Europe/Rome';
const day = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ });
const short = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ });
const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });

/** Data di oggi in Italia, come AAAA-MM-GG. */
export const today = () => isoDay.format(new Date());
export const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export function airDay(iso: string) {
  if (iso === today()) return 'oggi';
  if (iso === addDays(today(), 1)) return 'domani';
  return day.format(new Date(`${iso}T12:00:00Z`));
}
export const shortDate = (d: Date) => short.format(d);

export function ago(d: Date) {
  const m = Math.floor((Date.now() - d.getTime()) / 60_000);
  if (m < 1) return 'adesso';
  if (m < 60) return `${m} min fa`;
  if (m < 1440) return m < 120 ? "un'ora fa" : `${Math.floor(m / 60)} ore fa`;
  if (m < 10_080) return m < 2880 ? 'ieri' : `${Math.floor(m / 1440)} giorni fa`;
  return shortDate(d);
}
export const count = (n: number, one: string, many: string) => `${n.toLocaleString('it-IT')} ${n === 1 ? one : many}`;
export const score = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
