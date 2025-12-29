import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PostUpdateInputSchema } from '../inputTypeSchemas/PostUpdateInputSchema'
import { PostUncheckedUpdateInputSchema } from '../inputTypeSchemas/PostUncheckedUpdateInputSchema'
import { PostWhereUniqueInputSchema } from '../inputTypeSchemas/PostWhereUniqueInputSchema'

export const PostUpdateArgsSchema: z.ZodType<Omit<Prisma.PostUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ PostUpdateInputSchema, PostUncheckedUpdateInputSchema ]),
  where: PostWhereUniqueInputSchema, 
}).strict();

export default PostUpdateArgsSchema;
