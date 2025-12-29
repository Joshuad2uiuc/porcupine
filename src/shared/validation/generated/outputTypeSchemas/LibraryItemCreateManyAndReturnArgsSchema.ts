import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemCreateManyInputSchema } from '../inputTypeSchemas/LibraryItemCreateManyInputSchema'

export const LibraryItemCreateManyAndReturnArgsSchema: z.ZodType<Prisma.LibraryItemCreateManyAndReturnArgs> = z.object({
  data: z.union([ LibraryItemCreateManyInputSchema, LibraryItemCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default LibraryItemCreateManyAndReturnArgsSchema;
