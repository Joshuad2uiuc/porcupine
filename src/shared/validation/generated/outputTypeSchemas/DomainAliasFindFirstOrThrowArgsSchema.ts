import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereInputSchema } from '../inputTypeSchemas/DomainAliasWhereInputSchema'
import { DomainAliasOrderByWithRelationInputSchema } from '../inputTypeSchemas/DomainAliasOrderByWithRelationInputSchema'
import { DomainAliasWhereUniqueInputSchema } from '../inputTypeSchemas/DomainAliasWhereUniqueInputSchema'
import { DomainAliasScalarFieldEnumSchema } from '../inputTypeSchemas/DomainAliasScalarFieldEnumSchema'

export const DomainAliasFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.DomainAliasFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: DomainAliasWhereInputSchema.optional(), 
  orderBy: z.union([ DomainAliasOrderByWithRelationInputSchema.array(), DomainAliasOrderByWithRelationInputSchema ]).optional(),
  cursor: DomainAliasWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ DomainAliasScalarFieldEnumSchema, DomainAliasScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default DomainAliasFindFirstOrThrowArgsSchema;
