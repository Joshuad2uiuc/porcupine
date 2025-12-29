import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PostCreateInputSchema } from '../inputTypeSchemas/PostCreateInputSchema'
import { PostUncheckedCreateInputSchema } from '../inputTypeSchemas/PostUncheckedCreateInputSchema'

export const PostCreateArgsSchema: z.ZodType<Omit<Prisma.PostCreateArgs, "select" | "include">> = z.object({
  data: z.union([ PostCreateInputSchema, PostUncheckedCreateInputSchema ]),
}).strict();

export default PostCreateArgsSchema;
