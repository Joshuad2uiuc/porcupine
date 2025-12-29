import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenCreateManyInputSchema } from '../inputTypeSchemas/MagicLinkTokenCreateManyInputSchema'

export const MagicLinkTokenCreateManyArgsSchema: z.ZodType<Prisma.MagicLinkTokenCreateManyArgs> = z.object({
  data: z.union([ MagicLinkTokenCreateManyInputSchema, MagicLinkTokenCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default MagicLinkTokenCreateManyArgsSchema;
