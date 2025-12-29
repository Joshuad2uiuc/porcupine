import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasCreateManyInputSchema } from '../inputTypeSchemas/DomainAliasCreateManyInputSchema'

export const DomainAliasCreateManyArgsSchema: z.ZodType<Prisma.DomainAliasCreateManyArgs> = z.object({
  data: z.union([ DomainAliasCreateManyInputSchema, DomainAliasCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default DomainAliasCreateManyArgsSchema;
