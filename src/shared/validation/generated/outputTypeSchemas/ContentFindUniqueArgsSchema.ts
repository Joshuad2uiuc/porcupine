import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentWhereUniqueInputSchema } from '../inputTypeSchemas/ContentWhereUniqueInputSchema'

export const ContentFindUniqueArgsSchema: z.ZodType<Omit<Prisma.ContentFindUniqueArgs, "select" | "include">> = z.object({
  where: ContentWhereUniqueInputSchema, 
}).strict();

export default ContentFindUniqueArgsSchema;
