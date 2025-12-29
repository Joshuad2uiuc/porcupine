import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusWhereInputSchema } from './UserContentStatusWhereInputSchema';

export const UserContentStatusListRelationFilterSchema: z.ZodType<Prisma.UserContentStatusListRelationFilter> = z.object({
  every: z.lazy(() => UserContentStatusWhereInputSchema).optional(),
  some: z.lazy(() => UserContentStatusWhereInputSchema).optional(),
  none: z.lazy(() => UserContentStatusWhereInputSchema).optional(),
}).strict();

export default UserContentStatusListRelationFilterSchema;
