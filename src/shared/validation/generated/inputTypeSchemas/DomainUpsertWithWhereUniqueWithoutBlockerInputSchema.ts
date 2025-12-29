import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainUpdateWithoutBlockerInputSchema } from './DomainUpdateWithoutBlockerInputSchema';
import { DomainUncheckedUpdateWithoutBlockerInputSchema } from './DomainUncheckedUpdateWithoutBlockerInputSchema';
import { DomainCreateWithoutBlockerInputSchema } from './DomainCreateWithoutBlockerInputSchema';
import { DomainUncheckedCreateWithoutBlockerInputSchema } from './DomainUncheckedCreateWithoutBlockerInputSchema';

export const DomainUpsertWithWhereUniqueWithoutBlockerInputSchema: z.ZodType<Prisma.DomainUpsertWithWhereUniqueWithoutBlockerInput> = z.object({
  where: z.lazy(() => DomainWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => DomainUpdateWithoutBlockerInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutBlockerInputSchema) ]),
  create: z.union([ z.lazy(() => DomainCreateWithoutBlockerInputSchema), z.lazy(() => DomainUncheckedCreateWithoutBlockerInputSchema) ]),
}).strict();

export default DomainUpsertWithWhereUniqueWithoutBlockerInputSchema;
