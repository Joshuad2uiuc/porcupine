import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereInputSchema } from '../inputTypeSchemas/LibraryItemWhereInputSchema'

export const LibraryItemDeleteManyArgsSchema: z.ZodType<Prisma.LibraryItemDeleteManyArgs> = z.object({
  where: LibraryItemWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default LibraryItemDeleteManyArgsSchema;
