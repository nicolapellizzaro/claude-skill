import { z } from 'zod';
import { reportReason } from '@/db/schema';
import { limit } from '@/server/auth';
import { report } from '@/server/community';
import { endpoint } from '@/server/http';

const reason = z.enum(reportReason.enumValues);
export const POST = endpoint({
  access: 'user',
  body: z.union([z.strictObject({ postId: z.uuid(), reason }), z.strictObject({ reviewId: z.uuid(), reason })]),
  async run({ user, body: { reason: why, ...target } }) {
    await limit(`segnalazione:${user.id}`, 30, 60);
    await report(user, target, why);
  },
});
