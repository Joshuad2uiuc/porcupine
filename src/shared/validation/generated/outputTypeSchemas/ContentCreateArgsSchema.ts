import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentCreateInputSchema } from '../inputTypeSchemas/ContentCreateInputSchema'
import { ContentUncheckedCreateInputSchema } from '../inputTypeSchemas/ContentUncheckedCreateInputSchema'

export const ContentCreateArgsSchema: z.ZodType<Omit<Prisma.ContentCreateArgs, "select" | "include">> = z.object({
  data: z.union([ ContentCreateInputSchema, ContentUncheckedCreateInputSchema ]),
}).strict();

export default ContentCreateArgsSchema;
