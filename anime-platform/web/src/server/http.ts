import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { User } from '@/db/schema';
import { AppError } from './errors';
import { currentUser } from './session';

type Access = 'public' | 'user' | 'moderator' | 'admin';
type Ctx<P> = { params: Promise<P> };
type Args<B, P, A extends Access> = { body: B; params: P; req: Request; user: A extends 'public' ? User | null : User };

/** Rifiuta le scritture partite da altri siti. Si aggiunge al cookie SameSite. */
function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  return !!origin && URL.canParse(origin) && new URL(origin).host === req.headers.get('host');
}

/** Ogni endpoint passa da qui: origine, permessi, validazione ed errori sono gestiti in un solo punto. */
export function endpoint<A extends Access, S extends z.ZodType = z.ZodUndefined, P = Record<string, never>>(
  o: { access: A; body?: S; run: (a: Args<z.infer<S>, P, A>) => Promise<unknown> },
) {
  return async (req: Request, ctx: Ctx<P>) => {
    try {
      if (req.method !== 'GET' && !sameOrigin(req)) throw new AppError(403, 'Richiesta non valida.');
      const user = await currentUser();
      if (o.access !== 'public') {
        if (!user) throw new AppError(401, 'Accedi per continuare.');
        const allowed = { user: true, moderator: user.role !== 'user', admin: user.role === 'admin' }[o.access as Exclude<Access, 'public'>];
        if (!allowed) throw new AppError(403, 'Non hai i permessi per questa azione.');
      }
      let body: unknown;
      if (o.body) {
        const parsed = o.body.safeParse(await req.json().catch(() => null));
        if (!parsed.success) throw new AppError(400, parsed.error.issues[0]?.message ?? 'Dati non validi.');
        body = parsed.data;
      }
      const params = await ctx.params;
      if (typeof params === 'object' && params && 'id' in params && !/^[0-9a-f-]{1,36}$/.test(String(params.id))) throw new AppError(404, 'Non trovato.');
      const out = await o.run({ body, params, req, user } as Args<z.infer<S>, P, A>);
      return NextResponse.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof AppError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: 'Qualcosa non ha funzionato. Riprova.' }, { status: 500 });
    }
  };
}
export const clientIp = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'locale';
export const uuidOr404 = (id: string) => {
  if (!z.uuid().safeParse(id).success) throw new AppError(404, 'Non trovato.');
  return id;
};
export const intOr404 = (id: string) => {
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 31 - 1) throw new AppError(404, 'Non trovato.');
  return n;
};
