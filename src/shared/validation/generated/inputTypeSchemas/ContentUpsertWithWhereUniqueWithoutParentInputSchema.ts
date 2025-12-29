import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutParentInputSchema } from './ContentUpdateWithoutParentInputSchema';
import { ContentUncheckedUpdateWithoutParentInputSchema } from './ContentUncheckedUpdateWithoutParentInputSchema';
import { ContentCreateWithoutParentInputSchema } from './ContentCreateWithoutParentInputSchema';
import { ContentUncheckedCreateWithoutParentInputSchema } from './ContentUncheckedCreateWithoutParentInputSchema';

export const ContentUpsertWithWhereUniqueWithoutParentInputSchema: z.ZodType<Prisma.ContentUpsertWithWhereUniqueWithoutParentInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ContentUpdateWithoutParentInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutParentInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutParentInputSchema), z.lazy(() => ContentUncheckedCreateWithoutParentInputSchema) ]),
}).strict();

export default ContentUpsertWithWhereUniqueWithoutParentInputSchema;
