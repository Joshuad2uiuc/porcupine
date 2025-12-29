import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentUncheckedCreateNestedManyWithoutAuthorInputSchema } from './ContentUncheckedCreateNestedManyWithoutAuthorInputSchema';

export const AuthorUncheckedCreateInputSchema: z.ZodType<Prisma.AuthorUncheckedCreateInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  contents: z.lazy(() => ContentUncheckedCreateNestedManyWithoutAuthorInputSchema).optional(),
}).strict();

export default AuthorUncheckedCreateInputSchema;
