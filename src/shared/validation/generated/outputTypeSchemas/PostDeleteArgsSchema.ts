import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PostWhereUniqueInputSchema } from '../inputTypeSchemas/PostWhereUniqueInputSchema'

export const PostDeleteArgsSchema: z.ZodType<Omit<Prisma.PostDeleteArgs, "select" | "include">> = z.object({
  where: PostWhereUniqueInputSchema, 
}).strict();

export default PostDeleteArgsSchema;
