import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListWhereInputSchema } from './ListWhereInputSchema';

export const ListScalarRelationFilterSchema: z.ZodType<Prisma.ListScalarRelationFilter> = z.object({
  is: z.lazy(() => ListWhereInputSchema).optional(),
  isNot: z.lazy(() => ListWhereInputSchema).optional(),
}).strict();

export default ListScalarRelationFilterSchema;
