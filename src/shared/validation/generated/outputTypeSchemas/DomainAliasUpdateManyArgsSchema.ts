import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasUpdateManyMutationInputSchema } from '../inputTypeSchemas/DomainAliasUpdateManyMutationInputSchema'
import { DomainAliasUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/DomainAliasUncheckedUpdateManyInputSchema'
import { DomainAliasWhereInputSchema } from '../inputTypeSchemas/DomainAliasWhereInputSchema'

export const DomainAliasUpdateManyArgsSchema: z.ZodType<Prisma.DomainAliasUpdateManyArgs> = z.object({
  data: z.union([ DomainAliasUpdateManyMutationInputSchema, DomainAliasUncheckedUpdateManyInputSchema ]),
  where: DomainAliasWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default DomainAliasUpdateManyArgsSchema;
