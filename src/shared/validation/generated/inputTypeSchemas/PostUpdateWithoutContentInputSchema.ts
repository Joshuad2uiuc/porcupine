import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ActionTypeSchema } from './ActionTypeSchema';
import { EnumActionTypeFieldUpdateOperationsInputSchema } from './EnumActionTypeFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { UserUpdateOneRequiredWithoutPostsNestedInputSchema } from './UserUpdateOneRequiredWithoutPostsNestedInputSchema';

export const PostUpdateWithoutContentInputSchema: z.ZodType<Prisma.PostUpdateWithoutContentInput> = z.object({
  actionType: z.union([ z.lazy(() => ActionTypeSchema), z.lazy(() => EnumActionTypeFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutPostsNestedInputSchema).optional(),
}).strict();

export default PostUpdateWithoutContentInputSchema;
