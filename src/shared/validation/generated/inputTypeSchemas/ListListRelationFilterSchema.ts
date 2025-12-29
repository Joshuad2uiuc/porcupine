import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListWhereInputSchema } from './ListWhereInputSchema';

export const ListListRelationFilterSchema: z.ZodType<Prisma.ListListRelationFilter> = z.object({
  every: z.lazy(() => ListWhereInputSchema).optional(),
  some: z.lazy(() => ListWhereInputSchema).optional(),
  none: z.lazy(() => ListWhereInputSchema).optional(),
}).strict();

export default ListListRelationFilterSchema;
