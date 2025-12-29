import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasCreateInputSchema } from '../inputTypeSchemas/DomainAliasCreateInputSchema'
import { DomainAliasUncheckedCreateInputSchema } from '../inputTypeSchemas/DomainAliasUncheckedCreateInputSchema'

export const DomainAliasCreateArgsSchema: z.ZodType<Omit<Prisma.DomainAliasCreateArgs, "select" | "include">> = z.object({
  data: z.union([ DomainAliasCreateInputSchema, DomainAliasUncheckedCreateInputSchema ]),
}).strict();

export default DomainAliasCreateArgsSchema;
