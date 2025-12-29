import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const LibraryItemCreateManyInputSchema: z.ZodType<Prisma.LibraryItemCreateManyInput> = z.object({
  id: z.number().optional(),
  userId: z.string(),
  contentId: z.string(),
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default LibraryItemCreateManyInputSchema;
