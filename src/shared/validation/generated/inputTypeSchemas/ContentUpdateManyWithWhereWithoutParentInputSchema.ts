import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';
import { ContentUpdateManyMutationInputSchema } from './ContentUpdateManyMutationInputSchema';
import { ContentUncheckedUpdateManyWithoutParentInputSchema } from './ContentUncheckedUpdateManyWithoutParentInputSchema';

export const ContentUpdateManyWithWhereWithoutParentInputSchema: z.ZodType<Prisma.ContentUpdateManyWithWhereWithoutParentInput> = z.object({
  where: z.lazy(() => ContentScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateManyMutationInputSchema), z.lazy(() => ContentUncheckedUpdateManyWithoutParentInputSchema) ]),
}).strict();

export default ContentUpdateManyWithWhereWithoutParentInputSchema;
