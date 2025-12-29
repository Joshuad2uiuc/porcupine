import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereInputSchema'
import { MagicLinkTokenOrderByWithRelationInputSchema } from '../inputTypeSchemas/MagicLinkTokenOrderByWithRelationInputSchema'
import { MagicLinkTokenWhereUniqueInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereUniqueInputSchema'

export const MagicLinkTokenAggregateArgsSchema: z.ZodType<Prisma.MagicLinkTokenAggregateArgs> = z.object({
  where: MagicLinkTokenWhereInputSchema.optional(), 
  orderBy: z.union([ MagicLinkTokenOrderByWithRelationInputSchema.array(), MagicLinkTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: MagicLinkTokenWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default MagicLinkTokenAggregateArgsSchema;
