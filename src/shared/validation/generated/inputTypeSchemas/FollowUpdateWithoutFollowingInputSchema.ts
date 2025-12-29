import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { UserUpdateOneRequiredWithoutFollowingNestedInputSchema } from './UserUpdateOneRequiredWithoutFollowingNestedInputSchema';

export const FollowUpdateWithoutFollowingInputSchema: z.ZodType<Prisma.FollowUpdateWithoutFollowingInput> = z.object({
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  follower: z.lazy(() => UserUpdateOneRequiredWithoutFollowingNestedInputSchema).optional(),
}).strict();

export default FollowUpdateWithoutFollowingInputSchema;
