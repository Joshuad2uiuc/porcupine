import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemWhereInputSchema } from './ListItemWhereInputSchema';

export const ListItemListRelationFilterSchema: z.ZodType<Prisma.ListItemListRelationFilter> = z.object({
  every: z.lazy(() => ListItemWhereInputSchema).optional(),
  some: z.lazy(() => ListItemWhereInputSchema).optional(),
  none: z.lazy(() => ListItemWhereInputSchema).optional(),
}).strict();

export default ListItemListRelationFilterSchema;
