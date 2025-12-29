import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateNestedOneWithoutListItemsInputSchema } from './ContentCreateNestedOneWithoutListItemsInputSchema';
import { ListCreateNestedOneWithoutItemsInputSchema } from './ListCreateNestedOneWithoutItemsInputSchema';

export const ListItemCreateInputSchema: z.ZodType<Prisma.ListItemCreateInput> = z.object({
  position: z.string(),
  addedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutListItemsInputSchema),
  list: z.lazy(() => ListCreateNestedOneWithoutItemsInputSchema),
}).strict();

export default ListItemCreateInputSchema;
