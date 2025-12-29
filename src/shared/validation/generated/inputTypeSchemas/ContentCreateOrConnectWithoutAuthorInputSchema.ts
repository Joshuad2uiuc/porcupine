import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutAuthorInputSchema } from './ContentCreateWithoutAuthorInputSchema';
import { ContentUncheckedCreateWithoutAuthorInputSchema } from './ContentUncheckedCreateWithoutAuthorInputSchema';

export const ContentCreateOrConnectWithoutAuthorInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutAuthorInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutAuthorInputSchema), z.lazy(() => ContentUncheckedCreateWithoutAuthorInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutAuthorInputSchema;
