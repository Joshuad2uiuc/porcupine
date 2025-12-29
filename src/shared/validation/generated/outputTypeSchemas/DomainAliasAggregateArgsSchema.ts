import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereInputSchema } from '../inputTypeSchemas/DomainAliasWhereInputSchema'
import { DomainAliasOrderByWithRelationInputSchema } from '../inputTypeSchemas/DomainAliasOrderByWithRelationInputSchema'
import { DomainAliasWhereUniqueInputSchema } from '../inputTypeSchemas/DomainAliasWhereUniqueInputSchema'

export const DomainAliasAggregateArgsSchema: z.ZodType<Prisma.DomainAliasAggregateArgs> = z.object({
  where: DomainAliasWhereInputSchema.optional(), 
  orderBy: z.union([ DomainAliasOrderByWithRelationInputSchema.array(), DomainAliasOrderByWithRelationInputSchema ]).optional(),
  cursor: DomainAliasWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default DomainAliasAggregateArgsSchema;
