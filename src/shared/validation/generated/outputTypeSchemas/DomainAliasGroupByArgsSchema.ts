import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereInputSchema } from '../inputTypeSchemas/DomainAliasWhereInputSchema'
import { DomainAliasOrderByWithAggregationInputSchema } from '../inputTypeSchemas/DomainAliasOrderByWithAggregationInputSchema'
import { DomainAliasScalarFieldEnumSchema } from '../inputTypeSchemas/DomainAliasScalarFieldEnumSchema'
import { DomainAliasScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/DomainAliasScalarWhereWithAggregatesInputSchema'

export const DomainAliasGroupByArgsSchema: z.ZodType<Prisma.DomainAliasGroupByArgs> = z.object({
  where: DomainAliasWhereInputSchema.optional(), 
  orderBy: z.union([ DomainAliasOrderByWithAggregationInputSchema.array(), DomainAliasOrderByWithAggregationInputSchema ]).optional(),
  by: DomainAliasScalarFieldEnumSchema.array(), 
  having: DomainAliasScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default DomainAliasGroupByArgsSchema;
