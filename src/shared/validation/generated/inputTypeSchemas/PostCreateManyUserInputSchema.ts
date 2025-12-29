import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ActionTypeSchema } from './ActionTypeSchema';

export const PostCreateManyUserInputSchema: z.ZodType<Prisma.PostCreateManyUserInput> = z.object({
  id: z.number().optional(),
  contentId: z.string(),
  actionType: z.lazy(() => ActionTypeSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default PostCreateManyUserInputSchema;
