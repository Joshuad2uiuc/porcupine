import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainTypeSchema } from './DomainTypeSchema';
import { DomainStatusSchema } from './DomainStatusSchema';
import { ContentUncheckedCreateNestedManyWithoutDomainInputSchema } from './ContentUncheckedCreateNestedManyWithoutDomainInputSchema';
import { DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema } from './DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema';

export const DomainUncheckedCreateInputSchema: z.ZodType<Prisma.DomainUncheckedCreateInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  type: z.lazy(() => DomainTypeSchema).optional(),
  status: z.lazy(() => DomainStatusSchema).optional(),
  isBlocked: z.boolean().optional(),
  blockedAt: z.coerce.date().optional().nullable(),
  blockedBy: z.string().optional().nullable(),
  blockReason: z.string().optional().nullable(),
  contents: z.lazy(() => ContentUncheckedCreateNestedManyWithoutDomainInputSchema).optional(),
  aliases: z.lazy(() => DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema).optional(),
}).strict();

export default DomainUncheckedCreateInputSchema;
