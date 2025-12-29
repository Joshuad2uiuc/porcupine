import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasWhereUniqueInputSchema } from './DomainAliasWhereUniqueInputSchema';
import { DomainAliasUpdateWithoutDomainInputSchema } from './DomainAliasUpdateWithoutDomainInputSchema';
import { DomainAliasUncheckedUpdateWithoutDomainInputSchema } from './DomainAliasUncheckedUpdateWithoutDomainInputSchema';
import { DomainAliasCreateWithoutDomainInputSchema } from './DomainAliasCreateWithoutDomainInputSchema';
import { DomainAliasUncheckedCreateWithoutDomainInputSchema } from './DomainAliasUncheckedCreateWithoutDomainInputSchema';

export const DomainAliasUpsertWithWhereUniqueWithoutDomainInputSchema: z.ZodType<Prisma.DomainAliasUpsertWithWhereUniqueWithoutDomainInput> = z.object({
  where: z.lazy(() => DomainAliasWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => DomainAliasUpdateWithoutDomainInputSchema), z.lazy(() => DomainAliasUncheckedUpdateWithoutDomainInputSchema) ]),
  create: z.union([ z.lazy(() => DomainAliasCreateWithoutDomainInputSchema), z.lazy(() => DomainAliasUncheckedCreateWithoutDomainInputSchema) ]),
}).strict();

export default DomainAliasUpsertWithWhereUniqueWithoutDomainInputSchema;
