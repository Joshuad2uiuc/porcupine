import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainScalarWhereInputSchema } from './DomainScalarWhereInputSchema';
import { DomainUpdateManyMutationInputSchema } from './DomainUpdateManyMutationInputSchema';
import { DomainUncheckedUpdateManyWithoutBlockerInputSchema } from './DomainUncheckedUpdateManyWithoutBlockerInputSchema';

export const DomainUpdateManyWithWhereWithoutBlockerInputSchema: z.ZodType<Prisma.DomainUpdateManyWithWhereWithoutBlockerInput> = z.object({
  where: z.lazy(() => DomainScalarWhereInputSchema),
  data: z.union([ z.lazy(() => DomainUpdateManyMutationInputSchema), z.lazy(() => DomainUncheckedUpdateManyWithoutBlockerInputSchema) ]),
}).strict();

export default DomainUpdateManyWithWhereWithoutBlockerInputSchema;
