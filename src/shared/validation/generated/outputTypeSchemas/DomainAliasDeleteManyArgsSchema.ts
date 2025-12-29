import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereInputSchema } from '../inputTypeSchemas/DomainAliasWhereInputSchema'

export const DomainAliasDeleteManyArgsSchema: z.ZodType<Prisma.DomainAliasDeleteManyArgs> = z.object({
  where: DomainAliasWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default DomainAliasDeleteManyArgsSchema;
