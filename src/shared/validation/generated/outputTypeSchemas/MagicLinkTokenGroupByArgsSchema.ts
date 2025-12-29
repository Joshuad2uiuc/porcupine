import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereInputSchema'
import { MagicLinkTokenOrderByWithAggregationInputSchema } from '../inputTypeSchemas/MagicLinkTokenOrderByWithAggregationInputSchema'
import { MagicLinkTokenScalarFieldEnumSchema } from '../inputTypeSchemas/MagicLinkTokenScalarFieldEnumSchema'
import { MagicLinkTokenScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/MagicLinkTokenScalarWhereWithAggregatesInputSchema'

export const MagicLinkTokenGroupByArgsSchema: z.ZodType<Prisma.MagicLinkTokenGroupByArgs> = z.object({
  where: MagicLinkTokenWhereInputSchema.optional(), 
  orderBy: z.union([ MagicLinkTokenOrderByWithAggregationInputSchema.array(), MagicLinkTokenOrderByWithAggregationInputSchema ]).optional(),
  by: MagicLinkTokenScalarFieldEnumSchema.array(), 
  having: MagicLinkTokenScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default MagicLinkTokenGroupByArgsSchema;
