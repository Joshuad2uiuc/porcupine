import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { LibraryItemWhereInputSchema } from '../inputTypeSchemas/LibraryItemWhereInputSchema'
import { LibraryItemOrderByWithRelationInputSchema } from '../inputTypeSchemas/LibraryItemOrderByWithRelationInputSchema'
import { LibraryItemWhereUniqueInputSchema } from '../inputTypeSchemas/LibraryItemWhereUniqueInputSchema'
import { LibraryItemScalarFieldEnumSchema } from '../inputTypeSchemas/LibraryItemScalarFieldEnumSchema'

export const LibraryItemFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.LibraryItemFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: LibraryItemWhereInputSchema.optional(), 
  orderBy: z.union([ LibraryItemOrderByWithRelationInputSchema.array(), LibraryItemOrderByWithRelationInputSchema ]).optional(),
  cursor: LibraryItemWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ LibraryItemScalarFieldEnumSchema, LibraryItemScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default LibraryItemFindFirstOrThrowArgsSchema;
