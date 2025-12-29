import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereInputSchema } from '../inputTypeSchemas/LibraryItemWhereInputSchema'
import { LibraryItemOrderByWithRelationInputSchema } from '../inputTypeSchemas/LibraryItemOrderByWithRelationInputSchema'
import { LibraryItemWhereUniqueInputSchema } from '../inputTypeSchemas/LibraryItemWhereUniqueInputSchema'

export const LibraryItemAggregateArgsSchema: z.ZodType<Prisma.LibraryItemAggregateArgs> = z.object({
  where: LibraryItemWhereInputSchema.optional(), 
  orderBy: z.union([ LibraryItemOrderByWithRelationInputSchema.array(), LibraryItemOrderByWithRelationInputSchema ]).optional(),
  cursor: LibraryItemWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default LibraryItemAggregateArgsSchema;
