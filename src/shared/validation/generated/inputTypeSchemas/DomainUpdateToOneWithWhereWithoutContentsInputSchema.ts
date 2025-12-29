import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';
import { DomainUpdateWithoutContentsInputSchema } from './DomainUpdateWithoutContentsInputSchema';
import { DomainUncheckedUpdateWithoutContentsInputSchema } from './DomainUncheckedUpdateWithoutContentsInputSchema';

export const DomainUpdateToOneWithWhereWithoutContentsInputSchema: z.ZodType<Prisma.DomainUpdateToOneWithWhereWithoutContentsInput> = z.object({
  where: z.lazy(() => DomainWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => DomainUpdateWithoutContentsInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutContentsInputSchema) ]),
}).strict();

export default DomainUpdateToOneWithWhereWithoutContentsInputSchema;
