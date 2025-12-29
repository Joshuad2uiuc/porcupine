import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentWhereUniqueInputSchema } from '../inputTypeSchemas/ContentWhereUniqueInputSchema'

export const ContentFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.ContentFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: ContentWhereUniqueInputSchema, 
}).strict();

export default ContentFindUniqueOrThrowArgsSchema;
