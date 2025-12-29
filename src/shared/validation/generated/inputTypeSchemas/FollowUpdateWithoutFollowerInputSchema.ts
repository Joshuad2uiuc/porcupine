import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { UserUpdateOneRequiredWithoutFollowersNestedInputSchema } from './UserUpdateOneRequiredWithoutFollowersNestedInputSchema';

export const FollowUpdateWithoutFollowerInputSchema: z.ZodType<Prisma.FollowUpdateWithoutFollowerInput> = z.object({
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  following: z.lazy(() => UserUpdateOneRequiredWithoutFollowersNestedInputSchema).optional(),
}).strict();

export default FollowUpdateWithoutFollowerInputSchema;
