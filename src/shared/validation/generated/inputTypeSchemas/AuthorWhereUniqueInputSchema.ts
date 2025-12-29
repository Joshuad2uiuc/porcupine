import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { AuthorWhereInputSchema } from './AuthorWhereInputSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { ContentListRelationFilterSchema } from './ContentListRelationFilterSchema';

export const AuthorWhereUniqueInputSchema: z.ZodType<Prisma.AuthorWhereUniqueInput> = z.union([
  z.object({
    id: z.string(),
    name: z.string(),
  }),
  z.object({
    id: z.string(),
  }),
  z.object({
    name: z.string(),
  }),
])
.and(z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  AND: z.union([ z.lazy(() => AuthorWhereInputSchema), z.lazy(() => AuthorWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AuthorWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AuthorWhereInputSchema), z.lazy(() => AuthorWhereInputSchema).array() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  contents: z.lazy(() => ContentListRelationFilterSchema).optional(),
}).strict());

export default AuthorWhereUniqueInputSchema;
