import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenUpdateManyMutationInputSchema } from '../inputTypeSchemas/MagicLinkTokenUpdateManyMutationInputSchema'
import { MagicLinkTokenUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/MagicLinkTokenUncheckedUpdateManyInputSchema'
import { MagicLinkTokenWhereInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereInputSchema'

export const MagicLinkTokenUpdateManyArgsSchema: z.ZodType<Prisma.MagicLinkTokenUpdateManyArgs> = z.object({
  data: z.union([ MagicLinkTokenUpdateManyMutationInputSchema, MagicLinkTokenUncheckedUpdateManyInputSchema ]),
  where: MagicLinkTokenWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default MagicLinkTokenUpdateManyArgsSchema;
