import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ActionTypeSchema } from './ActionTypeSchema';
import { ContentCreateNestedOneWithoutPostsInputSchema } from './ContentCreateNestedOneWithoutPostsInputSchema';
import { UserCreateNestedOneWithoutPostsInputSchema } from './UserCreateNestedOneWithoutPostsInputSchema';

export const PostCreateInputSchema: z.ZodType<Prisma.PostCreateInput> = z.object({
  actionType: z.lazy(() => ActionTypeSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutPostsInputSchema),
  user: z.lazy(() => UserCreateNestedOneWithoutPostsInputSchema),
}).strict();

export default PostCreateInputSchema;
