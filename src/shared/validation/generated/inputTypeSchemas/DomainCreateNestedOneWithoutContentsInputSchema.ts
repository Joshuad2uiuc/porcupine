import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateWithoutContentsInputSchema } from './DomainCreateWithoutContentsInputSchema';
import { DomainUncheckedCreateWithoutContentsInputSchema } from './DomainUncheckedCreateWithoutContentsInputSchema';
import { DomainCreateOrConnectWithoutContentsInputSchema } from './DomainCreateOrConnectWithoutContentsInputSchema';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';

export const DomainCreateNestedOneWithoutContentsInputSchema: z.ZodType<Prisma.DomainCreateNestedOneWithoutContentsInput> = z.object({
  create: z.union([ z.lazy(() => DomainCreateWithoutContentsInputSchema), z.lazy(() => DomainUncheckedCreateWithoutContentsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => DomainCreateOrConnectWithoutContentsInputSchema).optional(),
  connect: z.lazy(() => DomainWhereUniqueInputSchema).optional(),
}).strict();

export default DomainCreateNestedOneWithoutContentsInputSchema;
