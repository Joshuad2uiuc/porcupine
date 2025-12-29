import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemSelectSchema } from '../inputTypeSchemas/LibraryItemSelectSchema';
import { LibraryItemIncludeSchema } from '../inputTypeSchemas/LibraryItemIncludeSchema';

export const LibraryItemArgsSchema: z.ZodType<Prisma.LibraryItemDefaultArgs> = z.object({
  select: z.lazy(() => LibraryItemSelectSchema).optional(),
  include: z.lazy(() => LibraryItemIncludeSchema).optional(),
}).strict();

export default LibraryItemArgsSchema;
