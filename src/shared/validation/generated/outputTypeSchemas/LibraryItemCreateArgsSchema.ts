import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemCreateInputSchema } from '../inputTypeSchemas/LibraryItemCreateInputSchema'
import { LibraryItemUncheckedCreateInputSchema } from '../inputTypeSchemas/LibraryItemUncheckedCreateInputSchema'

export const LibraryItemCreateArgsSchema: z.ZodType<Omit<Prisma.LibraryItemCreateArgs, "select" | "include">> = z.object({
  data: z.union([ LibraryItemCreateInputSchema, LibraryItemUncheckedCreateInputSchema ]),
}).strict();

export default LibraryItemCreateArgsSchema;
