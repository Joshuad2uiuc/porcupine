import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereInputSchema } from '../inputTypeSchemas/LibraryItemWhereInputSchema'
import { LibraryItemOrderByWithAggregationInputSchema } from '../inputTypeSchemas/LibraryItemOrderByWithAggregationInputSchema'
import { LibraryItemScalarFieldEnumSchema } from '../inputTypeSchemas/LibraryItemScalarFieldEnumSchema'
import { LibraryItemScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/LibraryItemScalarWhereWithAggregatesInputSchema'

export const LibraryItemGroupByArgsSchema: z.ZodType<Prisma.LibraryItemGroupByArgs> = z.object({
  where: LibraryItemWhereInputSchema.optional(), 
  orderBy: z.union([ LibraryItemOrderByWithAggregationInputSchema.array(), LibraryItemOrderByWithAggregationInputSchema ]).optional(),
  by: LibraryItemScalarFieldEnumSchema.array(), 
  having: LibraryItemScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default LibraryItemGroupByArgsSchema;
