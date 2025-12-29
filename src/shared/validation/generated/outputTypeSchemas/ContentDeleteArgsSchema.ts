import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentWhereUniqueInputSchema } from '../inputTypeSchemas/ContentWhereUniqueInputSchema'

export const ContentDeleteArgsSchema: z.ZodType<Omit<Prisma.ContentDeleteArgs, "select" | "include">> = z.object({
  where: ContentWhereUniqueInputSchema, 
}).strict();

export default ContentDeleteArgsSchema;
