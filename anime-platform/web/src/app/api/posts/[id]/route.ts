import type { z } from 'zod';
import { deletePost } from '@/server/community';
import { endpoint, uuidOr404 } from '@/server/http';

export const DELETE = endpoint<'user', z.ZodUndefined, { id: string }>({
  access: 'user',
  run: ({ user, params }) => deletePost(user, uuidOr404(params.id)),
});
