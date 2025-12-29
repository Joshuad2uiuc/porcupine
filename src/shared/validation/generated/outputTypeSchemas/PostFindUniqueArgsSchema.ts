import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PostWhereUniqueInputSchema } from '../inputTypeSchemas/PostWhereUniqueInputSchema'

export const PostFindUniqueArgsSchema: z.ZodType<Omit<Prisma.PostFindUniqueArgs, "select" | "include">> = z.object({
  where: PostWhereUniqueInputSchema, 
}).strict();

export default PostFindUniqueArgsSchema;
