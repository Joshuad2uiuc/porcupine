import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasScalarWhereInputSchema } from './DomainAliasScalarWhereInputSchema';
import { DomainAliasUpdateManyMutationInputSchema } from './DomainAliasUpdateManyMutationInputSchema';
import { DomainAliasUncheckedUpdateManyWithoutDomainInputSchema } from './DomainAliasUncheckedUpdateManyWithoutDomainInputSchema';

export const DomainAliasUpdateManyWithWhereWithoutDomainInputSchema: z.ZodType<Prisma.DomainAliasUpdateManyWithWhereWithoutDomainInput> = z.object({
  where: z.lazy(() => DomainAliasScalarWhereInputSchema),
  data: z.union([ z.lazy(() => DomainAliasUpdateManyMutationInputSchema), z.lazy(() => DomainAliasUncheckedUpdateManyWithoutDomainInputSchema) ]),
}).strict();

export default DomainAliasUpdateManyWithWhereWithoutDomainInputSchema;
