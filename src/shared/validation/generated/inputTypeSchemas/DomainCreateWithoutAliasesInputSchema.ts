import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainTypeSchema } from './DomainTypeSchema';
import { DomainStatusSchema } from './DomainStatusSchema';
import { ContentCreateNestedManyWithoutDomainInputSchema } from './ContentCreateNestedManyWithoutDomainInputSchema';
import { UserCreateNestedOneWithoutBlockedDomainsInputSchema } from './UserCreateNestedOneWithoutBlockedDomainsInputSchema';

export const DomainCreateWithoutAliasesInputSchema: z.ZodType<Prisma.DomainCreateWithoutAliasesInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  type: z.lazy(() => DomainTypeSchema).optional(),
  status: z.lazy(() => DomainStatusSchema).optional(),
  isBlocked: z.boolean().optional(),
  blockedAt: z.coerce.date().optional().nullable(),
  blockReason: z.string().optional().nullable(),
  contents: z.lazy(() => ContentCreateNestedManyWithoutDomainInputSchema).optional(),
  blocker: z.lazy(() => UserCreateNestedOneWithoutBlockedDomainsInputSchema).optional(),
}).strict();

export default DomainCreateWithoutAliasesInputSchema;
