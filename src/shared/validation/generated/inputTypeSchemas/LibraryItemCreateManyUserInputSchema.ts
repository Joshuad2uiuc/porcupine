import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const LibraryItemCreateManyUserInputSchema: z.ZodType<Prisma.LibraryItemCreateManyUserInput> = z.object({
  id: z.number().optional(),
  contentId: z.string(),
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default LibraryItemCreateManyUserInputSchema;
