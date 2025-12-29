import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentWhereInputSchema } from '../inputTypeSchemas/ContentWhereInputSchema'
import { ContentOrderByWithRelationInputSchema } from '../inputTypeSchemas/ContentOrderByWithRelationInputSchema'
import { ContentWhereUniqueInputSchema } from '../inputTypeSchemas/ContentWhereUniqueInputSchema'
import { ContentScalarFieldEnumSchema } from '../inputTypeSchemas/ContentScalarFieldEnumSchema'

export const ContentFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.ContentFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: ContentWhereInputSchema.optional(), 
  orderBy: z.union([ ContentOrderByWithRelationInputSchema.array(), ContentOrderByWithRelationInputSchema ]).optional(),
  cursor: ContentWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ContentScalarFieldEnumSchema, ContentScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default ContentFindFirstOrThrowArgsSchema;
