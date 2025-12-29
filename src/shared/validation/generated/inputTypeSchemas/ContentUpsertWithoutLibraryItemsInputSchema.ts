import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentUpdateWithoutLibraryItemsInputSchema } from './ContentUpdateWithoutLibraryItemsInputSchema';
import { ContentUncheckedUpdateWithoutLibraryItemsInputSchema } from './ContentUncheckedUpdateWithoutLibraryItemsInputSchema';
import { ContentCreateWithoutLibraryItemsInputSchema } from './ContentCreateWithoutLibraryItemsInputSchema';
import { ContentUncheckedCreateWithoutLibraryItemsInputSchema } from './ContentUncheckedCreateWithoutLibraryItemsInputSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentUpsertWithoutLibraryItemsInputSchema: z.ZodType<Prisma.ContentUpsertWithoutLibraryItemsInput> = z.object({
  update: z.union([ z.lazy(() => ContentUpdateWithoutLibraryItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutLibraryItemsInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutLibraryItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutLibraryItemsInputSchema) ]),
  where: z.lazy(() => ContentWhereInputSchema).optional(),
}).strict();

export default ContentUpsertWithoutLibraryItemsInputSchema;
