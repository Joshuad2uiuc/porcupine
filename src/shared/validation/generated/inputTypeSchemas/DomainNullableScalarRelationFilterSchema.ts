import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';

export const DomainNullableScalarRelationFilterSchema: z.ZodType<Prisma.DomainNullableScalarRelationFilter> = z.object({
  is: z.lazy(() => DomainWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => DomainWhereInputSchema).optional().nullable(),
}).strict();

export default DomainNullableScalarRelationFilterSchema;
