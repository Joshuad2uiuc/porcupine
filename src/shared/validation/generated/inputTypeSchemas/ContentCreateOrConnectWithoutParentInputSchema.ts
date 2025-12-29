import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutParentInputSchema } from './ContentCreateWithoutParentInputSchema';
import { ContentUncheckedCreateWithoutParentInputSchema } from './ContentUncheckedCreateWithoutParentInputSchema';

export const ContentCreateOrConnectWithoutParentInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutParentInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutParentInputSchema), z.lazy(() => ContentUncheckedCreateWithoutParentInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutParentInputSchema;
