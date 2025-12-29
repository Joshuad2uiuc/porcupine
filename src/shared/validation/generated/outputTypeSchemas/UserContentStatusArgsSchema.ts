import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusSelectSchema } from '../inputTypeSchemas/UserContentStatusSelectSchema';
import { UserContentStatusIncludeSchema } from '../inputTypeSchemas/UserContentStatusIncludeSchema';

export const UserContentStatusArgsSchema: z.ZodType<Prisma.UserContentStatusDefaultArgs> = z.object({
  select: z.lazy(() => UserContentStatusSelectSchema).optional(),
  include: z.lazy(() => UserContentStatusIncludeSchema).optional(),
}).strict();

export default UserContentStatusArgsSchema;
