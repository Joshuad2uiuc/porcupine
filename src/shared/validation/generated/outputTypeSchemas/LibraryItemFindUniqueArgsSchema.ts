import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereUniqueInputSchema } from '../inputTypeSchemas/LibraryItemWhereUniqueInputSchema'

export const LibraryItemFindUniqueArgsSchema: z.ZodType<Omit<Prisma.LibraryItemFindUniqueArgs, "select" | "include">> = z.object({
  where: LibraryItemWhereUniqueInputSchema, 
}).strict();

export default LibraryItemFindUniqueArgsSchema;
