import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ActionTypeSchema } from './ActionTypeSchema';

export const PostCreateManyContentInputSchema: z.ZodType<Prisma.PostCreateManyContentInput> = z.object({
  id: z.number().optional(),
  userId: z.string(),
  actionType: z.lazy(() => ActionTypeSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default PostCreateManyContentInputSchema;
