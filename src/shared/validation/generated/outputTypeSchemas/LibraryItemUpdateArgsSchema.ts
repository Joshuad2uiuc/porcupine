import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemUpdateInputSchema } from '../inputTypeSchemas/LibraryItemUpdateInputSchema'
import { LibraryItemUncheckedUpdateInputSchema } from '../inputTypeSchemas/LibraryItemUncheckedUpdateInputSchema'
import { LibraryItemWhereUniqueInputSchema } from '../inputTypeSchemas/LibraryItemWhereUniqueInputSchema'

export const LibraryItemUpdateArgsSchema: z.ZodType<Omit<Prisma.LibraryItemUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ LibraryItemUpdateInputSchema, LibraryItemUncheckedUpdateInputSchema ]),
  where: LibraryItemWhereUniqueInputSchema, 
}).strict();

export default LibraryItemUpdateArgsSchema;
