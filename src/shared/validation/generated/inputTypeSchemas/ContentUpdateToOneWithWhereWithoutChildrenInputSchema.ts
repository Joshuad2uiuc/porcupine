import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ContentUpdateWithoutChildrenInputSchema } from './ContentUpdateWithoutChildrenInputSchema';
import { ContentUncheckedUpdateWithoutChildrenInputSchema } from './ContentUncheckedUpdateWithoutChildrenInputSchema';

export const ContentUpdateToOneWithWhereWithoutChildrenInputSchema: z.ZodType<Prisma.ContentUpdateToOneWithWhereWithoutChildrenInput> = z.object({
  where: z.lazy(() => ContentWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ContentUpdateWithoutChildrenInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutChildrenInputSchema) ]),
}).strict();

export default ContentUpdateToOneWithWhereWithoutChildrenInputSchema;
