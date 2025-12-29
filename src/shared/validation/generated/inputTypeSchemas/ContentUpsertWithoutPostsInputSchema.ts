import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentUpdateWithoutPostsInputSchema } from './ContentUpdateWithoutPostsInputSchema';
import { ContentUncheckedUpdateWithoutPostsInputSchema } from './ContentUncheckedUpdateWithoutPostsInputSchema';
import { ContentCreateWithoutPostsInputSchema } from './ContentCreateWithoutPostsInputSchema';
import { ContentUncheckedCreateWithoutPostsInputSchema } from './ContentUncheckedCreateWithoutPostsInputSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentUpsertWithoutPostsInputSchema: z.ZodType<Prisma.ContentUpsertWithoutPostsInput> = z.object({
  update: z.union([ z.lazy(() => ContentUpdateWithoutPostsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutPostsInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutPostsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutPostsInputSchema) ]),
  where: z.lazy(() => ContentWhereInputSchema).optional(),
}).strict();

export default ContentUpsertWithoutPostsInputSchema;
