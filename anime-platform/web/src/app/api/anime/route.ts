import { parseFilters, search } from '@/server/catalog';
import { endpoint } from '@/server/http';

export const GET = endpoint({
  access: 'public',
  run: ({ req }) => search(parseFilters(Object.fromEntries(new URL(req.url).searchParams))),
});
