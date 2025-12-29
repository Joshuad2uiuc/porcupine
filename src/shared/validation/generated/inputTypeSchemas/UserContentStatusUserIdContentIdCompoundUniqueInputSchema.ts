import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const UserContentStatusUserIdContentIdCompoundUniqueInputSchema: z.ZodType<Prisma.UserContentStatusUserIdContentIdCompoundUniqueInput> = z.object({
  userId: z.string(),
  contentId: z.string(),
}).strict();

export default UserContentStatusUserIdContentIdCompoundUniqueInputSchema;
