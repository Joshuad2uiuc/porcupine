import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ContentUpdateWithoutLibraryItemsInputSchema } from './ContentUpdateWithoutLibraryItemsInputSchema';
import { ContentUncheckedUpdateWithoutLibraryItemsInputSchema } from './ContentUncheckedUpdateWithoutLibraryItemsInputSchema';

export const ContentUpdateToOneWithWhereWithoutLibraryItemsInputSchema: z.ZodType<Prisma.ContentUpdateToOneWithWhereWithoutLibraryItemsInput> = z.object({
  where: z.lazy(() => ContentWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ContentUpdateWithoutLibraryItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutLibraryItemsInputSchema) ]),
}).strict();

export default ContentUpdateToOneWithWhereWithoutLibraryItemsInputSchema;
