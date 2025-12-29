import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereUniqueInputSchema } from '../inputTypeSchemas/LibraryItemWhereUniqueInputSchema'

export const LibraryItemFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.LibraryItemFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: LibraryItemWhereUniqueInputSchema, 
}).strict();

export default LibraryItemFindUniqueOrThrowArgsSchema;
