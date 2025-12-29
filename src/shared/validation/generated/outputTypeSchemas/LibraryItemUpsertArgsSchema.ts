import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereUniqueInputSchema } from '../inputTypeSchemas/LibraryItemWhereUniqueInputSchema'
import { LibraryItemCreateInputSchema } from '../inputTypeSchemas/LibraryItemCreateInputSchema'
import { LibraryItemUncheckedCreateInputSchema } from '../inputTypeSchemas/LibraryItemUncheckedCreateInputSchema'
import { LibraryItemUpdateInputSchema } from '../inputTypeSchemas/LibraryItemUpdateInputSchema'
import { LibraryItemUncheckedUpdateInputSchema } from '../inputTypeSchemas/LibraryItemUncheckedUpdateInputSchema'

export const LibraryItemUpsertArgsSchema: z.ZodType<Omit<Prisma.LibraryItemUpsertArgs, "select" | "include">> = z.object({
  where: LibraryItemWhereUniqueInputSchema, 
  create: z.union([ LibraryItemCreateInputSchema, LibraryItemUncheckedCreateInputSchema ]),
  update: z.union([ LibraryItemUpdateInputSchema, LibraryItemUncheckedUpdateInputSchema ]),
}).strict();

export default LibraryItemUpsertArgsSchema;
