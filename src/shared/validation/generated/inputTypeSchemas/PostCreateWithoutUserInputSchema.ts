import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ActionTypeSchema } from './ActionTypeSchema';
import { ContentCreateNestedOneWithoutPostsInputSchema } from './ContentCreateNestedOneWithoutPostsInputSchema';

export const PostCreateWithoutUserInputSchema: z.ZodType<Prisma.PostCreateWithoutUserInput> = z.object({
  actionType: z.lazy(() => ActionTypeSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutPostsInputSchema),
}).strict();

export default PostCreateWithoutUserInputSchema;
