import { z } from 'zod';
import type { Prisma } from '@prisma/client';

export const MagicLinkTokenSelectSchema: z.ZodType<Prisma.MagicLinkTokenSelect> = z.object({
  id: z.boolean().optional(),
  email: z.boolean().optional(),
  tokenHash: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  expiresAt: z.boolean().optional(),
  usedAt: z.boolean().optional(),
}).strict()

export default MagicLinkTokenSelectSchema;
