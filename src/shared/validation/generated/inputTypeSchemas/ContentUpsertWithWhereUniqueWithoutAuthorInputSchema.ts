import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutAuthorInputSchema } from './ContentUpdateWithoutAuthorInputSchema';
import { ContentUncheckedUpdateWithoutAuthorInputSchema } from './ContentUncheckedUpdateWithoutAuthorInputSchema';
import { ContentCreateWithoutAuthorInputSchema } from './ContentCreateWithoutAuthorInputSchema';
import { ContentUncheckedCreateWithoutAuthorInputSchema } from './ContentUncheckedCreateWithoutAuthorInputSchema';

export const ContentUpsertWithWhereUniqueWithoutAuthorInputSchema: z.ZodType<Prisma.ContentUpsertWithWhereUniqueWithoutAuthorInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ContentUpdateWithoutAuthorInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutAuthorInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutAuthorInputSchema), z.lazy(() => ContentUncheckedCreateWithoutAuthorInputSchema) ]),
}).strict();

export default ContentUpsertWithWhereUniqueWithoutAuthorInputSchema;
