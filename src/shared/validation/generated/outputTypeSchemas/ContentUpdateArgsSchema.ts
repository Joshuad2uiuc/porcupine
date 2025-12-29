import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentUpdateInputSchema } from '../inputTypeSchemas/ContentUpdateInputSchema'
import { ContentUncheckedUpdateInputSchema } from '../inputTypeSchemas/ContentUncheckedUpdateInputSchema'
import { ContentWhereUniqueInputSchema } from '../inputTypeSchemas/ContentWhereUniqueInputSchema'

export const ContentUpdateArgsSchema: z.ZodType<Omit<Prisma.ContentUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ ContentUpdateInputSchema, ContentUncheckedUpdateInputSchema ]),
  where: ContentWhereUniqueInputSchema, 
}).strict();

export default ContentUpdateArgsSchema;
