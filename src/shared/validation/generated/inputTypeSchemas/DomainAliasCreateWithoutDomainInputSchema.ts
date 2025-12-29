import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const DomainAliasCreateWithoutDomainInputSchema: z.ZodType<Prisma.DomainAliasCreateWithoutDomainInput> = z.object({
  id: z.string().optional(),
  alias: z.string(),
  createdAt: z.coerce.date().optional(),
}).strict();

export default DomainAliasCreateWithoutDomainInputSchema;
