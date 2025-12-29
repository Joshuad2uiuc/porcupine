import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasUpdateInputSchema } from '../inputTypeSchemas/DomainAliasUpdateInputSchema'
import { DomainAliasUncheckedUpdateInputSchema } from '../inputTypeSchemas/DomainAliasUncheckedUpdateInputSchema'
import { DomainAliasWhereUniqueInputSchema } from '../inputTypeSchemas/DomainAliasWhereUniqueInputSchema'

export const DomainAliasUpdateArgsSchema: z.ZodType<Omit<Prisma.DomainAliasUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ DomainAliasUpdateInputSchema, DomainAliasUncheckedUpdateInputSchema ]),
  where: DomainAliasWhereUniqueInputSchema, 
}).strict();

export default DomainAliasUpdateArgsSchema;
