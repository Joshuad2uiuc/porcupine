import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { ContentOrderByWithRelationInputSchema } from './ContentOrderByWithRelationInputSchema';
import { ListOrderByWithRelationInputSchema } from './ListOrderByWithRelationInputSchema';

export const ListItemOrderByWithRelationInputSchema: z.ZodType<Prisma.ListItemOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  listId: z.lazy(() => SortOrderSchema).optional(),
  contentId: z.lazy(() => SortOrderSchema).optional(),
  position: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional(),
  content: z.lazy(() => ContentOrderByWithRelationInputSchema).optional(),
  list: z.lazy(() => ListOrderByWithRelationInputSchema).optional(),
}).strict();

export default ListItemOrderByWithRelationInputSchema;
