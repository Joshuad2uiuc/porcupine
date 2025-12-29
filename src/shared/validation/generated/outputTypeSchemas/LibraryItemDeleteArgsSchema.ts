import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereUniqueInputSchema } from '../inputTypeSchemas/LibraryItemWhereUniqueInputSchema'

export const LibraryItemDeleteArgsSchema: z.ZodType<Omit<Prisma.LibraryItemDeleteArgs, "select" | "include">> = z.object({
  where: LibraryItemWhereUniqueInputSchema, 
}).strict();

export default LibraryItemDeleteArgsSchema;
