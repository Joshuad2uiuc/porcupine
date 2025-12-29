import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentUpdateWithoutListItemsInputSchema } from './ContentUpdateWithoutListItemsInputSchema';
import { ContentUncheckedUpdateWithoutListItemsInputSchema } from './ContentUncheckedUpdateWithoutListItemsInputSchema';
import { ContentCreateWithoutListItemsInputSchema } from './ContentCreateWithoutListItemsInputSchema';
import { ContentUncheckedCreateWithoutListItemsInputSchema } from './ContentUncheckedCreateWithoutListItemsInputSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentUpsertWithoutListItemsInputSchema: z.ZodType<Prisma.ContentUpsertWithoutListItemsInput> = z.object({
  update: z.union([ z.lazy(() => ContentUpdateWithoutListItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutListItemsInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutListItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutListItemsInputSchema) ]),
  where: z.lazy(() => ContentWhereInputSchema).optional(),
}).strict();

export default ContentUpsertWithoutListItemsInputSchema;
