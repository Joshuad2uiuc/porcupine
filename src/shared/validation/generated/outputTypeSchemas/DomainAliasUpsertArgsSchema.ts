import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereUniqueInputSchema } from '../inputTypeSchemas/DomainAliasWhereUniqueInputSchema'
import { DomainAliasCreateInputSchema } from '../inputTypeSchemas/DomainAliasCreateInputSchema'
import { DomainAliasUncheckedCreateInputSchema } from '../inputTypeSchemas/DomainAliasUncheckedCreateInputSchema'
import { DomainAliasUpdateInputSchema } from '../inputTypeSchemas/DomainAliasUpdateInputSchema'
import { DomainAliasUncheckedUpdateInputSchema } from '../inputTypeSchemas/DomainAliasUncheckedUpdateInputSchema'

export const DomainAliasUpsertArgsSchema: z.ZodType<Omit<Prisma.DomainAliasUpsertArgs, "select" | "include">> = z.object({
  where: DomainAliasWhereUniqueInputSchema, 
  create: z.union([ DomainAliasCreateInputSchema, DomainAliasUncheckedCreateInputSchema ]),
  update: z.union([ DomainAliasUpdateInputSchema, DomainAliasUncheckedUpdateInputSchema ]),
}).strict();

export default DomainAliasUpsertArgsSchema;
