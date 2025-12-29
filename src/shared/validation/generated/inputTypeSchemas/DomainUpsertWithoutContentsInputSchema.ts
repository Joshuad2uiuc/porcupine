import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainUpdateWithoutContentsInputSchema } from './DomainUpdateWithoutContentsInputSchema';
import { DomainUncheckedUpdateWithoutContentsInputSchema } from './DomainUncheckedUpdateWithoutContentsInputSchema';
import { DomainCreateWithoutContentsInputSchema } from './DomainCreateWithoutContentsInputSchema';
import { DomainUncheckedCreateWithoutContentsInputSchema } from './DomainUncheckedCreateWithoutContentsInputSchema';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';

export const DomainUpsertWithoutContentsInputSchema: z.ZodType<Prisma.DomainUpsertWithoutContentsInput> = z.object({
  update: z.union([ z.lazy(() => DomainUpdateWithoutContentsInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutContentsInputSchema) ]),
  create: z.union([ z.lazy(() => DomainCreateWithoutContentsInputSchema), z.lazy(() => DomainUncheckedCreateWithoutContentsInputSchema) ]),
  where: z.lazy(() => DomainWhereInputSchema).optional(),
}).strict();

export default DomainUpsertWithoutContentsInputSchema;
