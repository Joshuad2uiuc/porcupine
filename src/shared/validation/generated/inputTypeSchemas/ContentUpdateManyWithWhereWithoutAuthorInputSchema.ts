import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';
import { ContentUpdateManyMutationInputSchema } from './ContentUpdateManyMutationInputSchema';
import { ContentUncheckedUpdateManyWithoutAuthorInputSchema } from './ContentUncheckedUpdateManyWithoutAuthorInputSchema';

export const ContentUpdateManyWithWhereWithoutAuthorInputSchema: z.ZodType<Prisma.ContentUpdateManyWithWhereWithoutAuthorInput> = z.object({
  where: z.lazy(() => ContentScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateManyMutationInputSchema), z.lazy(() => ContentUncheckedUpdateManyWithoutAuthorInputSchema) ]),
}).strict();

export default ContentUpdateManyWithWhereWithoutAuthorInputSchema;
