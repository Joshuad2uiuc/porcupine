import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutParentInputSchema } from './ContentUpdateWithoutParentInputSchema';
import { ContentUncheckedUpdateWithoutParentInputSchema } from './ContentUncheckedUpdateWithoutParentInputSchema';

export const ContentUpdateWithWhereUniqueWithoutParentInputSchema: z.ZodType<Prisma.ContentUpdateWithWhereUniqueWithoutParentInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateWithoutParentInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutParentInputSchema) ]),
}).strict();

export default ContentUpdateWithWhereUniqueWithoutParentInputSchema;
