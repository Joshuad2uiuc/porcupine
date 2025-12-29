import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentWhereUniqueInputSchema } from '../inputTypeSchemas/ContentWhereUniqueInputSchema'
import { ContentCreateInputSchema } from '../inputTypeSchemas/ContentCreateInputSchema'
import { ContentUncheckedCreateInputSchema } from '../inputTypeSchemas/ContentUncheckedCreateInputSchema'
import { ContentUpdateInputSchema } from '../inputTypeSchemas/ContentUpdateInputSchema'
import { ContentUncheckedUpdateInputSchema } from '../inputTypeSchemas/ContentUncheckedUpdateInputSchema'

export const ContentUpsertArgsSchema: z.ZodType<Omit<Prisma.ContentUpsertArgs, "select" | "include">> = z.object({
  where: ContentWhereUniqueInputSchema, 
  create: z.union([ ContentCreateInputSchema, ContentUncheckedCreateInputSchema ]),
  update: z.union([ ContentUpdateInputSchema, ContentUncheckedUpdateInputSchema ]),
}).strict();

export default ContentUpsertArgsSchema;
