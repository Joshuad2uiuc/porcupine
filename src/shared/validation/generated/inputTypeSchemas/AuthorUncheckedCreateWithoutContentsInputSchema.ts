import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const AuthorUncheckedCreateWithoutContentsInputSchema: z.ZodType<Prisma.AuthorUncheckedCreateWithoutContentsInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default AuthorUncheckedCreateWithoutContentsInputSchema;
