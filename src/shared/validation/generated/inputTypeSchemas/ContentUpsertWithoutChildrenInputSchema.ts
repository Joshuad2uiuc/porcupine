import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentUpdateWithoutChildrenInputSchema } from './ContentUpdateWithoutChildrenInputSchema';
import { ContentUncheckedUpdateWithoutChildrenInputSchema } from './ContentUncheckedUpdateWithoutChildrenInputSchema';
import { ContentCreateWithoutChildrenInputSchema } from './ContentCreateWithoutChildrenInputSchema';
import { ContentUncheckedCreateWithoutChildrenInputSchema } from './ContentUncheckedCreateWithoutChildrenInputSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentUpsertWithoutChildrenInputSchema: z.ZodType<Prisma.ContentUpsertWithoutChildrenInput> = z.object({
  update: z.union([ z.lazy(() => ContentUpdateWithoutChildrenInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutChildrenInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutChildrenInputSchema), z.lazy(() => ContentUncheckedCreateWithoutChildrenInputSchema) ]),
  where: z.lazy(() => ContentWhereInputSchema).optional(),
}).strict();

export default ContentUpsertWithoutChildrenInputSchema;
