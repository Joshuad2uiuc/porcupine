import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemWhereInputSchema } from './LibraryItemWhereInputSchema';

export const LibraryItemListRelationFilterSchema: z.ZodType<Prisma.LibraryItemListRelationFilter> = z.object({
  every: z.lazy(() => LibraryItemWhereInputSchema).optional(),
  some: z.lazy(() => LibraryItemWhereInputSchema).optional(),
  none: z.lazy(() => LibraryItemWhereInputSchema).optional(),
}).strict();

export default LibraryItemListRelationFilterSchema;
