import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { UserUpdateOneRequiredWithoutFollowingNestedInputSchema } from './UserUpdateOneRequiredWithoutFollowingNestedInputSchema';
import { UserUpdateOneRequiredWithoutFollowersNestedInputSchema } from './UserUpdateOneRequiredWithoutFollowersNestedInputSchema';

export const FollowUpdateInputSchema: z.ZodType<Prisma.FollowUpdateInput> = z.object({
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  follower: z.lazy(() => UserUpdateOneRequiredWithoutFollowingNestedInputSchema).optional(),
  following: z.lazy(() => UserUpdateOneRequiredWithoutFollowersNestedInputSchema).optional(),
}).strict();

export default FollowUpdateInputSchema;
