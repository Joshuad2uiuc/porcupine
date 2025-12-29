import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const DomainAliasUncheckedCreateInputSchema: z.ZodType<Prisma.DomainAliasUncheckedCreateInput> = z.object({
  id: z.string().optional(),
  domainId: z.string(),
  alias: z.string(),
  createdAt: z.coerce.date().optional(),
}).strict();

export default DomainAliasUncheckedCreateInputSchema;
