import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutAuthorInputSchema } from './ContentUpdateWithoutAuthorInputSchema';
import { ContentUncheckedUpdateWithoutAuthorInputSchema } from './ContentUncheckedUpdateWithoutAuthorInputSchema';

export const ContentUpdateWithWhereUniqueWithoutAuthorInputSchema: z.ZodType<Prisma.ContentUpdateWithWhereUniqueWithoutAuthorInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateWithoutAuthorInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutAuthorInputSchema) ]),
}).strict();

export default ContentUpdateWithWhereUniqueWithoutAuthorInputSchema;
