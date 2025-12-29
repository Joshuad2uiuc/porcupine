import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { AuthorWhereInputSchema } from './AuthorWhereInputSchema';

export const AuthorNullableScalarRelationFilterSchema: z.ZodType<Prisma.AuthorNullableScalarRelationFilter> = z.object({
  is: z.lazy(() => AuthorWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => AuthorWhereInputSchema).optional().nullable(),
}).strict();

export default AuthorNullableScalarRelationFilterSchema;
