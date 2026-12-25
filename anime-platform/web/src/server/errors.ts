/** Errore previsto: il messaggio è scritto per chi usa il sito. */
export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
export const notFound = (what = 'Contenuto') => new AppError(404, `${what} non trovato.`);
