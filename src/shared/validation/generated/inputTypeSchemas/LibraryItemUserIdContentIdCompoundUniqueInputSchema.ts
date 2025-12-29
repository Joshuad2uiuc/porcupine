import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const LibraryItemUserIdContentIdCompoundUniqueInputSchema: z.ZodType<Prisma.LibraryItemUserIdContentIdCompoundUniqueInput> = z.object({
  userId: z.string(),
  contentId: z.string(),
}).strict();

export default LibraryItemUserIdContentIdCompoundUniqueInputSchema;
