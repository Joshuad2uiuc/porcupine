import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutChildrenInputSchema } from './ContentCreateWithoutChildrenInputSchema';
import { ContentUncheckedCreateWithoutChildrenInputSchema } from './ContentUncheckedCreateWithoutChildrenInputSchema';

export const ContentCreateOrConnectWithoutChildrenInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutChildrenInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutChildrenInputSchema), z.lazy(() => ContentUncheckedCreateWithoutChildrenInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutChildrenInputSchema;
