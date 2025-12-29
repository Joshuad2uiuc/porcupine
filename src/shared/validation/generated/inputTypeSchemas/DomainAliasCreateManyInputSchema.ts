import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const DomainAliasCreateManyInputSchema: z.ZodType<Prisma.DomainAliasCreateManyInput> = z.object({
  id: z.string().optional(),
  domainId: z.string(),
  alias: z.string(),
  createdAt: z.coerce.date().optional(),
}).strict();

export default DomainAliasCreateManyInputSchema;
