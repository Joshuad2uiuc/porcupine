import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const MagicLinkTokenUncheckedCreateInputSchema: z.ZodType<Prisma.MagicLinkTokenUncheckedCreateInput> = z.object({
  id: z.string().optional(),
  email: z.string(),
  tokenHash: z.string(),
  createdAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date(),
  usedAt: z.coerce.date().optional().nullable(),
}).strict();

export default MagicLinkTokenUncheckedCreateInputSchema;
