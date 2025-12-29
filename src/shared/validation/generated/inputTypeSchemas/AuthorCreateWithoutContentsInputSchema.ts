import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const AuthorCreateWithoutContentsInputSchema: z.ZodType<Prisma.AuthorCreateWithoutContentsInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default AuthorCreateWithoutContentsInputSchema;
