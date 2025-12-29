import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemUpdateManyMutationInputSchema } from '../inputTypeSchemas/LibraryItemUpdateManyMutationInputSchema'
import { LibraryItemUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/LibraryItemUncheckedUpdateManyInputSchema'
import { LibraryItemWhereInputSchema } from '../inputTypeSchemas/LibraryItemWhereInputSchema'

export const LibraryItemUpdateManyAndReturnArgsSchema: z.ZodType<Prisma.LibraryItemUpdateManyAndReturnArgs> = z.object({
  data: z.union([ LibraryItemUpdateManyMutationInputSchema, LibraryItemUncheckedUpdateManyInputSchema ]),
  where: LibraryItemWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default LibraryItemUpdateManyAndReturnArgsSchema;
