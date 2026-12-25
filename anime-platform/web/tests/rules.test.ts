import { describe, expect, it } from 'vitest';
import { canSee, nextEntry, publicAverage, recommend, taste, type Candidate, type Seen } from '@/lib/rules';

const ended = { episodes: 12, aired: 12, airing: 'concluso' };
const running = { episodes: 12, aired: 8, airing: 'in_corso' };

describe('spoiler', () => {
  it('mostra solo gli episodi già segnati', () => {
    expect([0, 5, 6, 7].map((e) => canSee(e, 6))).toEqual([true, true, true, false]);
  });
});
describe('media', () => {
  it('resta nascosta sotto i 10 voti', () => {
    expect(publicAverage(9, 9)).toBeNull();
    expect(publicAverage(9, 10)).toBe(9);
  });
});
describe('stato e avanzamento', () => {
  it("segna in visione dal primo episodio e completato all'ultimo", () => {
    expect(nextEntry(null, ended, { progress: 1 })).toEqual({ status: 'in_visione', progress: 1 });
    expect(nextEntry({ status: 'in_visione', progress: 11 }, ended, { progress: 12 })).toEqual({ status: 'completato', progress: 12 });
  });
  it('non completa una serie in corso e non supera gli episodi usciti', () => {
    expect(nextEntry(null, running, { progress: 99 })).toEqual({ status: 'in_visione', progress: 8 });
    expect(() => nextEntry(null, running, { status: 'completato' })).toThrow();
  });
  it('conserva l\'abbandono e riapre una serie completata se si torna indietro', () => {
    expect(nextEntry({ status: 'abbandonato', progress: 3 }, ended, { progress: 4 }).status).toBe('abbandonato');
    expect(nextEntry({ status: 'completato', progress: 12 }, ended, { progress: 5 })).toEqual({ status: 'in_visione', progress: 5 });
    expect(nextEntry({ status: 'completato', progress: 12 }, ended, { progress: 0 }).status).toBe('da_vedere');
  });
  it('completare porta all\'ultimo episodio, zero resta zero', () => {
    expect(nextEntry(null, ended, { status: 'completato' }).progress).toBe(12);
    expect(nextEntry(null, ended, { progress: -4 })).toEqual({ status: 'da_vedere', progress: 0 });
  });
});

const c = (id: number, genres: string[], o: Partial<Candidate> = {}): Candidate => ({ id, title: `T${id}`, genres, studio: null, episodes: 12, popularity: 10, relatedTo: [], ...o });
const s = (x: Candidate, o: Partial<Seen> = {}): Seen => ({ ...x, status: 'completato', rating: null, favorite: false, ...o });

describe('consigli', () => {
  it('preferisce i generi votati bene ed evita quelli abbandonati', () => {
    const out = recommend([c(1, ['Mistero']), c(2, ['Sport'])], [s(c(8, ['Mistero']), { rating: 9 }), s(c(9, ['Sport']), { status: 'abbandonato' })]);
    expect(out.map((x) => x.id)).toEqual([1, 2]);
    expect(out[0]!.reason).toBe('Perché ti piace il genere Mistero');
  });
  it('spiega il legame con un\'opera amata', () => {
    const out = recommend([c(1, ['Altro'], { relatedTo: [8] })], [s(c(8, ['Mistero']), { favorite: true, status: 'in_visione' })]);
    expect(out[0]!.reason).toBe('Perché hai amato T8');
  });
  it('non ripropone ciò che è già in lista e senza storia usa le tendenze', () => {
    expect(recommend([c(1, ['A'])], [s(c(1, ['A']))])).toEqual([]);
    const out = recommend([c(1, ['A'], { popularity: 1 }), c(2, ['B'], { popularity: 50 })], []);
    expect(out[0]).toMatchObject({ id: 2, reason: 'Tra i più seguiti in questo momento' });
  });
  it('traduce i voti in gradimento', () => {
    expect(taste({ status: 'completato', rating: 10, favorite: false })).toBe(1);
    expect(taste({ status: 'completato', rating: 1, favorite: false })).toBe(-1);
    expect(taste({ status: 'abbandonato', rating: null, favorite: false })).toBeLessThan(0);
  });
});
