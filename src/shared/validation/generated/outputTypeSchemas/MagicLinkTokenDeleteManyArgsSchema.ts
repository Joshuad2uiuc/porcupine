import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereInputSchema'

export const MagicLinkTokenDeleteManyArgsSchema: z.ZodType<Prisma.MagicLinkTokenDeleteManyArgs> = z.object({
  where: MagicLinkTokenWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default MagicLinkTokenDeleteManyArgsSchema;
