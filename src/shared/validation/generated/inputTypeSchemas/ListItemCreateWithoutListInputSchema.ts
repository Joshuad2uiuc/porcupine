import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateNestedOneWithoutListItemsInputSchema } from './ContentCreateNestedOneWithoutListItemsInputSchema';

export const ListItemCreateWithoutListInputSchema: z.ZodType<Prisma.ListItemCreateWithoutListInput> = z.object({
  position: z.string(),
  addedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutListItemsInputSchema),
}).strict();

export default ListItemCreateWithoutListInputSchema;
