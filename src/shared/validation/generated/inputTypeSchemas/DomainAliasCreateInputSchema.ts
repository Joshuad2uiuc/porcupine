import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateNestedOneWithoutAliasesInputSchema } from './DomainCreateNestedOneWithoutAliasesInputSchema';

export const DomainAliasCreateInputSchema: z.ZodType<Prisma.DomainAliasCreateInput> = z.object({
  id: z.string().optional(),
  alias: z.string(),
  createdAt: z.coerce.date().optional(),
  domain: z.lazy(() => DomainCreateNestedOneWithoutAliasesInputSchema),
}).strict();

export default DomainAliasCreateInputSchema;
