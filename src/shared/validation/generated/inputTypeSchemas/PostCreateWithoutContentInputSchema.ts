import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ActionTypeSchema } from './ActionTypeSchema';
import { UserCreateNestedOneWithoutPostsInputSchema } from './UserCreateNestedOneWithoutPostsInputSchema';

export const PostCreateWithoutContentInputSchema: z.ZodType<Prisma.PostCreateWithoutContentInput> = z.object({
  actionType: z.lazy(() => ActionTypeSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutPostsInputSchema),
}).strict();

export default PostCreateWithoutContentInputSchema;
