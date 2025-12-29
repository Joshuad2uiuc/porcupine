import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutPostsInputSchema } from './ContentCreateWithoutPostsInputSchema';
import { ContentUncheckedCreateWithoutPostsInputSchema } from './ContentUncheckedCreateWithoutPostsInputSchema';

export const ContentCreateOrConnectWithoutPostsInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutPostsInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutPostsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutPostsInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutPostsInputSchema;
