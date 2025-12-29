import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const LibraryItemCreateManyContentInputSchema: z.ZodType<Prisma.LibraryItemCreateManyContentInput> = z.object({
  id: z.number().optional(),
  userId: z.string(),
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default LibraryItemCreateManyContentInputSchema;
