import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateNestedManyWithoutAuthorInputSchema } from './ContentCreateNestedManyWithoutAuthorInputSchema';

export const AuthorCreateInputSchema: z.ZodType<Prisma.AuthorCreateInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  contents: z.lazy(() => ContentCreateNestedManyWithoutAuthorInputSchema).optional(),
}).strict();

export default AuthorCreateInputSchema;
