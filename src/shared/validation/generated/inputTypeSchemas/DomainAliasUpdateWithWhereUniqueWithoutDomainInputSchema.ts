import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasWhereUniqueInputSchema } from './DomainAliasWhereUniqueInputSchema';
import { DomainAliasUpdateWithoutDomainInputSchema } from './DomainAliasUpdateWithoutDomainInputSchema';
import { DomainAliasUncheckedUpdateWithoutDomainInputSchema } from './DomainAliasUncheckedUpdateWithoutDomainInputSchema';

export const DomainAliasUpdateWithWhereUniqueWithoutDomainInputSchema: z.ZodType<Prisma.DomainAliasUpdateWithWhereUniqueWithoutDomainInput> = z.object({
  where: z.lazy(() => DomainAliasWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => DomainAliasUpdateWithoutDomainInputSchema), z.lazy(() => DomainAliasUncheckedUpdateWithoutDomainInputSchema) ]),
}).strict();

export default DomainAliasUpdateWithWhereUniqueWithoutDomainInputSchema;
