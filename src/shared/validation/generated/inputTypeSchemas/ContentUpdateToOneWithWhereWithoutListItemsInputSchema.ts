import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ContentUpdateWithoutListItemsInputSchema } from './ContentUpdateWithoutListItemsInputSchema';
import { ContentUncheckedUpdateWithoutListItemsInputSchema } from './ContentUncheckedUpdateWithoutListItemsInputSchema';

export const ContentUpdateToOneWithWhereWithoutListItemsInputSchema: z.ZodType<Prisma.ContentUpdateToOneWithWhereWithoutListItemsInput> = z.object({
  where: z.lazy(() => ContentWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ContentUpdateWithoutListItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutListItemsInputSchema) ]),
}).strict();

export default ContentUpdateToOneWithWhereWithoutListItemsInputSchema;
