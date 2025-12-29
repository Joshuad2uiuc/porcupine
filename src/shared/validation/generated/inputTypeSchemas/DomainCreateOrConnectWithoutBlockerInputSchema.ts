import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainCreateWithoutBlockerInputSchema } from './DomainCreateWithoutBlockerInputSchema';
import { DomainUncheckedCreateWithoutBlockerInputSchema } from './DomainUncheckedCreateWithoutBlockerInputSchema';

export const DomainCreateOrConnectWithoutBlockerInputSchema: z.ZodType<Prisma.DomainCreateOrConnectWithoutBlockerInput> = z.object({
  where: z.lazy(() => DomainWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => DomainCreateWithoutBlockerInputSchema), z.lazy(() => DomainUncheckedCreateWithoutBlockerInputSchema) ]),
}).strict();

export default DomainCreateOrConnectWithoutBlockerInputSchema;
