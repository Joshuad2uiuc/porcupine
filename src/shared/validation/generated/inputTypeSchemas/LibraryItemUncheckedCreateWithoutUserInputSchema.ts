import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const LibraryItemUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemUncheckedCreateWithoutUserInput> = z.object({
  id: z.number().optional(),
  contentId: z.string(),
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default LibraryItemUncheckedCreateWithoutUserInputSchema;
