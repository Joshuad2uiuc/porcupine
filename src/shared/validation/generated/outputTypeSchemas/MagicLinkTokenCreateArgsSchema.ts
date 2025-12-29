import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenCreateInputSchema } from '../inputTypeSchemas/MagicLinkTokenCreateInputSchema'
import { MagicLinkTokenUncheckedCreateInputSchema } from '../inputTypeSchemas/MagicLinkTokenUncheckedCreateInputSchema'

export const MagicLinkTokenCreateArgsSchema: z.ZodType<Omit<Prisma.MagicLinkTokenCreateArgs, "select">> = z.object({
  data: z.union([ MagicLinkTokenCreateInputSchema, MagicLinkTokenUncheckedCreateInputSchema ]),
}).strict();

export default MagicLinkTokenCreateArgsSchema;
