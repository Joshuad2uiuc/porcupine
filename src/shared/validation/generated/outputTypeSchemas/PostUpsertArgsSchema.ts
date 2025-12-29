import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PostWhereUniqueInputSchema } from '../inputTypeSchemas/PostWhereUniqueInputSchema'
import { PostCreateInputSchema } from '../inputTypeSchemas/PostCreateInputSchema'
import { PostUncheckedCreateInputSchema } from '../inputTypeSchemas/PostUncheckedCreateInputSchema'
import { PostUpdateInputSchema } from '../inputTypeSchemas/PostUpdateInputSchema'
import { PostUncheckedUpdateInputSchema } from '../inputTypeSchemas/PostUncheckedUpdateInputSchema'

export const PostUpsertArgsSchema: z.ZodType<Omit<Prisma.PostUpsertArgs, "select" | "include">> = z.object({
  where: PostWhereUniqueInputSchema, 
  create: z.union([ PostCreateInputSchema, PostUncheckedCreateInputSchema ]),
  update: z.union([ PostUpdateInputSchema, PostUncheckedUpdateInputSchema ]),
}).strict();

export default PostUpsertArgsSchema;
