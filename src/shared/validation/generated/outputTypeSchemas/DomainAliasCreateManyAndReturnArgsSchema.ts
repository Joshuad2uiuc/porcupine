import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasCreateManyInputSchema } from '../inputTypeSchemas/DomainAliasCreateManyInputSchema'

export const DomainAliasCreateManyAndReturnArgsSchema: z.ZodType<Prisma.DomainAliasCreateManyAndReturnArgs> = z.object({
  data: z.union([ DomainAliasCreateManyInputSchema, DomainAliasCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default DomainAliasCreateManyAndReturnArgsSchema;
