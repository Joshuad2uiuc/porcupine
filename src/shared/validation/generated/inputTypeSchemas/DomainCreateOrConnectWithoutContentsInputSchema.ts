import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainCreateWithoutContentsInputSchema } from './DomainCreateWithoutContentsInputSchema';
import { DomainUncheckedCreateWithoutContentsInputSchema } from './DomainUncheckedCreateWithoutContentsInputSchema';

export const DomainCreateOrConnectWithoutContentsInputSchema: z.ZodType<Prisma.DomainCreateOrConnectWithoutContentsInput> = z.object({
  where: z.lazy(() => DomainWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => DomainCreateWithoutContentsInputSchema), z.lazy(() => DomainUncheckedCreateWithoutContentsInputSchema) ]),
}).strict();

export default DomainCreateOrConnectWithoutContentsInputSchema;
