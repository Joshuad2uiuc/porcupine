import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasWhereUniqueInputSchema } from './DomainAliasWhereUniqueInputSchema';
import { DomainAliasCreateWithoutDomainInputSchema } from './DomainAliasCreateWithoutDomainInputSchema';
import { DomainAliasUncheckedCreateWithoutDomainInputSchema } from './DomainAliasUncheckedCreateWithoutDomainInputSchema';

export const DomainAliasCreateOrConnectWithoutDomainInputSchema: z.ZodType<Prisma.DomainAliasCreateOrConnectWithoutDomainInput> = z.object({
  where: z.lazy(() => DomainAliasWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => DomainAliasCreateWithoutDomainInputSchema), z.lazy(() => DomainAliasUncheckedCreateWithoutDomainInputSchema) ]),
}).strict();

export default DomainAliasCreateOrConnectWithoutDomainInputSchema;
