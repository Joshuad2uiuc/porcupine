import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemCreateManyInputSchema } from '../inputTypeSchemas/LibraryItemCreateManyInputSchema'

export const LibraryItemCreateManyArgsSchema: z.ZodType<Prisma.LibraryItemCreateManyArgs> = z.object({
  data: z.union([ LibraryItemCreateManyInputSchema, LibraryItemCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default LibraryItemCreateManyArgsSchema;
