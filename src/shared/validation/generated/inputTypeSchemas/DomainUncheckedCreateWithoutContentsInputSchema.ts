import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainTypeSchema } from './DomainTypeSchema';
import { DomainStatusSchema } from './DomainStatusSchema';
import { DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema } from './DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema';

export const DomainUncheckedCreateWithoutContentsInputSchema: z.ZodType<Prisma.DomainUncheckedCreateWithoutContentsInput> = z.object({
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
  aliases: z.lazy(() => DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema).optional(),
}).strict();

export default DomainUncheckedCreateWithoutContentsInputSchema;
