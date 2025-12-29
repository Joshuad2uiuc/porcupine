import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainUpdateWithoutBlockerInputSchema } from './DomainUpdateWithoutBlockerInputSchema';
import { DomainUncheckedUpdateWithoutBlockerInputSchema } from './DomainUncheckedUpdateWithoutBlockerInputSchema';

export const DomainUpdateWithWhereUniqueWithoutBlockerInputSchema: z.ZodType<Prisma.DomainUpdateWithWhereUniqueWithoutBlockerInput> = z.object({
  where: z.lazy(() => DomainWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => DomainUpdateWithoutBlockerInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutBlockerInputSchema) ]),
}).strict();

export default DomainUpdateWithWhereUniqueWithoutBlockerInputSchema;
