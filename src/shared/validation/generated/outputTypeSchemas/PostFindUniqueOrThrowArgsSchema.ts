import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PostWhereUniqueInputSchema } from '../inputTypeSchemas/PostWhereUniqueInputSchema'

export const PostFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.PostFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: PostWhereUniqueInputSchema, 
}).strict();

export default PostFindUniqueOrThrowArgsSchema;
